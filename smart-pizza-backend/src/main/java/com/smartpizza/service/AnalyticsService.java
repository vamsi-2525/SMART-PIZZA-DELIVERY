package com.smartpizza.service;

import com.smartpizza.entity.User;
import com.smartpizza.repository.OrderRepository;
import com.smartpizza.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final OrderRepository orderRepo;
    private final UserRepository userRepo;

    public List<Map<String, Object>> getDailyRevenue(int days) {
        LocalDateTime from = LocalDateTime.now().minusDays(days);
        List<Object[]> rawData = orderRepo.dailyRevenue(from);
        return rawData.stream().map(row -> Map.of(
                "day", row[0].toString(),
                "revenue", row[1],
                "orderCount", row[2]
        )).collect(Collectors.toList());
    }

    public Map<String, Object> getOrderStats() {
        long deliveredToday = orderRepo.countDeliveredToday();
        BigDecimal todayRev = orderRepo.sumRevenueFrom(LocalDateTime.now().withHour(0).withMinute(0).withSecond(0));
        long totalOrders = orderRepo.count();
        long totalCustomers = userRepo.countByRole(User.Role.CUSTOMER);
        long activeAgents = userRepo.countByRole(User.Role.DELIVERY);
        
        List<Object[]> statusCounts = orderRepo.countByStatus();
        List<Map<String, Object>> byStatus = statusCounts.stream().map(row -> Map.of(
                "status", row[0].toString(),
                "count", row[1]
        )).collect(Collectors.toList());

        long pending = byStatus.stream()
                .filter(m -> m.get("status").equals("PENDING"))
                .mapToLong(m -> (Long) m.get("count")).sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("todayRevenue", todayRev != null ? todayRev : BigDecimal.ZERO);
        stats.put("totalOrders", totalOrders);
        stats.put("pendingOrders", pending);
        stats.put("totalCustomers", totalCustomers);
        stats.put("activeAgents", activeAgents);
        stats.put("byStatus", byStatus);
        return stats;
    }

    public Map<String, Object> getCustomerTrends() {
        long totalCustomers = userRepo.countByRole(User.Role.CUSTOMER);
        long totalOrders = orderRepo.count();
        double avgOrders = totalCustomers > 0 ? (double) totalOrders / totalCustomers : 0;
        
        List<Map<String, Object>> byCategory = List.of(
                Map.of("name", "Classic Pizzas", "value", 40),
                Map.of("name", "Spicy Specials", "value", 25),
                Map.of("name", "Veg Delights", "value", 20),
                Map.of("name", "BBQ & Grilled", "value", 15)
        );

        String aiInsight = "Orders peak on weekends. Classic Pizzas are consistently the top seller. Consider targeting users with single orders using a 20% discount coupon to boost retention.";
        
        return Map.of(
                "totalCustomers", totalCustomers,
                "avgOrdersPerUser", String.format("%.1f", avgOrders),
                "repeatRate", 35,
                "avgOrderValue", 520,
                "ordersByCategory", byCategory,
                "aiInsight", aiInsight
        );
    }
}
