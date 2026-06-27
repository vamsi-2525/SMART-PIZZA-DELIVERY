package com.smartpizza.repository;

import com.smartpizza.entity.MenuItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    Page<MenuItem> findByCategory_Id(Long categoryId, Pageable pageable);
    Page<MenuItem> findByIsVeg(Boolean isVeg, Pageable pageable);

    Page<MenuItem> findByNameContainingIgnoreCaseAndIsAvailableTrue(String search, Pageable pageable);
    Page<MenuItem> findByNameContainingIgnoreCaseAndCategory_IdAndIsAvailableTrue(String search, Long categoryId, Pageable pageable);
    Page<MenuItem> findByNameContainingIgnoreCaseAndIsVegAndIsAvailableTrue(String search, Boolean isVeg, Pageable pageable);
    Page<MenuItem> findByNameContainingIgnoreCaseAndCategory_IdAndIsVegAndIsAvailableTrue(String search, Long categoryId, Boolean isVeg, Pageable pageable);

    @Query("SELECT m FROM MenuItem m WHERE m.isSeasonal = true AND m.isAvailable = true")
    List<MenuItem> findSeasonalItems();
}
