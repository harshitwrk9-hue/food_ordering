package com.foodorder.service;

import com.foodorder.entity.MenuItem;
import com.foodorder.entity.Category;
import com.foodorder.repository.MenuItemRepository;
import com.foodorder.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class MenuService {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    // Public menu operations
    public List<MenuItem> getAllAvailableMenuItems() {
        return menuItemRepository.findByIsAvailableTrue();
    }
    
    public Page<MenuItem> getAvailableMenuItems(Pageable pageable) {
        return menuItemRepository.findByIsAvailableTrue(pageable);
    }

    public List<MenuItem> getMenuItemsByCategory(Long categoryId) {
        return menuItemRepository.findByCategoryIdAndIsAvailableTrue(categoryId);
    }
    
    public Page<MenuItem> getMenuItemsByCategory(Long categoryId, Pageable pageable) {
        return menuItemRepository.findByCategoryIdAndIsAvailableTrue(categoryId, pageable);
    }

    public List<MenuItem> getMenuItemsByCategoryName(String categoryName) {
        return menuItemRepository.findByCategoryNameAndIsAvailableTrue(categoryName);
    }

    public Optional<MenuItem> getMenuItemById(Long id) {
        return menuItemRepository.findById(id);
    }

    public List<MenuItem> searchMenuItems(String keyword) {
        return menuItemRepository.searchByKeywordAndIsAvailableTrue(keyword);
    }

    public List<MenuItem> searchMenuItems(String keyword, int limit) {
        List<MenuItem> allResults = menuItemRepository.searchByKeywordAndIsAvailableTrue(keyword);
        return allResults.size() > limit ? allResults.subList(0, limit) : allResults;
    }

    public List<MenuItem> getMenuItemsByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return menuItemRepository.findByPriceBetweenAndIsAvailableTrue(minPrice, maxPrice);
    }

    public List<MenuItem> getFeaturedMenuItems() {
        return menuItemRepository.findByIsFeaturedTrueAndIsAvailableTrueOrderByDisplayOrderAsc();
    }

    public Page<MenuItem> getMenuItemsPaginated(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return menuItemRepository.findByIsAvailableTrue(pageable);
    }

    // Admin operations
    public MenuItem createMenuItem(MenuItem menuItem) {
        validateMenuItem(menuItem);
        
        // Verify category exists
        if (menuItem.getCategory() != null && menuItem.getCategory().getId() != null) {
            Category category = categoryRepository.findById(menuItem.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            menuItem.setCategory(category);
        }
        
        menuItem.setCreatedAt(LocalDateTime.now());
        menuItem.setUpdatedAt(LocalDateTime.now());
        
        return menuItemRepository.save(menuItem);
    }

    public MenuItem updateMenuItem(Long id, MenuItem updatedMenuItem) {
        MenuItem existingMenuItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
        
        validateMenuItem(updatedMenuItem);
        
        // Update fields
        existingMenuItem.setName(updatedMenuItem.getName());
        existingMenuItem.setDescription(updatedMenuItem.getDescription());
        existingMenuItem.setPrice(updatedMenuItem.getPrice());
        existingMenuItem.setImageUrl(updatedMenuItem.getImageUrl());
        existingMenuItem.setIsAvailable(updatedMenuItem.getIsAvailable());
        existingMenuItem.setIsFeatured(updatedMenuItem.getIsFeatured());
        existingMenuItem.setDisplayOrder(updatedMenuItem.getDisplayOrder());
        existingMenuItem.setPreparationTime(updatedMenuItem.getPreparationTime());
        existingMenuItem.setIngredients(updatedMenuItem.getIngredients());
        existingMenuItem.setNutritionalInfo(updatedMenuItem.getNutritionalInfo());
        existingMenuItem.setAllergens(updatedMenuItem.getAllergens());
        existingMenuItem.setSpicyLevel(updatedMenuItem.getSpicyLevel());
        existingMenuItem.setIsVegetarian(updatedMenuItem.getIsVegetarian());
        existingMenuItem.setIsVegan(updatedMenuItem.getIsVegan());
        existingMenuItem.setIsGlutenFree(updatedMenuItem.getIsGlutenFree());
        
        // Update category if provided
        if (updatedMenuItem.getCategory() != null && updatedMenuItem.getCategory().getId() != null) {
            Category category = categoryRepository.findById(updatedMenuItem.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            existingMenuItem.setCategory(category);
        }
        
        existingMenuItem.setUpdatedAt(LocalDateTime.now());
        
        return menuItemRepository.save(existingMenuItem);
    }

    public void deleteMenuItem(Long id) {
        MenuItem menuItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
        
        // Soft delete - just mark as unavailable
        menuItem.setIsAvailable(false);
        menuItem.setUpdatedAt(LocalDateTime.now());
        menuItemRepository.save(menuItem);
    }

    public void hardDeleteMenuItem(Long id) {
        if (!menuItemRepository.existsById(id)) {
            throw new RuntimeException("Menu item not found");
        }
        menuItemRepository.deleteById(id);
    }

    public MenuItem toggleAvailability(Long id) {
        MenuItem menuItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
        
        menuItem.setIsAvailable(!menuItem.getIsAvailable());
        menuItem.setUpdatedAt(LocalDateTime.now());
        
        return menuItemRepository.save(menuItem);
    }

    public MenuItem toggleFeatured(Long id) {
        MenuItem menuItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
        
        menuItem.setIsFeatured(!menuItem.getIsFeatured());
        menuItem.setUpdatedAt(LocalDateTime.now());
        
        return menuItemRepository.save(menuItem);
    }

    public List<MenuItem> getAllMenuItems() {
        return menuItemRepository.findAllByOrderByDisplayOrderAscNameAsc();
    }
    
    public Page<MenuItem> getAllMenuItems(Pageable pageable) {
        return menuItemRepository.findAll(pageable);
    }

    public List<MenuItem> getMenuItemsByAvailability(boolean isAvailable) {
        return menuItemRepository.findByIsAvailableOrderByDisplayOrderAscNameAsc(isAvailable);
    }

    public List<MenuItem> getMenuItemsByCategory(Long categoryId, boolean includeUnavailable) {
        if (includeUnavailable) {
            return menuItemRepository.findByCategoryIdOrderByDisplayOrderAscNameAsc(categoryId);
        } else {
            return menuItemRepository.findByCategoryIdAndIsAvailableTrueOrderByDisplayOrderAscNameAsc(categoryId);
        }
    }

    public void updateDisplayOrder(Long id, Integer displayOrder) {
        MenuItem menuItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
        
        menuItem.setDisplayOrder(displayOrder);
        menuItem.setUpdatedAt(LocalDateTime.now());
        
        menuItemRepository.save(menuItem);
    }

    public void bulkUpdateAvailability(List<Long> menuItemIds, boolean isAvailable) {
        List<MenuItem> menuItems = menuItemRepository.findAllById(menuItemIds);
        
        for (MenuItem menuItem : menuItems) {
            menuItem.setIsAvailable(isAvailable);
            menuItem.setUpdatedAt(LocalDateTime.now());
        }
        
        menuItemRepository.saveAll(menuItems);
    }

    public long getMenuItemCount() {
        return menuItemRepository.count();
    }

    public long getAvailableMenuItemCount() {
        return menuItemRepository.countByIsAvailableTrue();
    }

    public long getFeaturedMenuItemCount() {
        return menuItemRepository.countByIsFeaturedTrueAndIsAvailableTrue();
    }

    public List<MenuItem> getPopularMenuItems(int limit) {
        // This would require order statistics - for now return featured items
        Pageable pageable = PageRequest.of(0, limit);
        return menuItemRepository.findByIsFeaturedTrueAndIsAvailableTrueOrderByDisplayOrderAsc(pageable);
    }

    private void validateMenuItem(MenuItem menuItem) {
        if (menuItem.getName() == null || menuItem.getName().trim().isEmpty()) {
            throw new RuntimeException("Menu item name is required");
        }
        
        if (menuItem.getPrice() == null || menuItem.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Menu item price must be greater than 0");
        }
        
        if (menuItem.getCategory() == null) {
            throw new RuntimeException("Menu item category is required");
        }
        
        // Check for duplicate names within the same category
        if (menuItem.getId() == null) {
            // Creating new item
            boolean exists = menuItemRepository.existsByNameIgnoreCaseAndCategoryId(
                    menuItem.getName(), menuItem.getCategory().getId());
            if (exists) {
                throw new RuntimeException("Menu item with this name already exists in the category");
            }
        } else {
            // Updating existing item
            Optional<MenuItem> existing = menuItemRepository
                    .findByNameIgnoreCaseAndCategoryIdAndIdNot(
                            menuItem.getName(), 
                            menuItem.getCategory().getId(), 
                            menuItem.getId());
            if (existing.isPresent()) {
                throw new RuntimeException("Menu item with this name already exists in the category");
            }
        }
    }
}