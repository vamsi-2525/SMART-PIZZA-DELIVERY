package com.smartpizza.dto.response;

import lombok.Builder;
import lombok.Data;

@Data @Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private String role;
    private UserInfo user;

    @Data @Builder
    public static class UserInfo {
        private Long   id;
        private String name;
        private String email;
        private String phone;
        private String address;
    }
}
