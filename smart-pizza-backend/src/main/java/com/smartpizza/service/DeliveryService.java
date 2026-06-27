package com.smartpizza.service;

import com.smartpizza.entity.DeliveryTracking;
import com.smartpizza.entity.Order;
import com.smartpizza.entity.User;
import com.smartpizza.exception.ResourceNotFoundException;
import com.smartpizza.repository.DeliveryTrackingRepository;
import com.smartpizza.repository.OrderRepository;
import com.smartpizza.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DeliveryService {

    private final DeliveryTrackingRepository trackingRepo;
    private final OrderRepository orderRepo;
    private final UserRepository userRepo;
    private final SimpMessagingTemplate messagingTemplate; // For WebSockets

    public List<Map<String, Object>> getAssignedDeliveries(Long agentId) {
        List<DeliveryTracking> trackings = trackingRepo.findByAgentId(agentId);
        return trackings.stream().map(t -> {
            Order o = t.getOrder();
            Map<String, Object> map = new HashMap<>();
            map.put("id", o.getId());
            map.put("userName", o.getUser().getName());
            map.put("userPhone", o.getUser().getPhone());
            map.put("deliveryAddress", o.getDeliveryAddress());
            map.put("status", o.getStatus().name());
            map.put("total", o.getTotal());
            map.put("createdAt", o.getCreatedAt() != null ? o.getCreatedAt().toString() : "");
            map.put("items", o.getItems());
            return map;
        }).collect(Collectors.toList());
    }

    @Transactional
    public void assignAgent(Long orderId, Long agentId) {
        DeliveryTracking tracking = trackingRepo.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking", orderId));
        User agent = userRepo.findById(agentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", agentId));

        tracking.setAgent(agent);
        tracking.setAssignedAt(LocalDateTime.now());
        
        Order order = tracking.getOrder();
        order.setStatus(Order.Status.PREPARING); // or OUT_FOR_DELIVERY based on logic
        orderRepo.save(order);
        
        tracking.setStatus(order.getStatus().name());
        trackingRepo.save(tracking);
    }

    @Transactional
    public void updateLocation(Long orderId, Double lat, Double lng) {
        DeliveryTracking tracking = trackingRepo.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking", orderId));
        
        tracking.setCurrentLat(lat);
        tracking.setCurrentLng(lng);
        trackingRepo.save(tracking);

        // Broadcast to WebSocket topic
        messagingTemplate.convertAndSend("/topic/tracking/" + orderId, 
                Map.of("lat", lat, "lng", lng, "status", tracking.getStatus()));
    }

    public Map<String, Object> getTrackingDetails(Long orderId) {
        DeliveryTracking t = trackingRepo.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking", orderId));
        Map<String, Object> map = new HashMap<>();
        map.put("orderId", orderId);
        map.put("status", t.getStatus() != null ? t.getStatus() : "PENDING");
        map.put("currentLat", t.getCurrentLat() != null ? t.getCurrentLat() : 0.0);
        map.put("currentLng", t.getCurrentLng() != null ? t.getCurrentLng() : 0.0);
        map.put("agentName", t.getAgent() != null ? t.getAgent().getName() : "");
        map.put("agentPhone", t.getAgent() != null ? t.getAgent().getPhone() : "");
        map.put("deliveryLat", t.getOrder().getDeliveryLat() != null ? t.getOrder().getDeliveryLat() : 0.0);
        map.put("deliveryLng", t.getOrder().getDeliveryLng() != null ? t.getOrder().getDeliveryLng() : 0.0);
        map.put("deliveryAddress", t.getOrder().getDeliveryAddress() != null ? t.getOrder().getDeliveryAddress() : "");
        return map;
    }
}
