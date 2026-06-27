package com.smartpizza.repository;

import com.smartpizza.dto.request.OrderRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.concurrent.TimeUnit;

@Repository
@RequiredArgsConstructor
public class CartRepository {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String CART_PREFIX = "cart:user:";

    public void save(Long userId, OrderRequest cart) {
        String key = CART_PREFIX + userId;
        redisTemplate.opsForValue().set(key, cart, 7, TimeUnit.DAYS);
    }

    public OrderRequest findById(Long userId) {
        String key = CART_PREFIX + userId;
        return (OrderRequest) redisTemplate.opsForValue().get(key);
    }

    public void deleteById(Long userId) {
        String key = CART_PREFIX + userId;
        redisTemplate.delete(key);
    }
}
