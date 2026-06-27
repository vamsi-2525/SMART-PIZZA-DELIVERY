package com.smartpizza.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity @Table(name = "delivery_tracking")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DeliveryTracking {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnore
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agent_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passwordHash"})
    private User agent;

    private Double currentLat;
    private Double currentLng;

    @Column(length = 30)
    private String status;

    private Integer etaMinutes;

    @Column(columnDefinition = "TEXT")
    private String routePolyline;

    private LocalDateTime assignedAt;
    private LocalDateTime deliveredAt;
}
