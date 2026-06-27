package com.smartpizza.controller;

import com.smartpizza.entity.Coupon;
import com.smartpizza.exception.BusinessException;
import com.smartpizza.repository.CouponRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
@Tag(name = "Coupons", description = "Coupon validation for customers")
@SecurityRequirement(name = "Bearer Auth")
public class CouponController {

    private final CouponRepository couponRepo;

    @PostMapping("/validate")
    @Operation(summary = "Validate a coupon code")
    public ResponseEntity<Coupon> validateCoupon(@RequestBody Map<String, String> payload) {
        String code = payload.get("code");
        if (code == null || code.trim().isEmpty()) {
            throw new BusinessException("Coupon code is required");
        }
        Coupon coupon = couponRepo.findByCodeAndIsActiveTrue(code.toUpperCase().trim())
                .orElseThrow(() -> new BusinessException("Invalid or inactive coupon code"));
        return ResponseEntity.ok(coupon);
    }
}
