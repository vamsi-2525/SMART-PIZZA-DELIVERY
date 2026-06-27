package com.smartpizza.controller;

import com.smartpizza.service.AIRecommendationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Tag(name = "AI", description = "AI-powered recommendations and chatbot")
@SecurityRequirement(name = "Bearer Auth")
public class AIController {

    private final AIRecommendationService aiService;

    @GetMapping("/recommendations")
    @Operation(summary = "Get personalized pizza recommendations")
    public ResponseEntity<List<Map<String, Object>>> getRecommendations(Authentication auth) {
        Long userId = getUserId(auth);
        return ResponseEntity.ok(aiService.getRecommendations(userId));
    }

    @GetMapping("/combos")
    @Operation(summary = "Get AI-generated combo suggestions")
    public ResponseEntity<List<Map<String, Object>>> getCombos() {
        return ResponseEntity.ok(aiService.getCombos());
    }

    @PostMapping("/chat")
    @Operation(summary = "Chat with SmartPizza AI assistant")
    public ResponseEntity<Map<String, String>> chat(@RequestBody Map<String, String> body) {
        String reply = aiService.chat(body.get("message"));
        return ResponseEntity.ok(Map.of("reply", reply));
    }

    @GetMapping("/eta/{orderId}")
    @Operation(summary = "Get AI-predicted delivery ETA")
    public ResponseEntity<Map<String, Object>> getETA(@PathVariable Long orderId) {
        return ResponseEntity.ok(aiService.predictETA(orderId));
    }

    private Long getUserId(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return 1L; // Fallback for public UI access
        }
        // Extract user ID from authentication principal
        return 1L; // Simplified - in production extract from UserDetails
    }
}
