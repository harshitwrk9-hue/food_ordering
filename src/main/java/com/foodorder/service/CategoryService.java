package com.foodorder.service;

import com.foodorder.entity.Category;
import com.foodorder.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    // Public operations
    public List<Category> getAllActiveCategories() {
        return categoryRepository.findByIsActiveTrueOrderByDisplayOrderAscNameAsc();
    }

    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    public Optional<Category> getCategoryByName(String name) {
        return categoryRepository.findByNameIgnoreCase(name);
    }

    public List<Category> searchCategories(String keyword) {
        return categoryRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCaseAndIsActiveTrue(
                keyword, keyword);
    }

    // Admin operations
    public List<Category> getAllCategories() {
        return categoryRepository.findAllByOrderByDisplayOrderAscNameAsc();
    }

    public List<Category> getCategoriesByStatus(boolean isActive) {
        return categoryRepository.findByIsActiveOrderByDisplayOrderAscNameAsc(isActive);
    }

    public Category createCategory(Category category) {
        validateCategory(category);
        
        // Check for duplicate names
        if (categoryRepository.existsByNameIgnoreCase(category.getName())) {
            throw new RuntimeException("Category with this name already exists");
        }
        
        // Set default values
        if (category.getIsActive() == null) {
            category.setIsActive(true);
        }
        
        if (category.getDisplayOrder() == null) {
            // Set display order to be last
            Integer maxOrder = categoryRepository.findMaxDisplayOrder();
            category.setDisplayOrder(maxOrder != null ? maxOrder + 1 : 1);
        }
        
        category.setCreatedAt(LocalDateTime.now());
        category.setUpdatedAt(LocalDateTime.now());
        
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category updatedCategory) {
        Category existingCategory = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        validateCategory(updatedCategory);
        
        // Check for duplicate names (excluding current category)
        Optional<Category> duplicateCategory = categoryRepository
                .findByNameIgnoreCaseAndIdNot(updatedCategory.getName(), id);
        if (duplicateCategory.isPresent()) {
            throw new RuntimeException("Category with this name already exists");
        }
        
        // Update fields
        existingCategory.setName(updatedCategory.getName());
        existingCategory.setDescription(updatedCategory.getDescription());
        existingCategory.setImageUrl(updatedCategory.getImageUrl());
        existingCategory.setIsActive(updatedCategory.getIsActive());
        existingCategory.setDisplayOrder(updatedCategory.getDisplayOrder());
        existingCategory.setUpdatedAt(LocalDateTime.now());
        
        return categoryRepository.save(existingCategory);
    }

    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        // Check if category has menu items
        // Note: This would require checking MenuItemRepository
        // For now, we'll do a soft delete
        category.setIsActive(false);
        category.setUpdatedAt(LocalDateTime.now());
        categoryRepository.save(category);
    }

    public void hardDeleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new RuntimeException("Category not found");
        }
        
        // Note: In a real application, you should check for foreign key constraints
        // and handle menu items that belong to this category
        categoryRepository.deleteById(id);
    }

    public Category toggleActiveStatus(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        category.setIsActive(!category.getIsActive());
        category.setUpdatedAt(LocalDateTime.now());
        
        return categoryRepository.save(category);
    }

    public void updateDisplayOrder(Long id, Integer displayOrder) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        
        category.setDisplayOrder(displayOrder);
        category.setUpdatedAt(LocalDateTime.now());
        
        categoryRepository.save(category);
    }

    public void reorderCategories(List<CategoryOrderUpdate> orderUpdates) {
        for (CategoryOrderUpdate update : orderUpdates) {
            updateDisplayOrder(update.getCategoryId(), update.getDisplayOrder());
        }
    }

    public void bulkUpdateStatus(List<Long> categoryIds, boolean isActive) {
        List<Category> categories = categoryRepository.findAllById(categoryIds);
        
        for (Category category : categories) {
            category.setIsActive(isActive);
            category.setUpdatedAt(LocalDateTime.now());
        }
        
        categoryRepository.saveAll(categories);
    }

    public long getCategoryCount() {
        return categoryRepository.count();
    }

    public long getActiveCategoryCount() {
        return categoryRepository.countByIsActiveTrue();
    }

    public List<Category> getCategoriesWithMenuItemCount() {
        // This would require a custom query to join with menu items
        // For now, return all active categories
        return getAllActiveCategories();
    }

    private void validateCategory(Category category) {
        if (category.getName() == null || category.getName().trim().isEmpty()) {
            throw new RuntimeException("Category name is required");
        }
        
        if (category.getName().length() > 100) {
            throw new RuntimeException("Category name must be less than 100 characters");
        }
        
        if (category.getDescription() != null && category.getDescription().length() > 500) {
            throw new RuntimeException("Category description must be less than 500 characters");
        }
        
        if (category.getDisplayOrder() != null && category.getDisplayOrder() < 0) {
            throw new RuntimeException("Display order must be a positive number");
        }
    }

    // DTO for category reordering
    public static class CategoryOrderUpdate {
        private Long categoryId;
        private Integer displayOrder;

        public CategoryOrderUpdate() {}

        public CategoryOrderUpdate(Long categoryId, Integer displayOrder) {
            this.categoryId = categoryId;
            this.displayOrder = displayOrder;
        }

        // Getters and Setters
        public Long getCategoryId() {
            return categoryId;
        }

        public void setCategoryId(Long categoryId) {
            this.categoryId = categoryId;
        }

        public Integer getDisplayOrder() {
            return displayOrder;
        }

        public void setDisplayOrder(Integer displayOrder) {
            this.displayOrder = displayOrder;
        }
    }
}