package com.smartpizza.service;

import com.smartpizza.dto.request.OrderRequest;
import com.smartpizza.entity.*;
import com.smartpizza.exception.BusinessException;
import com.smartpizza.exception.ResourceNotFoundException;
import com.smartpizza.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepo;
    private final MenuItemRepository menuItemRepo;
    private final CouponRepository couponRepo;
    private final UserRepository userRepo;
    private final DeliveryTrackingRepository deliveryTrackingRepo;

    @Transactional
    public Order placeOrder(Long userId, OrderRequest req) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        if (req.getItems() == null || req.getItems().isEmpty()) {
            throw new BusinessException("Order must contain at least one item.");
        }

        Order order = Order.builder()
                .user(user)
                .status(Order.Status.PENDING)
                .deliveryAddress(req.getDeliveryAddress())
                .notes(req.getNotes())
                .build();

        List<OrderItem> items = req.getItems().stream().map(itemReq -> {
            MenuItem mi = menuItemRepo.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("MenuItem", itemReq.getMenuItemId()));
            
            if (!mi.getIsAvailable()) {
                throw new BusinessException("Menu item " + mi.getName() + " is currently unavailable.");
            }

            BigDecimal unitPrice = mi.getPrice();
            BigDecimal totalItemPrice = unitPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()));

            return OrderItem.builder()
                    .order(order)
                    .menuItem(mi)
                    .quantity(itemReq.getQuantity())
                    .unitPrice(unitPrice)
                    .totalPrice(totalItemPrice)
                    .build();
        }).collect(Collectors.toList());

        order.setItems(items);

        BigDecimal subtotal = items.stream()
                .map(OrderItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discount = BigDecimal.ZERO;
        if (req.getCouponCode() != null && !req.getCouponCode().trim().isEmpty()) {
            Coupon coupon = couponRepo.findByCodeAndIsActiveTrue(req.getCouponCode().toUpperCase())
                    .orElseThrow(() -> new BusinessException("Invalid or inactive coupon code"));
            
            if (subtotal.compareTo(coupon.getMinOrderValue()) < 0) {
                throw new BusinessException("Minimum order value for this coupon is ₹" + coupon.getMinOrderValue());
            }

            if (coupon.getDiscountType() == Coupon.DiscountType.PERCENT) {
                discount = subtotal.multiply(coupon.getDiscountValue()).divide(BigDecimal.valueOf(100));
            } else {
                discount = coupon.getDiscountValue();
            }
            
            // Limit discount to not exceed subtotal
            if (discount.compareTo(subtotal) > 0) {
                discount = subtotal;
            }
            
            order.setCoupon(coupon);
            coupon.setUsesCount(coupon.getUsesCount() + 1);
            couponRepo.save(coupon);
        }

        BigDecimal afterDiscount = subtotal.subtract(discount);
        // 18% GST calculation
        BigDecimal tax = afterDiscount.multiply(BigDecimal.valueOf(0.18));
        BigDecimal total = afterDiscount.add(tax);

        order.setSubtotal(subtotal);
        order.setDiscount(discount);
        order.setTax(tax);
        order.setTotal(total);

        Order savedOrder = orderRepo.save(order);

        // Create Delivery Tracking record
        DeliveryTracking tracking = DeliveryTracking.builder()
                .order(savedOrder)
                .status(Order.Status.PENDING.name())
                .build();
        deliveryTrackingRepo.save(tracking);

        return savedOrder;
    }

    public Page<Order> getUserOrders(Long userId, Pageable pageable) {
        User user = userRepo.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User", userId));
        return orderRepo.findByUserOrderByCreatedAtDesc(user, pageable);
    }

    public Order getOrderDetails(Long orderId, Long userId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        // Simple authorization check
        if (!order.getUser().getId().equals(userId)) {
            // In a real app, Admins could also view it, but for simple user check:
            throw new BusinessException("Unauthorized to view this order.");
        }
        return order;
    }

    @Transactional
    public Order cancelOrder(Long orderId, Long userId) {
        Order order = getOrderDetails(orderId, userId);
        if (order.getStatus() != Order.Status.PENDING) {
            throw new BusinessException("Only PENDING orders can be cancelled.");
        }
        order.setStatus(Order.Status.CANCELLED);
        return orderRepo.save(order);
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, String statusStr) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        try {
            Order.Status status = Order.Status.valueOf(statusStr.toUpperCase());
            order.setStatus(status);
            
            DeliveryTracking dt = deliveryTrackingRepo.findByOrderId(orderId).orElse(null);
            if (dt != null) {
                dt.setStatus(status.name());
                if (status == Order.Status.DELIVERED) {
                    dt.setDeliveredAt(java.time.LocalDateTime.now());
                }
                deliveryTrackingRepo.save(dt);
            }
            
            return orderRepo.save(order);
        } catch (IllegalArgumentException e) {
            throw new BusinessException("Invalid order status: " + statusStr);
        }
    }
}
