package com.smartpizza.controller;

import com.smartpizza.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Razorpay payment integration")
@SecurityRequirement(name = "Bearer Auth")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping({"/create", "/create-order"})
    @Operation(summary = "Create Razorpay Order")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> req) {
        Long orderId = Long.parseLong(req.get("orderId").toString());
        BigDecimal amount = new BigDecimal(req.get("amount").toString());
        return ResponseEntity.ok(paymentService.createPaymentOrder(orderId, amount));
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify Razorpay Payment Signature")
    public ResponseEntity<Map<String, String>> verifyPayment(@RequestBody Map<String, String> req) {
        paymentService.verifySignature(req);
        return ResponseEntity.ok(Map.of("message", "Payment successful"));
    }

    @GetMapping({"/invoice/{orderId}", "/{orderId}/invoice"})
    @Operation(summary = "Download PDF Invoice")
    public ResponseEntity<byte[]> getInvoice(@PathVariable Long orderId) {
        byte[] pdfBytes = paymentService.getInvoicePdf(orderId);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "invoice-" + orderId + ".pdf");
        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }
}
