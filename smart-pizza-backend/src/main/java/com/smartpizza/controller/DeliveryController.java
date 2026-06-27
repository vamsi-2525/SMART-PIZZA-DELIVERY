package com.smartpizza.controller;

import com.smartpizza.service.DeliveryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import com.smartpizza.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
@Tag(name = "Delivery", description = "Delivery agent operations")
@SecurityRequirement(name = "Bearer Auth")
public class DeliveryController {

    private final DeliveryService deliveryService;
    private final UserRepository userRepo;

    private Long getUserId(Authentication auth) {
        UserDetails userDetails = (UserDetails) auth.getPrincipal();
        return userRepo.findByEmail(userDetails.getUsername()).get().getId();
    }

    @GetMapping({"/assigned", "/orders"})
    @PreAuthorize("hasAnyRole('DELIVERY', 'ADMIN')")
    @Operation(summary = "Get active deliveries for logged in agent")
    public ResponseEntity<List<Map<String, Object>>> getAssignedDeliveries(Authentication auth) {
        return ResponseEntity.ok(deliveryService.getAssignedDeliveries(getUserId(auth)));
    }

    @RequestMapping(value = "/{orderId}/location", method = {RequestMethod.POST, RequestMethod.PUT})
    @PreAuthorize("hasAnyRole('DELIVERY', 'ADMIN')")
    @Operation(summary = "Update live location of agent for an order")
    public ResponseEntity<Void> updateLocation(
            @PathVariable Long orderId,
            @RequestBody Map<String, Double> payload) {
        deliveryService.updateLocation(orderId, payload.get("lat"), payload.get("lng"));
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{orderId}/tracking")
    @Operation(summary = "Get tracking details for customer view")
    public ResponseEntity<Map<String, Object>> getTrackingDetails(@PathVariable Long orderId) {
        return ResponseEntity.ok(deliveryService.getTrackingDetails(orderId));
    }

    @PostMapping("/{orderId}/assign/{agentId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign a delivery agent to an order")
    public ResponseEntity<Void> assignAgent(@PathVariable Long orderId, @PathVariable Long agentId) {
        deliveryService.assignAgent(orderId, agentId);
        return ResponseEntity.ok().build();
    }
}
