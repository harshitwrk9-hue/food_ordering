package com.foodorder.service;

import com.foodorder.entity.Order;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@Service
public class PaymentService {

    private final Random random = new Random();

    public PaymentResult processPayment(Order order, PaymentRequest paymentRequest) {
        // Simulate payment processing delay
        try {
            Thread.sleep(1000 + random.nextInt(2000)); // 1-3 seconds delay
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        // Simulate payment success/failure (90% success rate)
        boolean isSuccessful = random.nextDouble() < 0.9;

        PaymentResult result = new PaymentResult();
        result.setTransactionId(UUID.randomUUID().toString());
        result.setOrderId(order.getId());
        result.setAmount(order.getTotalAmount());
        result.setPaymentMethod(paymentRequest.getPaymentMethod());
        result.setProcessedAt(LocalDateTime.now());
        result.setSuccessful(isSuccessful);

        if (isSuccessful) {
            result.setStatus("COMPLETED");
            result.setMessage("Payment processed successfully");
        } else {
            result.setStatus("FAILED");
            result.setMessage(getRandomFailureReason());
        }

        return result;
    }

    public PaymentResult refundPayment(String transactionId, BigDecimal amount) {
        // Simulate refund processing
        try {
            Thread.sleep(500 + random.nextInt(1000)); // 0.5-1.5 seconds delay
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        PaymentResult result = new PaymentResult();
        result.setTransactionId(UUID.randomUUID().toString());
        result.setOriginalTransactionId(transactionId);
        result.setAmount(amount);
        result.setProcessedAt(LocalDateTime.now());
        result.setSuccessful(true); // Refunds always succeed in simulation
        result.setStatus("REFUNDED");
        result.setMessage("Refund processed successfully");

        return result;
    }

    public boolean validatePaymentMethod(String paymentMethod) {
        return paymentMethod != null && 
               (paymentMethod.equals("CREDIT_CARD") || 
                paymentMethod.equals("DEBIT_CARD") || 
                paymentMethod.equals("DIGITAL_WALLET") ||
                paymentMethod.equals("UNIVERSITY_CARD"));
    }

    public Map<String, Object> getPaymentMethods() {
        Map<String, Object> methods = new HashMap<>();
        methods.put("CREDIT_CARD", "Credit Card");
        methods.put("DEBIT_CARD", "Debit Card");
        methods.put("DIGITAL_WALLET", "Digital Wallet");
        methods.put("UNIVERSITY_CARD", "University Card");
        return methods;
    }

    private String getRandomFailureReason() {
        String[] reasons = {
            "Insufficient funds",
            "Card expired",
            "Invalid card number",
            "Transaction declined by bank",
            "Network timeout",
            "Card blocked"
        };
        return reasons[random.nextInt(reasons.length)];
    }

    // Inner classes for payment data transfer
    public static class PaymentRequest {
        private String paymentMethod;
        private String cardNumber;
        private String expiryDate;
        private String cvv;
        private String cardHolderName;
        private BigDecimal amount;

        // Constructors
        public PaymentRequest() {}

        public PaymentRequest(String paymentMethod, BigDecimal amount) {
            this.paymentMethod = paymentMethod;
            this.amount = amount;
        }

        // Getters and setters
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getCardNumber() { return cardNumber; }
        public void setCardNumber(String cardNumber) { this.cardNumber = cardNumber; }
        public String getExpiryDate() { return expiryDate; }
        public void setExpiryDate(String expiryDate) { this.expiryDate = expiryDate; }
        public String getCvv() { return cvv; }
        public void setCvv(String cvv) { this.cvv = cvv; }
        public String getCardHolderName() { return cardHolderName; }
        public void setCardHolderName(String cardHolderName) { this.cardHolderName = cardHolderName; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
    }

    public static class PaymentResult {
        private String transactionId;
        private String originalTransactionId;
        private Long orderId;
        private BigDecimal amount;
        private String paymentMethod;
        private String status;
        private String message;
        private boolean successful;
        private LocalDateTime processedAt;

        // Constructors
        public PaymentResult() {}

        // Getters and setters
        public String getTransactionId() { return transactionId; }
        public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
        public String getOriginalTransactionId() { return originalTransactionId; }
        public void setOriginalTransactionId(String originalTransactionId) { this.originalTransactionId = originalTransactionId; }
        public Long getOrderId() { return orderId; }
        public void setOrderId(Long orderId) { this.orderId = orderId; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public boolean isSuccessful() { return successful; }
        public void setSuccessful(boolean successful) { this.successful = successful; }
        public LocalDateTime getProcessedAt() { return processedAt; }
        public void setProcessedAt(LocalDateTime processedAt) { this.processedAt = processedAt; }
    }
}