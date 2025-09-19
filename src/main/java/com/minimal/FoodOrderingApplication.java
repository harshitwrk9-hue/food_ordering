package com.university;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
@ComponentScan(basePackages = {"com.university", "com.foodorder"})
public class FoodOrderingApplication {

    public static void main(String[] args) {
        SpringApplication.run(FoodOrderingApplication.class, args);
        System.out.println("\n" +
                "=================================================\n" +
                "    Food Ordering System Started Successfully    \n" +
                "=================================================\n" +
                "    Application: University Food Ordering System \n" +
                "    Port: 8080                                   \n" +
                "    H2 Console: http://localhost:8080/h2-console \n" +
                "    API Base: http://localhost:8080/api          \n" +
                "    Frontend: http://localhost:8080              \n" +
                "=================================================\n");
    }

    @Configuration
    public static class StaticResourceConfiguration implements WebMvcConfigurer {
        @Override
        public void addResourceHandlers(ResourceHandlerRegistry registry) {
            // Serve static files from root directory
            registry.addResourceHandler("/**")
                    .addResourceLocations("file:./", "classpath:/static/")
                    .setCachePeriod(0); // Disable caching for development
        }
    }
}