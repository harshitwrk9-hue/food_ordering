package com.minimal.controller;

import com.minimal.model.Contact;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.Map;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    
    @PostMapping("/contact")
    public ResponseEntity<Map<String, Object>> submitContact(@Valid @RequestBody Contact contact) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Log the contact submission (in a real app, you'd save to database)
            System.out.println("Contact form submission received at " + 
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            System.out.println("From: " + contact.getName() + " (" + contact.getEmail() + ")");
            System.out.println("Subject: " + contact.getSubject());
            System.out.println("Message: " + contact.getMessage());
            System.out.println("---");
            
            // Simulate processing (in a real app, you might send email, save to DB, etc.)
            Thread.sleep(500); // Simulate some processing time
            
            response.put("success", true);
            response.put("message", "Thank you for your message! We'll get back to you soon.");
            response.put("timestamp", LocalDateTime.now().toString());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Sorry, there was an error processing your request. Please try again.");
            response.put("error", e.getMessage());
            
            return ResponseEntity.status(500).body(response);
        }
    }
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("timestamp", LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }
}