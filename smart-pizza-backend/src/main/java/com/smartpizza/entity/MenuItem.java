package com.smartpizza.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "menu_items")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MenuItem {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Category category;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    @Builder.Default private Boolean isVeg       = true;
    @Builder.Default private Boolean isAvailable = true;
    @Builder.Default private Boolean isSeasonal  = false;

    private Integer calories;

    @CreationTimestamp
    private LocalDateTime createdAt;

    // ── Virtual / transient fields for API convenience ──────────────

    /** Category name returned in JSON so the frontend doesn't need to dereference category.name */
    @Transient
    public String getCategoryName() {
        return category != null ? category.getName() : null;
    }

    /** Category id exposed in JSON for create/edit forms */
    @Transient
    public Long getCategoryId() {
        return category != null ? category.getId() : null;
    }

    public String getImageUrl() {
        if (this.imageUrl == null || this.imageUrl.trim().isEmpty()) {
            // Provide a default image based on item properties
            if (name != null && name.toLowerCase().contains("paneer")) {
                return "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=500&auto=format&fit=crop";
            }
            if (isVeg != null && isVeg) {
                return "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=500&auto=format&fit=crop";
            }
            return "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop";
        }
        return this.imageUrl;
    }
}
