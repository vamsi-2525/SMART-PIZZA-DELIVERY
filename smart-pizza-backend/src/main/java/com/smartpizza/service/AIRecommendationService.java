package com.smartpizza.service;

import com.google.gson.*;
import com.smartpizza.repository.MenuItemRepository;
import com.smartpizza.repository.OrderRepository;
import com.smartpizza.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDate;
import java.time.Month;
import java.util.*;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor @Slf4j
public class AIRecommendationService {

    private final MenuItemRepository menuItemRepo;
    private final OrderRepository    orderRepo;

    @Value("${gemini.api.key}")   private String geminiKey;
    @Value("${gemini.api.url}")   private String geminiUrl;

    private final OkHttpClient httpClient = new OkHttpClient();
    private final Gson gson = new Gson();

    public List<Map<String, Object>> getRecommendations(Long userId) {
        try {
            // Get all available menu items
            var allItems = menuItemRepo.findAll().stream()
                    .filter(m -> m.getIsAvailable())
                    .collect(Collectors.toList());

            String menuSummary = allItems.stream()
                    .map(i -> i.getId() + ": " + i.getName() + " (" + (i.getIsVeg() ? "Veg" : "Non-Veg") + ", ₹" + i.getPrice() + ")")
                    .collect(Collectors.joining(", "));

            String season = getCurrentSeason();
            String mealTime = getMealTime();

            String prompt = """
                You are a pizza recommendation AI for SmartPizza.
                Available menu items: %s.
                Current season: %s. Current meal time: %s.
                Suggest exactly 6 personalized pizza recommendations.
                Return ONLY a valid JSON array. Each object must have: id (number), name (string), reason (string, max 15 words), price (number).
                Example: [{"id":1,"name":"Margherita","reason":"Classic choice perfect for lunch","price":299}]
                """.formatted(menuSummary, season, mealTime);

            String response = callGemini(prompt);
            return parseJsonArray(response);

        } catch (Exception e) {
            log.error("AI recommendation failed: {}", e.getMessage());
            return getFallbackRecommendations();
        }
    }

    public List<Map<String, Object>> getCombos() {
        try {
            var items = menuItemRepo.findAll().stream()
                    .filter(m -> m.getIsAvailable()).limit(10).collect(Collectors.toList());
            String menuStr = items.stream()
                    .map(i -> i.getId() + ": " + i.getName() + " ₹" + i.getPrice())
                    .collect(Collectors.joining(", "));

            String prompt = """
                Create 3 smart combo deals from these pizza items: %s.
                Return ONLY valid JSON array. Each combo must have:
                name (string), description (string), items (array of {id, name, price}),
                originalPrice (number), comboPrice (number), savings (number).
                """.formatted(menuStr);

            String response = callGemini(prompt);
            return parseJsonArray(response);
        } catch (Exception e) {
            log.error("Combo generation failed: ", e);
            return getFallbackCombos();
        }
    }

    private List<Map<String, Object>> getFallbackCombos() {
        return List.of(
            Map.of(
                "name", "Couple's Delight",
                "description", "Perfect for two! Two classic pizzas at a great price.",
                "items", List.of(
                    Map.of("id", 1L, "name", "Margherita Classic", "price", 299),
                    Map.of("id", 2L, "name", "Spicy Tandoori", "price", 349)
                ),
                "originalPrice", 648,
                "comboPrice", 549,
                "savings", 99
            ),
            Map.of(
                "name", "Family Feast",
                "description", "A grand meal for the whole family.",
                "items", List.of(
                    Map.of("id", 3L, "name", "Farmhouse Veggie", "price", 399),
                    Map.of("id", 4L, "name", "Peppy Paneer", "price", 449),
                    Map.of("id", 6L, "name", "Mexican Green Wave", "price", 449)
                ),
                "originalPrice", 1297,
                "comboPrice", 999,
                "savings", 298
            ),
            Map.of(
                "name", "Spicy Meat Lover Combo",
                "description", "For the ultimate non-veg craving.",
                "items", List.of(
                    Map.of("id", 5L, "name", "Chicken Dominator", "price", 549),
                    Map.of("id", 2L, "name", "Spicy Tandoori", "price", 349)
                ),
                "originalPrice", 898,
                "comboPrice", 749,
                "savings", 149
            )
        );
    }

