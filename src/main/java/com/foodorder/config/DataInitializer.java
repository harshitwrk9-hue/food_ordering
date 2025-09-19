package com.foodorder.config;

import com.foodorder.entity.User;
import com.foodorder.entity.Category;
import com.foodorder.entity.MenuItem;
import com.foodorder.repository.UserRepository;
import com.foodorder.repository.CategoryRepository;
import com.foodorder.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        initializeUsers();
        initializeCategories();
        initializeMenuItems();
    }

    private void initializeUsers() {
        if (userRepository.count() == 0) {
            // Create admin user
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@university.edu");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFirstName("System");
            admin.setLastName("Administrator");
            admin.setFullName("System Administrator");
            admin.setRole(User.Role.ADMIN);
            admin.setStatus(User.Status.ACTIVE);
            admin.setCreatedAt(LocalDateTime.now());
            userRepository.save(admin);

            // Create sample student users
            User student1 = new User();
            student1.setUsername("john.doe");
            student1.setEmail("john.doe@student.university.edu");
            student1.setPassword(passwordEncoder.encode("student123"));
            student1.setFirstName("John");
            student1.setLastName("Doe");
            student1.setFullName("John Doe");
            student1.setRole(User.Role.STUDENT);
            student1.setStatus(User.Status.ACTIVE);
            student1.setCreatedAt(LocalDateTime.now());
            userRepository.save(student1);

            User student2 = new User();
            student2.setUsername("jane.smith");
            student2.setEmail("jane.smith@student.university.edu");
            student2.setPassword(passwordEncoder.encode("student123"));
            student2.setFirstName("Jane");
            student2.setLastName("Smith");
            student2.setFullName("Jane Smith");
            student2.setRole(User.Role.STUDENT);
            student2.setStatus(User.Status.ACTIVE);
            student2.setCreatedAt(LocalDateTime.now());
            userRepository.save(student2);

            // Create sample faculty user
            User faculty = new User();
            faculty.setUsername("prof.wilson");
            faculty.setEmail("prof.wilson@faculty.university.edu");
            faculty.setPassword(passwordEncoder.encode("faculty123"));
            faculty.setFirstName("Professor");
            faculty.setLastName("Wilson");
            faculty.setFullName("Professor Wilson");
            faculty.setRole(User.Role.FACULTY);
            faculty.setStatus(User.Status.ACTIVE);
            faculty.setCreatedAt(LocalDateTime.now());
            userRepository.save(faculty);

            System.out.println("Sample users created successfully!");
        }
    }

    private void initializeCategories() {
        if (categoryRepository.count() == 0) {
            Category breakfast = new Category();
            breakfast.setName("Breakfast");
            breakfast.setDescription("Start your day with our delicious breakfast options");
            breakfast.setIsActive(true);
            breakfast.setCreatedAt(LocalDateTime.now());
            categoryRepository.save(breakfast);

            Category lunch = new Category();
            lunch.setName("Lunch");
            lunch.setDescription("Hearty and nutritious lunch meals");
            lunch.setIsActive(true);
            lunch.setCreatedAt(LocalDateTime.now());
            categoryRepository.save(lunch);

            Category dinner = new Category();
            dinner.setName("Dinner");
            dinner.setDescription("Satisfying dinner options for the evening");
            dinner.setIsActive(true);
            dinner.setCreatedAt(LocalDateTime.now());
            categoryRepository.save(dinner);

            Category beverages = new Category();
            beverages.setName("Beverages");
            beverages.setDescription("Refreshing drinks and beverages");
            beverages.setIsActive(true);
            beverages.setCreatedAt(LocalDateTime.now());
            categoryRepository.save(beverages);

            Category desserts = new Category();
            desserts.setName("Desserts");
            desserts.setDescription("Sweet treats and desserts");
            desserts.setIsActive(true);
            desserts.setCreatedAt(LocalDateTime.now());
            categoryRepository.save(desserts);

            System.out.println("Sample categories created successfully!");
        }
    }

    private void initializeMenuItems() {
        if (menuItemRepository.count() == 0) {
            Category breakfast = categoryRepository.findByName("Breakfast").orElse(null);
            Category lunch = categoryRepository.findByName("Lunch").orElse(null);
            Category dinner = categoryRepository.findByName("Dinner").orElse(null);
            Category beverages = categoryRepository.findByName("Beverages").orElse(null);
            Category desserts = categoryRepository.findByName("Desserts").orElse(null);

            // Breakfast items (prices in paise for consistency with frontend)
            if (breakfast != null) {
                createMenuItem("Masala Dosa", "Crispy South Indian crepe with spiced potato filling", new BigDecimal("299"), breakfast, 
                    "https://images.unsplash.com/photo-1630383249896-424e482df921?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
                createMenuItem("Pancakes", "Fluffy pancakes with maple syrup and butter", new BigDecimal("749"), breakfast,
                    "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, false);
                createMenuItem("Poha", "Traditional flattened rice with vegetables and spices", new BigDecimal("199"), breakfast,
                    "https://images.unsplash.com/photo-1606491956689-2ea866880c84?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
                createMenuItem("Upma", "Semolina breakfast dish with vegetables", new BigDecimal("179"), breakfast,
                    "https://images.unsplash.com/photo-1596797038530-2c107229654b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
            }

            // Lunch items
            if (lunch != null) {
                createMenuItem("Classic Burger", "Juicy beef patty with lettuce, tomato, and cheese", new BigDecimal("1099"), lunch,
                    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", false, false, false);
                createMenuItem("Caesar Salad", "Fresh romaine lettuce with caesar dressing and croutons", new BigDecimal("849"), lunch,
                    "https://images.unsplash.com/photo-1546793665-c74683f339c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
                createMenuItem("Chicken Sandwich", "Grilled chicken breast with avocado and bacon", new BigDecimal("999"), lunch,
                    "https://images.unsplash.com/photo-1553979459-d2229ba7433a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", false, false, false);
                createMenuItem("Paneer Tikka", "Grilled cottage cheese with Indian spices", new BigDecimal("899"), lunch,
                    "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, false);
            }

            // Dinner items
            if (dinner != null) {
                createMenuItem("Butter Chicken", "Tender chicken in rich tomato and cream sauce", new BigDecimal("1299"), dinner,
                    "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", false, false, false);
                createMenuItem("Biryani", "Aromatic basmati rice with spiced chicken and herbs", new BigDecimal("1199"), dinner,
                    "https://images.unsplash.com/photo-1563379091339-03246963d96c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", false, false, false);
                createMenuItem("Grilled Salmon", "Fresh salmon with herbs and lemon", new BigDecimal("1599"), dinner,
                    "https://images.unsplash.com/photo-1467003909585-2f8a72700288?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", false, true, false);
                createMenuItem("Dal Tadka", "Yellow lentils tempered with spices", new BigDecimal("699"), dinner,
                    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
            }

            // Beverages
            if (beverages != null) {
                createMenuItem("Masala Chai", "Traditional Indian spiced tea with milk", new BigDecimal("149"), beverages,
                    "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, false);
                createMenuItem("Coffee", "Freshly brewed coffee", new BigDecimal("349"), beverages,
                    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
                createMenuItem("Fresh Lime Soda", "Refreshing lime soda with mint", new BigDecimal("199"), beverages,
                    "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
                createMenuItem("Mango Lassi", "Traditional yogurt drink with mango", new BigDecimal("249"), beverages,
                    "https://images.unsplash.com/photo-1553787499-6d4f0d1e5b8d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, false);
            }

            // Desserts
            if (desserts != null) {
                createMenuItem("Gulab Jamun", "Sweet milk dumplings in sugar syrup", new BigDecimal("299"), desserts,
                    "https://images.unsplash.com/photo-1571115764595-644a1f56a55c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, false);
                createMenuItem("Kulfi", "Traditional Indian ice cream", new BigDecimal("199"), desserts,
                    "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, false);
                createMenuItem("Chocolate Cake", "Rich chocolate cake with frosting", new BigDecimal("599"), desserts,
                    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, false);
                createMenuItem("Fruit Salad", "Fresh seasonal fruit salad", new BigDecimal("399"), desserts,
                    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", true, false, true);
            }

            System.out.println("Sample menu items created successfully!");
        }
    }

    private void createMenuItem(String name, String description, BigDecimal price, Category category,
                               String imageUrl, boolean vegetarian, boolean glutenFree, boolean vegan) {
        MenuItem item = new MenuItem();
        item.setName(name);
        item.setDescription(description);
        item.setPrice(price);
        item.setCategory(category);
        item.setImageUrl(imageUrl);
        item.setAvailable(true);
        item.setIsVegetarian(vegetarian);
        item.setIsGlutenFree(glutenFree);
        item.setIsVegan(vegan);
        item.setCreatedAt(LocalDateTime.now());
        menuItemRepository.save(item);
    }
}