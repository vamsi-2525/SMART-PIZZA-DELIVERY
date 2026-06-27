package com.smartpizza.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "categories")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
@com.fasterxml.jackson.annotation.JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    public String getImageUrl() {
        if (this.imageUrl == null || this.imageUrl.trim().isEmpty()) {
            // Provide a default image based on category name
            if (name != null && name.toLowerCase().contains("veg")) {
                return "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=500&auto=format&fit=crop";
            }
            if (name != null && name.toLowerCase().contains("spicy")) {
                return "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&auto=format&fit=crop";
            }
            return "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop";
        }
        return this.imageUrl;
    }
}