    public String chat(String userMessage) {
        try {
            String prompt = """
                You are SmartPizza AI assistant. Answer this customer question concisely (max 80 words):
                "%s"
                Focus on pizza, ingredients, ordering, delivery, or dietary questions. Be friendly and helpful.
                """.formatted(userMessage);
            return callGemini(prompt);
        } catch (Exception e) {
            log.error("Chat API error: ", e);
            return "I'm having trouble connecting right now. Please try again shortly!";
        }
    }

    public Map<String, Object> predictETA(Long orderId) {
        try {
            String prompt = """
                Predict realistic pizza delivery ETA in minutes. Consider:
                - Average kitchen preparation: 15-20 minutes
                - Average delivery distance: 3-8 km
                - Traffic conditions for Indian city: moderate
                Return ONLY a JSON object: {"etaMinutes": <number>, "breakdown": "<string>"}
                """;
            String response = callGemini(prompt);
            return parseJsonObject(response);
        } catch (Exception e) {
            log.error("Predict ETA failed: ", e);
            return Map.of("etaMinutes", 35, "breakdown", "Estimated based on average delivery time");
        }
    }

    private String callGemini(String prompt) throws IOException {
        Map<String, Object> requestMap = Map.of(
            "contents", List.of(
                Map.of("parts", List.of(
                    Map.of("text", prompt)
                ))
            )
        );
        String requestBody = gson.toJson(requestMap);

        Request req = new Request.Builder()
                .url(geminiUrl + "?key=" + geminiKey)
                .post(RequestBody.create(requestBody, MediaType.get("application/json")))
                .build();

        try (Response res = httpClient.newCall(req).execute()) {
            String body = res.body().string();
            JsonObject json = JsonParser.parseString(body).getAsJsonObject();
            
            JsonArray candidates = json.getAsJsonArray("candidates");
            if (candidates == null || candidates.isEmpty()) {
                log.error("Gemini API error or missing candidates. Response: {}", body);
                throw new IOException("Gemini API returned invalid response: " + body);
            }
            
            return candidates
                    .get(0).getAsJsonObject()
                    .getAsJsonObject("content")
                    .getAsJsonArray("parts")
                    .get(0).getAsJsonObject()
                    .get("text").getAsString();
        }
    }

    private List<Map<String, Object>> parseJsonArray(String text) {
        String cleaned = text.replaceAll("```json\\n?", "").replaceAll("```\\n?", "").trim();
        int start = cleaned.indexOf('[');
        int end   = cleaned.lastIndexOf(']') + 1;
        if (start < 0 || end <= start) return getFallbackRecommendations();
        JsonArray arr = JsonParser.parseString(cleaned.substring(start, end)).getAsJsonArray();
        List<Map<String, Object>> result = new ArrayList<>();
        for (JsonElement el : arr) result.add(gson.fromJson(el, Map.class));
        return result;
    }

    private Map<String, Object> parseJsonObject(String text) {
        String cleaned = text.replaceAll("```json\\n?", "").replaceAll("```\\n?", "").trim();
        int start = cleaned.indexOf('{');
        int end   = cleaned.lastIndexOf('}') + 1;
        if (start < 0) return Map.of("etaMinutes", 35);
        return gson.fromJson(cleaned.substring(start, end), Map.class);
    }

    private String getCurrentSeason() {
        Month m = LocalDate.now().getMonth();
        if (m.getValue() >= 3 && m.getValue() <= 5)  return "Summer";
        if (m.getValue() >= 6 && m.getValue() <= 9)  return "Monsoon";
        if (m.getValue() >= 10 && m.getValue() <= 11) return "Autumn";
        return "Winter";
    }

    private String getMealTime() {
        int hour = java.time.LocalTime.now().getHour();
        if (hour < 11) return "Breakfast";
        if (hour < 15) return "Lunch";
        if (hour < 18) return "Snack";
        return "Dinner";
    }

    private List<Map<String, Object>> getFallbackRecommendations() {
        return List.of(
            Map.of("id", 1L, "name", "Margherita Classic", "reason", "Timeless favorite loved by all", "price", 299),
            Map.of("id", 2L, "name", "Spicy Tandoori",     "reason", "Perfect bold flavor for dinner", "price", 349),
            Map.of("id", 3L, "name", "Farmhouse Veggie",   "reason", "Loaded with fresh veggies", "price", 399),
            Map.of("id", 4L, "name", "Peppy Paneer",       "reason", "Spicy paneer for extra zing", "price", 449),
            Map.of("id", 5L, "name", "Chicken Dominator",  "reason", "For the ultimate meat lovers", "price", 549),
            Map.of("id", 6L, "name", "Mexican Green Wave", "reason", "Crunchy veggies with Mexican herbs", "price", 449)
        );
    }
}
