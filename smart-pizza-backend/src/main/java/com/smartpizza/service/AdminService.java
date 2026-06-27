package com.smartpizza.service;

import com.smartpizza.entity.Coupon;
import com.smartpizza.entity.Order;
import com.smartpizza.entity.User;
import com.smartpizza.exception.ResourceNotFoundException;
import com.smartpizza.repository.CouponRepository;
import com.smartpizza.repository.DeliveryTrackingRepository;
import com.smartpizza.repository.OrderRepository;
import com.smartpizza.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrderRepository orderRepo;
    private final DeliveryTrackingRepository trackingRepo;
    private final UserRepository userRepo;
    private final CouponRepository couponRepo;
    private final AIRecommendationService aiService;

    public Page<Order> getAllOrders(Order.Status status, Pageable pageable) {
        if (status != null) {
            return orderRepo.findByStatusOrderByCreatedAtDesc(status, pageable);
        }
        return orderRepo.findAllByOrderByCreatedAtDesc(pageable);
    }

    public List<User> getDeliveryAgents() {
        return userRepo.findByRole(User.Role.DELIVERY);
    }

    public List<Map<String, Object>> getDeliveryStats() {
        List<Object[]> raw = trackingRepo.agentPerformance();
        return raw.stream().map(row -> Map.of(
                "name", row[0].toString(),
                "deliveries", row[1],
                "avgMinutes", row[2] != null ? row[2] : 0.0
        )).collect(Collectors.toList());
    }

    public List<Coupon> getAllCoupons() {
        return couponRepo.findAll();
    }

    @Transactional
    public Coupon createCoupon(Coupon coupon) {
        if (couponRepo.existsByCode(coupon.getCode())) {
            throw new com.smartpizza.exception.BusinessException("Coupon code already exists");
        }
        return couponRepo.save(coupon);
    }

    @Transactional
    public void deleteCoupon(Long id) {
        couponRepo.deleteById(id);
    }

    @Transactional
    public Coupon toggleCoupon(Long id) {
        Coupon c = couponRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Coupon", id));
        c.setIsActive(!c.getIsActive());
        return couponRepo.save(c);
    }
}
