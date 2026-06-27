package com.smartpizza.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class OrderRequest {
    @NotBlank  private String deliveryAddress;
    private String deliveryPhone;
    private String couponCode;
    private String notes;
    @NotEmpty  private List<OrderItemRequest> items;

    @Data
    public static class OrderItemRequest {
        @NotNull private Long menuItemId;
        @Min(1)  private Integer quantity;
    }
}
