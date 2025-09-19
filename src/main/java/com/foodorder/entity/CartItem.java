package com.foodorder.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonBackReference;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "cart_items", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "menu_item_id"})
})
public class CartItem {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 99, message = "Quantity cannot exceed 99")
    @Column(nullable = false)
    private Integer quantity;
    
    @Size(max = 200, message = "Special instructions cannot exceed 200 characters")
    @Column(name = "special_instructions", length = 200)
    private String specialInstructions;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonBackReference
    private User user;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "menu_item_id", nullable = false)
    @JsonBackReference
    private MenuItem menuItem;
    
    // Constructors
    public CartItem() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public CartItem(User user, MenuItem menuItem, Integer quantity) {
        this();
        this.user = user;
        this.menuItem = menuItem;
        this.quantity = quantity;
    }
    
    public CartItem(User user, MenuItem menuItem, Integer quantity, String specialInstructions) {
        this(user, menuItem, quantity);
        this.specialInstructions = specialInstructions;
    }
    
    // Lifecycle callbacks
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Utility methods
    public BigDecimal getSubtotal() {
        if (menuItem != null && menuItem.getPrice() != null && quantity != null) {
            return menuItem.getPrice().multiply(BigDecimal.valueOf(quantity));
        }
        return BigDecimal.ZERO;
    }
    
    public BigDecimal getItemPrice() {
        return menuItem != null ? menuItem.getPrice() : BigDecimal.ZERO;
    }
    
    public String getItemName() {
        return menuItem != null ? menuItem.getName() : "Unknown Item";
    }
    
    public String getItemDescription() {
        return menuItem != null ? menuItem.getDescription() : "";
    }
    
    public String getItemImageUrl() {
        return menuItem != null ? menuItem.getImageUrl() : null;
    }
    
    public boolean isItemAvailable() {
        return menuItem != null && menuItem.isAvailable();
    }
    
    public Long getCategoryId() {
        return menuItem != null && menuItem.getCategory() != null ? 
               menuItem.getCategory().getId() : null;
    }
    
    public String getCategoryName() {
        return menuItem != null && menuItem.getCategory() != null ? 
               menuItem.getCategory().getName() : "Unknown Category";
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Integer getQuantity() {
        return quantity;
    }
    
    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
    
    public String getSpecialInstructions() {
        return specialInstructions;
    }
    
    public void setSpecialInstructions(String specialInstructions) {
        this.specialInstructions = specialInstructions;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public MenuItem getMenuItem() {
        return menuItem;
    }
    
    public void setMenuItem(MenuItem menuItem) {
        this.menuItem = menuItem;
    }
    
    @Override
    public String toString() {
        return "CartItem{" +
                "id=" + id +
                ", quantity=" + quantity +
                ", menuItem=" + (menuItem != null ? menuItem.getName() : "null") +
                ", user=" + (user != null ? user.getUsername() : "null") +
                ", subtotal=" + getSubtotal() +
                '}';
    }
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof CartItem)) return false;
        CartItem cartItem = (CartItem) o;
        return id != null && id.equals(cartItem.id);
    }
    
    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}