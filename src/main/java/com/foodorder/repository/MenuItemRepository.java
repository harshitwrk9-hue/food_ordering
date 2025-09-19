package com.foodorder.repository;

import com.foodorder.entity.MenuItem;
import com.foodorder.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    
    List<MenuItem> findByCategory(Category category);
    
    List<MenuItem> findByCategoryId(Long categoryId);
    
    List<MenuItem> findByIsAvailableTrue();
    
    List<MenuItem> findByCategoryAndIsAvailableTrue(Category category);
    
    List<MenuItem> findByCategoryIdAndIsAvailableTrue(Long categoryId);
    
    org.springframework.data.domain.Page<MenuItem> findByCategoryIdAndIsAvailableTrue(Long categoryId, org.springframework.data.domain.Pageable pageable);
    
    @Query("SELECT m FROM MenuItem m WHERE m.name LIKE CONCAT('%', :name, '%') AND m.isAvailable = true")
    List<MenuItem> findByNameContainingAndIsAvailableTrue(@Param("name") String name);
    
    @Query("SELECT m FROM MenuItem m WHERE m.price BETWEEN :minPrice AND :maxPrice AND m.isAvailable = true")
    List<MenuItem> findByPriceBetweenAndIsAvailableTrue(@Param("minPrice") BigDecimal minPrice, @Param("maxPrice") BigDecimal maxPrice);
    
    @Query("SELECT m FROM MenuItem m WHERE (m.description LIKE CONCAT('%', :keyword, '%') OR m.name LIKE CONCAT('%', :keyword, '%')) AND m.isAvailable = true")
    List<MenuItem> searchByKeywordAndIsAvailableTrue(@Param("keyword") String keyword);
    
    @Query("SELECT m FROM MenuItem m WHERE m.category.name = :categoryName AND m.isAvailable = true")
    List<MenuItem> findByCategoryNameAndIsAvailableTrue(@Param("categoryName") String categoryName);
    
    @Query("SELECT COUNT(m) FROM MenuItem m WHERE m.isAvailable = true")
    long countByIsAvailableTrue();
    
    @Query("SELECT COUNT(m) FROM MenuItem m WHERE m.category.id = :categoryId AND m.isAvailable = true")
    long countByCategoryIdAndIsAvailableTrue(@Param("categoryId") Long categoryId);
    
    List<MenuItem> findTop10ByIsAvailableTrueOrderByCreatedAtDesc();
    
    @Query("SELECT m FROM MenuItem m WHERE m.isFeatured = true AND m.isAvailable = true")
    List<MenuItem> findByIsFeaturedTrueAndIsAvailableTrue();
    
    @Query("SELECT COUNT(m) FROM MenuItem m WHERE m.isFeatured = true AND m.isAvailable = true")
    long countByIsFeaturedTrueAndIsAvailableTrue();
    
    @Query("SELECT m FROM MenuItem m WHERE m.isFeatured = true AND m.isAvailable = true ORDER BY m.displayOrder ASC")
    List<MenuItem> findByIsFeaturedTrueAndIsAvailableTrueOrderByDisplayOrderAsc();
    
    @Query("SELECT m FROM MenuItem m WHERE m.isFeatured = true AND m.isAvailable = true ORDER BY m.displayOrder ASC")
    List<MenuItem> findByIsFeaturedTrueAndIsAvailableTrueOrderByDisplayOrderAsc(org.springframework.data.domain.Pageable pageable);
    
    List<MenuItem> findByCategoryIdAndIsAvailableTrueOrderByDisplayOrderAscNameAsc(Long categoryId);
    
    List<MenuItem> findByIsAvailableTrueOrderByDisplayOrderAscNameAsc();
    
    List<MenuItem> findByIsAvailableOrderByDisplayOrderAscNameAsc(Boolean isAvailable);
    
    List<MenuItem> findAllByOrderByDisplayOrderAscNameAsc();
    
    List<MenuItem> findByCategoryIdOrderByDisplayOrderAscNameAsc(Long categoryId);
    
    org.springframework.data.domain.Page<MenuItem> findByIsAvailableTrue(org.springframework.data.domain.Pageable pageable);
    
    boolean existsByNameIgnoreCaseAndCategoryId(String name, Long categoryId);
    
    Optional<MenuItem> findByNameIgnoreCaseAndCategoryIdAndIdNot(String name, Long categoryId, Long id);
}