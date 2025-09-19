package com.foodorder.repository;

import com.foodorder.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    
    Optional<Category> findByName(String name);
    
    boolean existsByName(String name);
    
    List<Category> findByIsActiveTrue();
    
    @Query("SELECT c FROM Category c WHERE c.name LIKE CONCAT('%', :name, '%') AND c.isActive = true")
    List<Category> findByNameContainingAndActiveTrue(@Param("name") String name);
    
    @Query("SELECT c FROM Category c WHERE (c.description LIKE CONCAT('%', :keyword, '%') OR c.name LIKE CONCAT('%', :keyword, '%')) AND c.isActive = true")
    List<Category> searchByKeywordAndActiveTrue(@Param("keyword") String keyword);
    
    @Query("SELECT c FROM Category c ORDER BY c.displayOrder ASC")
    List<Category> findAllOrderByDisplayOrder();
    
    @Query("SELECT c FROM Category c WHERE c.isActive = true ORDER BY c.displayOrder ASC")
    List<Category> findByIsActiveTrueOrderByDisplayOrder();
    
    @Query("SELECT COUNT(c) FROM Category c WHERE c.isActive = true")
    long countByIsActiveTrue();
    
    @Query("SELECT c FROM Category c WHERE SIZE(c.menuItems) > 0 AND c.isActive = true")
    List<Category> findCategoriesWithMenuItems();
    
    Optional<Category> findByNameIgnoreCaseAndIdNot(String name, Long id);
    
    // Additional methods needed by CategoryService
    Optional<Category> findByNameIgnoreCase(String name);
    
    List<Category> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCaseAndIsActiveTrue(String name, String description);
    
    List<Category> findAllByOrderByDisplayOrderAscNameAsc();
    
    List<Category> findByIsActiveOrderByDisplayOrderAscNameAsc(boolean isActive);
    
    List<Category> findByIsActiveTrueOrderByDisplayOrderAscNameAsc();
    
    boolean existsByNameIgnoreCase(String name);
    
    @Query("SELECT MAX(c.displayOrder) FROM Category c")
    Integer findMaxDisplayOrder();
}