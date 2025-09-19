package com.foodorder.repository;

import com.foodorder.entity.CartItem;
import com.foodorder.entity.MenuItem;
import com.foodorder.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    
    List<CartItem> findByUser(User user);
    
    List<CartItem> findByUserId(Long userId);
    
    Optional<CartItem> findByUserAndMenuItem(User user, MenuItem menuItem);
    
    Optional<CartItem> findByUserIdAndMenuItemId(Long userId, Long menuItemId);
    
    @Query("SELECT c FROM CartItem c WHERE c.user.id = :userId ORDER BY c.createdAt DESC")
    List<CartItem> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(c) FROM CartItem c WHERE c.user.id = :userId")
    long countByUserId(@Param("userId") Long userId);
    
    @Query("SELECT SUM(c.quantity) FROM CartItem c WHERE c.user.id = :userId")
    Integer getTotalQuantityByUserId(@Param("userId") Long userId);
    
    @Query("SELECT SUM(c.quantity * c.menuItem.price) FROM CartItem c WHERE c.user.id = :userId")
    Double getTotalAmountByUserId(@Param("userId") Long userId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM CartItem c WHERE c.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM CartItem c WHERE c.user = :user")
    void deleteByUser(@Param("user") User user);
    
    @Query("SELECT c FROM CartItem c WHERE c.menuItem.id = :menuItemId")
    List<CartItem> findByMenuItemId(@Param("menuItemId") Long menuItemId);
    
    boolean existsByUserAndMenuItem(User user, MenuItem menuItem);
    
    boolean existsByUserIdAndMenuItemId(Long userId, Long menuItemId);
}