package com.foodorder.repository;

import com.foodorder.entity.OrderItem;
import com.foodorder.entity.Order;
import com.foodorder.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    List<OrderItem> findByOrder(Order order);
    
    List<OrderItem> findByOrderId(Long orderId);
    
    List<OrderItem> findByMenuItem(MenuItem menuItem);
    
    List<OrderItem> findByMenuItemId(Long menuItemId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.id = :orderId ORDER BY oi.id ASC")
    List<OrderItem> findByOrderIdOrderById(@Param("orderId") Long orderId);
    
    @Query("SELECT COUNT(oi) FROM OrderItem oi WHERE oi.order.id = :orderId")
    long countByOrderId(@Param("orderId") Long orderId);
    
    @Query("SELECT SUM(oi.quantity) FROM OrderItem oi WHERE oi.order.id = :orderId")
    Integer getTotalQuantityByOrderId(@Param("orderId") Long orderId);
    
    @Query("SELECT SUM(oi.quantity * oi.price) FROM OrderItem oi WHERE oi.order.id = :orderId")
    Double getTotalAmountByOrderId(@Param("orderId") Long orderId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.menuItem.id = :menuItemId ORDER BY oi.order.createdAt DESC")
    List<OrderItem> findByMenuItemIdOrderByOrderCreatedAtDesc(@Param("menuItemId") Long menuItemId);
    
    @Query("SELECT COUNT(oi) FROM OrderItem oi WHERE oi.menuItem.id = :menuItemId")
    long countByMenuItemId(@Param("menuItemId") Long menuItemId);
    
    @Query("SELECT SUM(oi.quantity) FROM OrderItem oi WHERE oi.menuItem.id = :menuItemId")
    Integer getTotalQuantitySoldByMenuItemId(@Param("menuItemId") Long menuItemId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.id = :orderId ORDER BY oi.createdAt ASC")
    List<OrderItem> findByOrderIdOrderByCreatedAtAsc(@Param("orderId") Long orderId);
    
    @Query("SELECT oi.menuItem.id, SUM(oi.quantity) FROM OrderItem oi GROUP BY oi.menuItem.id ORDER BY SUM(oi.quantity) DESC")
    List<Object[]> findMostPopularMenuItems();
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.user.id = :userId")
    List<OrderItem> findByUserId(@Param("userId") Long userId);
}