package com.foodorder;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableJpaRepositories
@EnableTransactionManagement
@EnableCaching
@EnableAsync
public class FoodOrderApplication {

    public static void main(String[] args) {
        SpringApplication.run(FoodOrderApplication.class, args);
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
}