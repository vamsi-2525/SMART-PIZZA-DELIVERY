package com.smartpizza.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.smartpizza.entity.Payment;
import com.smartpizza.exception.BusinessException;
import com.smartpizza.exception.ResourceNotFoundException;
import com.smartpizza.repository.OrderRepository;
import com.smartpizza.repository.PaymentRepository;
import com.smartpizza.repository.DeliveryTrackingRepository;
import com.smartpizza.entity.DeliveryTracking;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepo;
    private final OrderRepository orderRepo;
    private final DeliveryTrackingRepository deliveryTrackingRepo;
    private final InvoiceService invoiceService;

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    private RazorpayClient razorpayClient;

    @PostConstruct
    public void init() {
        try {
            this.razorpayClient = new RazorpayClient(keyId, keySecret);
        } catch (RazorpayException e) {
            log.error("Failed to initialize Razorpay Client", e);
        }
    }

    @Transactional
    public Map<String, Object> createPaymentOrder(Long orderId, BigDecimal amount) {
        com.smartpizza.entity.Order myOrder = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));

        try {
            JSONObject orderRequest = new JSONObject();
            // Razorpay takes amount in paise
            orderRequest.put("amount", amount.multiply(BigDecimal.valueOf(100)).intValue());
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "txn_" + orderId);

            Order razorpayOrder = razorpayClient.orders.create(orderRequest);

            Payment payment = Payment.builder()
                    .order(myOrder)
                    .gateway(Payment.Gateway.RAZORPAY)
                    .gatewayOrderId(razorpayOrder.get("id"))
                    .amount(amount)
                    .status(Payment.Status.PENDING)
                    .build();
            paymentRepo.save(payment);

            return Map.of(
                    "razorpayOrderId", razorpayOrder.get("id"),
                    "amount", amount.multiply(BigDecimal.valueOf(100)).intValue(),
                    "currency", "INR",
                    "keyId", keyId
            );
        } catch (RazorpayException e) {
            throw new BusinessException("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    @Transactional
    public void verifySignature(Map<String, String> payload) {
        String razorpayOrderId = payload.get("razorpayOrderId");
        String razorpayPaymentId = payload.get("razorpayPaymentId");
        String razorpaySignature = payload.get("razorpaySignature");
        Long orderId = Long.parseLong(payload.get("orderId"));

        try {
            String generatedSignature = calculateRFC2104HMAC(razorpayOrderId + "|" + razorpayPaymentId, keySecret);
            
            if (generatedSignature.equals(razorpaySignature)) {
                Payment payment = paymentRepo.findByGatewayOrderId(razorpayOrderId)
                        .orElseThrow(() -> new ResourceNotFoundException("Payment not found for razorpay order", 0L));
                
                payment.setStatus(Payment.Status.SUCCESS);
                payment.setGatewayPaymentId(razorpayPaymentId);
                payment.setGatewaySignature(razorpaySignature);
                payment.setPaidAt(LocalDateTime.now());
                
                // Change Order status
                com.smartpizza.entity.Order order = payment.getOrder();
                order.setStatus(com.smartpizza.entity.Order.Status.CONFIRMED);
                orderRepo.save(order);
                
                // Update Delivery Tracking status
                DeliveryTracking dt = deliveryTrackingRepo.findByOrderId(order.getId()).orElse(null);
                if (dt != null) {
                    dt.setStatus(com.smartpizza.entity.Order.Status.CONFIRMED.name());
                    deliveryTrackingRepo.save(dt);
                }
                
                // Generate Invoice
                String invoiceUrl = invoiceService.generateInvoice(order);
                payment.setInvoiceUrl(invoiceUrl);
                
                paymentRepo.save(payment);
            } else {
                throw new BusinessException("Invalid payment signature");
            }
        } catch (Exception e) {
            throw new BusinessException("Payment verification failed: " + e.getMessage());
        }
    }

    public byte[] getInvoicePdf(Long orderId) {
        com.smartpizza.entity.Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        return invoiceService.generateInvoicePdfBytes(order);
    }

    private static String calculateRFC2104HMAC(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        mac.init(secretKey);
        byte[] hash = mac.doFinal(data.getBytes());
        return bytesToHex(hash);
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
