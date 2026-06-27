package com.smartpizza.service;

import com.smartpizza.dto.request.OrderRequest;
import com.smartpizza.repository.CartRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;

    public void saveCart(Long userId, OrderRequest cart) {
        cartRepository.save(userId, cart);
    }

    public OrderRequest getCart(Long userId) {
        return cartRepository.findById(userId);
    }

    public void clearCart(Long userId) {
        cartRepository.deleteById(userId);
    }
}
