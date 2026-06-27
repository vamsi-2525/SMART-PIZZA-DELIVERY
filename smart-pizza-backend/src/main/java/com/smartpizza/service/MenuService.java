package com.smartpizza.service;

import com.smartpizza.entity.Category;
import com.smartpizza.entity.MenuItem;
import com.smartpizza.exception.ResourceNotFoundException;
import com.smartpizza.repository.CategoryRepository;
import com.smartpizza.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MenuService {
    
    private final MenuItemRepository menuRepo;
    private final CategoryRepository categoryRepo;

    public Page<MenuItem> getItems(String search, Long categoryId, Boolean isVeg, Pageable pageable) {
        if (search == null) search = "";
        
        if (categoryId == null && isVeg == null) {
            return menuRepo.findByNameContainingIgnoreCaseAndIsAvailableTrue(search, pageable);
        } else if (categoryId != null && isVeg == null) {
            return menuRepo.findByNameContainingIgnoreCaseAndCategory_IdAndIsAvailableTrue(search, categoryId, pageable);
        } else if (categoryId == null && isVeg != null) {
            return menuRepo.findByNameContainingIgnoreCaseAndIsVegAndIsAvailableTrue(search, isVeg, pageable);
        } else {
            return menuRepo.findByNameContainingIgnoreCaseAndCategory_IdAndIsVegAndIsAvailableTrue(search, categoryId, isVeg, pageable);
        }
    }

    public MenuItem getItem(Long id) {
        return menuRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("MenuItem", id));
    }

    public List<Category> getCategories() {
        List<Category> all = categoryRepo.findAll();
        java.util.Map<String, Category> unique = new java.util.LinkedHashMap<>();
        for (Category c : all) {
            unique.putIfAbsent(c.getName(), c);
        }
        return new java.util.ArrayList<>(unique.values());
    }

    @Transactional
    public MenuItem createItem(MenuItem item) {
        // Resolve category from nested categoryId if present
        if (item.getCategory() != null && item.getCategory().getId() != null) {
            categoryRepo.findById(item.getCategory().getId())
                    .ifPresent(item::setCategory);
        }
        return menuRepo.save(item);
    }

    @Transactional
    public MenuItem updateItem(Long id, MenuItem updated) {
        MenuItem item = getItem(id);
        item.setName(updated.getName());
        item.setDescription(updated.getDescription());
        item.setPrice(updated.getPrice());
        item.setImageUrl(updated.getImageUrl());
        item.setIsVeg(updated.getIsVeg());
        item.setCalories(updated.getCalories());
        item.setIsSeasonal(updated.getIsSeasonal());
        // Re-link category if provided
        if (updated.getCategory() != null && updated.getCategory().getId() != null) {
            categoryRepo.findById(updated.getCategory().getId())
                    .ifPresent(item::setCategory);
        }
        return menuRepo.save(item);
    }

    @Transactional
    public void deleteItem(Long id) {
        menuRepo.deleteById(id);
    }

    @Transactional
    public MenuItem toggleAvailability(Long id) {
        MenuItem item = getItem(id);
        item.setIsAvailable(!item.getIsAvailable());
        return menuRepo.save(item);
    }
}
