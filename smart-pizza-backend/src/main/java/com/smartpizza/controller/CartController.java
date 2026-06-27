package com.smartpizza.controller;

import com.smartpizza.dto.request.OrderRequest;
import com.smartpizza.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import com.smartpizza.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@Tag(name = "Cart", description = "Shopping cart management (Redis backed)")
@SecurityRequirement(name = "Bearer Auth")
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepo;

    private Long getUserId(Authentication auth) {
        UserDetails userDetails = (UserDetails) auth.getPrincipal();
        return userRepo.findByEmail(userDetails.getUsername()).get().getId();
    }

    @PostMapping
    @Operation(summary = "Save user cart to Redis")
    public ResponseEntity<Void> saveCart(@RequestBody OrderRequest cart, Authentication auth) {
        cartService.saveCart(getUserId(auth), cart);
        return ResponseEntity.ok().build();
    }

    @GetMapping
    @Operation(summary = "Get user cart from Redis")
    public ResponseEntity<OrderRequest> getCart(Authentication auth) {
        return ResponseEntity.ok(cartService.getCart(getUserId(auth)));
    }

    @DeleteMapping
    @Operation(summary = "Clear user cart")
    public ResponseEntity<Void> clearCart(Authentication auth) {
        cartService.clearCart(getUserId(auth));
        return ResponseEntity.noContent().build();
    }
}
