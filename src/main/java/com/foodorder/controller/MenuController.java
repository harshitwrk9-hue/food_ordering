package com.foodorder.controller;

import com.foodorder.entity.Category;
import com.foodorder.entity.MenuItem;
import com.foodorder.service.CategoryService;
import com.foodorder.service.MenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    @Autowired
    private MenuService menuService;
    
    @Autowired
    private CategoryService categoryService;

    // Public endpoints for browsing menu
    @GetMapping("/items")
    public ResponseEntity<Map<String, Object>> getAvailableMenuItems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<MenuItem> menuItems = menuService.getAvailableMenuItems(pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("items", menuItems.getContent());
        response.put("currentPage", menuItems.getNumber());
        response.put("totalItems", menuItems.getTotalElements());
        response.put("totalPages", menuItems.getTotalPages());
        response.put("hasNext", menuItems.hasNext());
        response.put("hasPrevious", menuItems.hasPrevious());
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/items/{id}")
    public ResponseEntity<MenuItem> getMenuItem(@PathVariable Long id) {
        Optional<MenuItem> menuItem = menuService.getMenuItemById(id);
        return menuItem.map(ResponseEntity::ok)
                      .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getActiveCategories() {
        List<Category> categories = categoryService.getAllActiveCategories();
        return ResponseEntity.ok(categories);
    }

    @GetMapping("/categories/{categoryId}/items")
    public ResponseEntity<Map<String, Object>> getMenuItemsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<MenuItem> menuItems = menuService.getMenuItemsByCategory(categoryId, pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("items", menuItems.getContent());
        response.put("currentPage", menuItems.getNumber());
        response.put("totalItems", menuItems.getTotalElements());
        response.put("totalPages", menuItems.getTotalPages());
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    public ResponseEntity<List<MenuItem>> searchMenuItems(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "20") int limit) {
        
        List<MenuItem> menuItems = menuService.searchMenuItems(keyword, limit);
        return ResponseEntity.ok(menuItems);
    }

    @GetMapping("/filter")
    public ResponseEntity<List<MenuItem>> filterMenuItems(
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "false") boolean featuredOnly) {
        
        List<MenuItem> menuItems;
        
        if (minPrice != null && maxPrice != null) {
            menuItems = menuService.getMenuItemsByPriceRange(minPrice, maxPrice);
        } else if (categoryId != null) {
            menuItems = menuService.getMenuItemsByCategory(categoryId);
        } else if (featuredOnly) {
            menuItems = menuService.getFeaturedMenuItems();
        } else {
            menuItems = menuService.getAllAvailableMenuItems();
        }
        
        return ResponseEntity.ok(menuItems);
    }

    @GetMapping("/featured")
    public ResponseEntity<List<MenuItem>> getFeaturedItems() {
        List<MenuItem> featuredItems = menuService.getFeaturedMenuItems();
        return ResponseEntity.ok(featuredItems);
    }

    // Admin endpoints for menu management
    @GetMapping("/admin/items")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<Map<String, Object>> getAllMenuItems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<MenuItem> menuItems = menuService.getAllMenuItems(pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("items", menuItems.getContent());
        response.put("currentPage", menuItems.getNumber());
        response.put("totalItems", menuItems.getTotalElements());
        response.put("totalPages", menuItems.getTotalPages());
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/admin/items")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<Map<String, Object>> createMenuItem(@RequestBody MenuItem menuItem) {
        try {
            MenuItem createdItem = menuService.createMenuItem(menuItem);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Menu item created successfully");
            response.put("item", createdItem);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/admin/items/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<Map<String, Object>> updateMenuItem(
            @PathVariable Long id, 
            @RequestBody MenuItem menuItem) {
        try {
            MenuItem updatedItem = menuService.updateMenuItem(id, menuItem);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Menu item updated successfully");
            response.put("item", updatedItem);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping("/admin/items/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> deleteMenuItem(@PathVariable Long id) {
        try {
            menuService.deleteMenuItem(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Menu item deleted successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PatchMapping("/admin/items/{id}/availability")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<Map<String, Object>> toggleAvailability(@PathVariable Long id) {
        try {
            MenuItem updatedItem = menuService.toggleAvailability(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Availability updated successfully");
            response.put("item", updatedItem);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PatchMapping("/admin/items/{id}/featured")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<Map<String, Object>> toggleFeatured(@PathVariable Long id) {
        try {
            MenuItem updatedItem = menuService.toggleFeatured(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Featured status updated successfully");
            response.put("item", updatedItem);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    // Category management endpoints
    @GetMapping("/admin/categories")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<List<Category>> getAllCategories() {
        List<Category> categories = categoryService.getAllCategories();
        return ResponseEntity.ok(categories);
    }

    @PostMapping("/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> createCategory(@RequestBody Category category) {
        try {
            Category createdCategory = categoryService.createCategory(category);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Category created successfully");
            response.put("category", createdCategory);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/admin/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateCategory(
            @PathVariable Long id, 
            @RequestBody Category category) {
        try {
            Category updatedCategory = categoryService.updateCategory(id, category);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Category updated successfully");
            response.put("category", updatedCategory);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping("/admin/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> deleteCategory(@PathVariable Long id) {
        try {
            categoryService.deleteCategory(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Category deleted successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PatchMapping("/admin/categories/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> toggleCategoryStatus(@PathVariable Long id) {
        try {
            Category updatedCategory = categoryService.toggleActiveStatus(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Category status updated successfully");
            response.put("category", updatedCategory);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/admin/stats")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<Map<String, Object>> getMenuStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMenuItems", menuService.getMenuItemCount());
        stats.put("availableMenuItems", menuService.getAvailableMenuItemCount());
        stats.put("featuredMenuItems", menuService.getFeaturedMenuItemCount());
        stats.put("totalCategories", categoryService.getCategoryCount());
        stats.put("activeCategories", categoryService.getActiveCategoryCount());
        
        return ResponseEntity.ok(stats);
    }
}