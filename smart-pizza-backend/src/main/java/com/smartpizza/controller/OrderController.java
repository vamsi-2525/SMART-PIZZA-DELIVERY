package com.smartpizza.controller;

import com.smartpizza.dto.request.OrderRequest;
import com.smartpizza.entity.Order;
import com.smartpizza.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import com.smartpizza.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Order placement and history")
@SecurityRequirement(name = "Bearer Auth")
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepo; // Needed to resolve userId from email

    private Long getUserId(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return 1L; // Fallback for public UI access
        }
        UserDetails userDetails = (UserDetails) auth.getPrincipal();
        return userRepo.findByEmail(userDetails.getUsername()).get().getId();
    }

    @PostMapping
    @Operation(summary = "Place a new order")
    public ResponseEntity<Order> placeOrder(@Valid @RequestBody OrderRequest req, Authentication auth) {
        return ResponseEntity.status(201).body(orderService.placeOrder(getUserId(auth), req));
    }

    @GetMapping
    @Operation(summary = "Get user's order history")
    public ResponseEntity<Page<Order>> getMyOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication auth) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(orderService.getUserOrders(getUserId(auth), pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get order details")
    public ResponseEntity<Order> getOrder(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(orderService.getOrderDetails(id, getUserId(auth)));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a pending order")
    public ResponseEntity<Order> cancelOrder(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(orderService.cancelOrder(id, getUserId(auth)));
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update order status (Admin/Delivery)")
    public ResponseEntity<Order> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> payload) {
        String status = payload.get("status");
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }
}
