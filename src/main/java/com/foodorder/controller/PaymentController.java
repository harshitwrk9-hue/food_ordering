package com.foodorder.controller;

import com.foodorder.entity.Order;
import com.foodorder.service.OrderService;
import com.foodorder.service.PaymentService;
import com.foodorder.service.PaymentService.PaymentRequest;
import com.foodorder.service.PaymentService.PaymentResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private OrderService orderService;

    @PostMapping("/process/{orderId}")
    @PreAuthorize("hasRole('STUDENT') or hasRole('FACULTY') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> processPayment(
            @PathVariable Long orderId,
            @RequestBody PaymentRequest paymentRequest) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Get the order
            Optional<Order> orderOpt = orderService.getOrderById(orderId);
            
            if (!orderOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Order not found");
                return ResponseEntity.notFound().build();
            }
            
            Order order = orderOpt.get();
            
            // Check if order is already paid
            if (order.getPaymentStatus() == Order.PaymentStatus.PAID) {
                response.put("success", false);
                response.put("message", "Order is already paid");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Validate payment method
            if (!paymentService.validatePaymentMethod(paymentRequest.getPaymentMethod())) {
                response.put("success", false);
                response.put("message", "Invalid payment method");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Set the amount from order
            paymentRequest.setAmount(order.getTotalAmount());
            
            // Process payment
            PaymentResult result = paymentService.processPayment(order, paymentRequest);
            
            if (result.isSuccessful()) {
                // Update order payment status
                orderService.updatePaymentStatus(orderId, Order.PaymentStatus.PAID);
                
                response.put("success", true);
                response.put("message", "Payment processed successfully");
                response.put("transactionId", result.getTransactionId());
                response.put("amount", result.getAmount());
                response.put("paymentMethod", result.getPaymentMethod());
                response.put("processedAt", result.getProcessedAt());
            } else {
                response.put("success", false);
                response.put("message", result.getMessage());
                response.put("transactionId", result.getTransactionId());
            }
            
            return ResponseEntity.ok(response);
            
        } catch (EntityNotFoundException e) {
            response.put("success", false);
            response.put("message", "Order not found");
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Payment processing failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @PostMapping("/refund/{orderId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> refundPayment(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> refundRequest) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Order> orderOpt = orderService.getOrderById(orderId);
            
            if (!orderOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Order not found");
                return ResponseEntity.notFound().build();
            }
            
            Order order = orderOpt.get();
            
            if (order == null) {
                response.put("success", false);
                response.put("message", "Order not found");
                return ResponseEntity.notFound().build();
            }
            
            if (order.getPaymentStatus() != Order.PaymentStatus.PAID) {
                response.put("success", false);
                response.put("message", "Order is not paid, cannot refund");
                return ResponseEntity.badRequest().body(response);
            }
            
            String transactionId = refundRequest.get("transactionId");
            if (transactionId == null || transactionId.isEmpty()) {
                response.put("success", false);
                response.put("message", "Transaction ID is required for refund");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Process refund
            PaymentResult result = paymentService.refundPayment(transactionId, order.getTotalAmount());
            
            if (result.isSuccessful()) {
                // Update order payment status
                orderService.updatePaymentStatus(orderId, Order.PaymentStatus.REFUNDED);
                
                response.put("success", true);
                response.put("message", "Refund processed successfully");
                response.put("refundTransactionId", result.getTransactionId());
                response.put("originalTransactionId", result.getOriginalTransactionId());
                response.put("amount", result.getAmount());
                response.put("processedAt", result.getProcessedAt());
            } else {
                response.put("success", false);
                response.put("message", result.getMessage());
            }
            
            return ResponseEntity.ok(response);
            
        } catch (EntityNotFoundException e) {
            response.put("success", false);
            response.put("message", "Order not found");
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Refund processing failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @GetMapping("/methods")
    public ResponseEntity<Map<String, Object>> getPaymentMethods() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("paymentMethods", paymentService.getPaymentMethods());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/status/{orderId}")
    @PreAuthorize("hasRole('STUDENT') or hasRole('FACULTY') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getPaymentStatus(@PathVariable Long orderId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Order> orderOpt = orderService.getOrderById(orderId);
            
            if (!orderOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Order not found");
                return ResponseEntity.notFound().build();
            }
            
            Order order = orderOpt.get();
            
            if (order == null) {
                response.put("success", false);
                response.put("message", "Order not found");
                return ResponseEntity.notFound().build();
            }
            
            response.put("success", true);
            response.put("orderId", order.getId());
            response.put("orderNumber", order.getOrderNumber());
            response.put("paymentStatus", order.getPaymentStatus());
            response.put("totalAmount", order.getTotalAmount());
            response.put("paymentMethod", order.getPaymentMethod());
            
            return ResponseEntity.ok(response);
            
        } catch (EntityNotFoundException e) {
            response.put("success", false);
            response.put("message", "Order not found");
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to get payment status: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @PostMapping("/simulate-failure")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> simulatePaymentFailure(
            @RequestBody Map<String, Object> request) {
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("message", "Simulated payment failure");
        response.put("transactionId", "FAILED_" + System.currentTimeMillis());
        
        return ResponseEntity.ok(response);
    }
}