package com.foodorder.service;

import com.foodorder.entity.CartItem;
import com.foodorder.entity.MenuItem;
import com.foodorder.entity.User;
import com.foodorder.repository.CartItemRepository;
import com.foodorder.repository.MenuItemRepository;
import com.foodorder.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;
    
    @Autowired
    private MenuItemRepository menuItemRepository;
    
    @Autowired
    private UserRepository userRepository;

    public List<CartItem> getCartItems(Long userId) {
        return cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public CartItem addToCart(Long userId, Long menuItemId, Integer quantity) {
        // Validate user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Validate menu item
        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
        
        if (!menuItem.getIsAvailable()) {
            throw new RuntimeException("Menu item is not available");
        }
        
        validateQuantity(quantity);
        
        // Check if item already exists in cart
        Optional<CartItem> existingCartItem = cartItemRepository
                .findByUserIdAndMenuItemId(userId, menuItemId);
        
        if (existingCartItem.isPresent()) {
            // Update existing cart item
            CartItem cartItem = existingCartItem.get();
            cartItem.setQuantity(cartItem.getQuantity() + quantity);
            cartItem.setUpdatedAt(LocalDateTime.now());
            return cartItemRepository.save(cartItem);
        } else {
            // Create new cart item
            CartItem cartItem = new CartItem();
            cartItem.setUser(user);
            cartItem.setMenuItem(menuItem);
            cartItem.setQuantity(quantity);
            cartItem.setCreatedAt(LocalDateTime.now());
            cartItem.setUpdatedAt(LocalDateTime.now());
            return cartItemRepository.save(cartItem);
        }
    }

    public CartItem updateCartItemQuantity(Long userId, Long cartItemId, Integer quantity) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        // Verify ownership
        if (!cartItem.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to cart item");
        }
        
        validateQuantity(quantity);
        
        cartItem.setQuantity(quantity);
        cartItem.setUpdatedAt(LocalDateTime.now());
        
        return cartItemRepository.save(cartItem);
    }

    public void removeFromCart(Long userId, Long cartItemId) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        // Verify ownership
        if (!cartItem.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to cart item");
        }
        
        cartItemRepository.delete(cartItem);
    }

    public void clearCart(Long userId) {
        List<CartItem> cartItems = cartItemRepository.findByUserId(userId);
        cartItemRepository.deleteAll(cartItems);
    }

    public CartSummary getCartSummary(Long userId) {
        List<CartItem> cartItems = getCartItems(userId);
        
        BigDecimal subtotal = BigDecimal.ZERO;
        int totalItems = 0;
        
        for (CartItem item : cartItems) {
            BigDecimal itemTotal = item.getMenuItem().getPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity()));
            subtotal = subtotal.add(itemTotal);
            totalItems += item.getQuantity();
        }
        
        // Calculate tax (assuming 10% tax rate)
        BigDecimal taxRate = new BigDecimal("0.10");
        BigDecimal tax = subtotal.multiply(taxRate);
        
        // Calculate delivery fee (flat rate of $5 for orders under $50)
        BigDecimal deliveryFee = BigDecimal.ZERO;
        BigDecimal minimumForFreeDelivery = new BigDecimal("50.00");
        if (subtotal.compareTo(minimumForFreeDelivery) < 0 && subtotal.compareTo(BigDecimal.ZERO) > 0) {
            deliveryFee = new BigDecimal("5.00");
        }
        
        BigDecimal total = subtotal.add(tax).add(deliveryFee);
        
        return new CartSummary(cartItems, totalItems, subtotal, tax, deliveryFee, total);
    }

    public int getCartItemCount(Long userId) {
        return (int) cartItemRepository.countByUserId(userId);
    }

    public boolean isCartEmpty(Long userId) {
        return getCartItemCount(userId) == 0;
    }

    public void validateCartForCheckout(Long userId) {
        List<CartItem> cartItems = getCartItems(userId);
        
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }
        
        // Validate all menu items are still available
        for (CartItem item : cartItems) {
            MenuItem menuItem = item.getMenuItem();
            if (!menuItem.getIsAvailable()) {
                throw new RuntimeException("Menu item '" + menuItem.getName() + "' is no longer available");
            }
        }
    }

    public void syncCartWithMenuItems(Long userId) {
        List<CartItem> cartItems = getCartItems(userId);
        
        for (CartItem item : cartItems) {
            MenuItem menuItem = menuItemRepository.findById(item.getMenuItem().getId())
                    .orElse(null);
            
            if (menuItem == null || !menuItem.getIsAvailable()) {
                // Remove unavailable items from cart
                cartItemRepository.delete(item);
            }
        }
    }

    private void validateQuantity(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new RuntimeException("Quantity must be greater than 0");
        }
        
        if (quantity > 99) {
            throw new RuntimeException("Quantity cannot exceed 99");
        }
    }

    // DTO for cart summary
    public static class CartSummary {
        private List<CartItem> items;
        private int totalItems;
        private BigDecimal subtotal;
        private BigDecimal tax;
        private BigDecimal deliveryFee;
        private BigDecimal total;

        public CartSummary(List<CartItem> items, int totalItems, BigDecimal subtotal, 
                          BigDecimal tax, BigDecimal deliveryFee, BigDecimal total) {
            this.items = items;
            this.totalItems = totalItems;
            this.subtotal = subtotal;
            this.tax = tax;
            this.deliveryFee = deliveryFee;
            this.total = total;
        }

        // Getters
        public List<CartItem> getItems() {
            return items;
        }

        public int getTotalItems() {
            return totalItems;
        }

        public BigDecimal getSubtotal() {
            return subtotal;
        }

        public BigDecimal getTax() {
            return tax;
        }

        public BigDecimal getDeliveryFee() {
            return deliveryFee;
        }

        public BigDecimal getTotal() {
            return total;
        }
    }
}