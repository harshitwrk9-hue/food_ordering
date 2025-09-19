package com.foodorder.service;

import com.foodorder.entity.User;
import com.foodorder.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UserService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    public User createUser(User user) {
        // Check if username or email already exists
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new RuntimeException("Username already exists: " + user.getUsername());
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists: " + user.getEmail());
        }

        // Encode password
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        
        // Set default values
        user.setIsActive(true);
        user.setEmailVerified(false);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        
        // Set full name
        user.setFullName(user.getFirstName() + " " + user.getLastName());
        
        return userRepository.save(user);
    }

    public User updateUser(Long userId, User userDetails) {
        User user = getUserById(userId);
        
        // Update fields
        if (userDetails.getFirstName() != null) {
            user.setFirstName(userDetails.getFirstName());
        }
        if (userDetails.getLastName() != null) {
            user.setLastName(userDetails.getLastName());
        }
        if (userDetails.getEmail() != null && !userDetails.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(userDetails.getEmail())) {
                throw new RuntimeException("Email already exists: " + userDetails.getEmail());
            }
            user.setEmail(userDetails.getEmail());
            user.setEmailVerified(false); // Reset email verification
        }
        if (userDetails.getPhoneNumber() != null) {
            user.setPhoneNumber(userDetails.getPhoneNumber());
        }
        if (userDetails.getDepartment() != null) {
            user.setDepartment(userDetails.getDepartment());
        }
        if (userDetails.getStudentId() != null) {
            user.setStudentId(userDetails.getStudentId());
        }
        
        // Update full name
        user.setFullName(user.getFirstName() + " " + user.getLastName());
        user.setUpdatedAt(LocalDateTime.now());
        
        return userRepository.save(user);
    }

    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getAllUsers(int page, int size, String search, User.Role role, User.Status status) {
        // For now, return all users - pagination and filtering can be implemented later
        List<User> allUsers = userRepository.findAll();
        
        // Apply filters if provided
        if (search != null && !search.trim().isEmpty()) {
            String searchLower = search.toLowerCase();
            allUsers = allUsers.stream()
                .filter(user -> 
                    user.getUsername().toLowerCase().contains(searchLower) ||
                    user.getEmail().toLowerCase().contains(searchLower) ||
                    user.getFirstName().toLowerCase().contains(searchLower) ||
                    user.getLastName().toLowerCase().contains(searchLower) ||
                    (user.getStudentId() != null && user.getStudentId().toLowerCase().contains(searchLower)) ||
                    (user.getDepartment() != null && user.getDepartment().toLowerCase().contains(searchLower))
                )
                .collect(java.util.stream.Collectors.toList());
        }
        
        if (role != null) {
            allUsers = allUsers.stream()
                .filter(user -> user.getRole() == role)
                .collect(java.util.stream.Collectors.toList());
        }
        
        if (status != null) {
            allUsers = allUsers.stream()
                .filter(user -> user.getStatus() == status)
                .collect(java.util.stream.Collectors.toList());
        }
        
        // Apply pagination
        int start = page * size;
        int end = Math.min(start + size, allUsers.size());
        
        if (start >= allUsers.size()) {
            return new java.util.ArrayList<>();
        }
        
        return allUsers.subList(start, end);
    }

    public List<User> getActiveUsers() {
        return userRepository.findByIsActiveTrue();
    }

    public List<User> getUsersByRole(User.Role role) {
        return userRepository.findByRole(role);
    }

    public void deleteUser(Long userId) {
        User user = getUserById(userId);
        userRepository.delete(user);
    }

    public void deactivateUser(Long userId) {
        User user = getUserById(userId);
        user.setIsActive(false);
        user.setStatus(User.Status.INACTIVE);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public void activateUser(Long userId) {
        User user = getUserById(userId);
        user.setIsActive(true);
        user.setStatus(User.Status.ACTIVE);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public User updateUserStatus(Long userId, User.Status status) {
        User user = getUserById(userId);
        user.setStatus(status);
        
        // Update isActive based on status
        if (status == User.Status.ACTIVE) {
            user.setIsActive(true);
        } else if (status == User.Status.INACTIVE || status == User.Status.SUSPENDED) {
            user.setIsActive(false);
        }
        
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    public User updateUserProfile(Long userId, Object profileRequest) {
        User user = getUserById(userId);
        
        // Use reflection to get fields from the request object
        try {
            Class<?> requestClass = profileRequest.getClass();
            
            // Update firstName
            try {
                String firstName = (String) requestClass.getMethod("getFirstName").invoke(profileRequest);
                if (firstName != null) user.setFirstName(firstName);
            } catch (Exception ignored) {}
            
            // Update lastName
            try {
                String lastName = (String) requestClass.getMethod("getLastName").invoke(profileRequest);
                if (lastName != null) user.setLastName(lastName);
            } catch (Exception ignored) {}
            
            // Update phoneNumber
            try {
                String phoneNumber = (String) requestClass.getMethod("getPhoneNumber").invoke(profileRequest);
                if (phoneNumber != null) user.setPhoneNumber(phoneNumber);
            } catch (Exception ignored) {}
            
            // Update studentId
            try {
                String studentId = (String) requestClass.getMethod("getStudentId").invoke(profileRequest);
                if (studentId != null) user.setStudentId(studentId);
            } catch (Exception ignored) {}
            
            // Update department
            try {
                String department = (String) requestClass.getMethod("getDepartment").invoke(profileRequest);
                if (department != null) user.setDepartment(department);
            } catch (Exception ignored) {}
            
            // Update full name
            user.setFullName(user.getFirstName() + " " + user.getLastName());
            user.setUpdatedAt(LocalDateTime.now());
            
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Failed to update user profile: " + e.getMessage());
        }
    }

    public void updateLastLogin(String username) {
        User user = getUserByUsername(username);
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);
    }

    public boolean changePassword(Long userId, String oldPassword, String newPassword) {
        User user = getUserById(userId);
        
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return false;
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        return true;
    }

    public void verifyEmail(Long userId) {
        User user = getUserById(userId);
        user.setEmailVerified(true);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public List<User> searchUsers(String searchTerm) {
        return userRepository.findByNameContaining(searchTerm);
    }

    public long getUserCountByRole(User.Role role) {
        return userRepository.countByRole(role);
    }

    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }
}