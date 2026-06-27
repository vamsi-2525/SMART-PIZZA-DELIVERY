package com.smartpizza.controller;

import com.smartpizza.entity.Coupon;
import com.smartpizza.entity.Order;
import com.smartpizza.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin dashboard and analytics")
@SecurityRequirement(name = "Bearer Auth")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final com.smartpizza.service.AnalyticsService analyticsService;

    @GetMapping("/orders")
    @Operation(summary = "Get all orders (paginated, filter by status)")
    public ResponseEntity<Page<Order>> getAllOrders(
            @RequestParam(required = false) Order.Status status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(adminService.getAllOrders(status, pageable));
    }

    @GetMapping("/delivery-agents")
    @Operation(summary = "Get all delivery agents")
    public ResponseEntity<List<com.smartpizza.entity.User>> getDeliveryAgents() {
        return ResponseEntity.ok(adminService.getDeliveryAgents());
    }

    @GetMapping("/analytics/revenue")
    @Operation(summary = "Get daily revenue trend")
    public ResponseEntity<List<Map<String, Object>>> getRevenue(@RequestParam(defaultValue = "14") int days) {
        return ResponseEntity.ok(analyticsService.getDailyRevenue(days));
    }

    @GetMapping("/analytics/orders")
    @Operation(summary = "Get order statistics")
    public ResponseEntity<Map<String, Object>> getOrderStats() {
        return ResponseEntity.ok(analyticsService.getOrderStats());
    }

    @GetMapping("/analytics/delivery")
    @Operation(summary = "Get delivery agent performance stats")
    public ResponseEntity<List<Map<String, Object>>> getDeliveryStats() {
        return ResponseEntity.ok(adminService.getDeliveryStats());
    }

    @GetMapping("/analytics/customers")
    @Operation(summary = "Get customer trends and AI insights")
    public ResponseEntity<Map<String, Object>> getCustomerTrends() {
        return ResponseEntity.ok(analyticsService.getCustomerTrends());
    }

    @GetMapping("/coupons")
    @Operation(summary = "Get all coupons")
    public ResponseEntity<List<Coupon>> getCoupons() {
        return ResponseEntity.ok(adminService.getAllCoupons());
    }

    @PostMapping("/coupons")
    @Operation(summary = "Create new coupon")
    public ResponseEntity<Coupon> createCoupon(@RequestBody Coupon coupon) {
        return ResponseEntity.status(201).body(adminService.createCoupon(coupon));
    }

    @DeleteMapping("/coupons/{id}")
    @Operation(summary = "Delete a coupon")
    public ResponseEntity<Void> deleteCoupon(@PathVariable Long id) {
        adminService.deleteCoupon(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/coupons/{id}/toggle")
    @Operation(summary = "Toggle coupon active status")
    public ResponseEntity<Coupon> toggleCoupon(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleCoupon(id));
    }
}
