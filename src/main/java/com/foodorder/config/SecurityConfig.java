package com.foodorder.config;

import com.foodorder.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import com.foodorder.config.JwtAuthenticationFilter;
import com.foodorder.config.JwtAuthenticationEntryPoint;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Autowired
    private UserService userService;

    @Bean
    public AuthenticationProvider authenticationProvider(PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userService);
        authProvider.setPasswordEncoder(passwordEncoder);
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, AuthenticationProvider authenticationProvider) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                // Public endpoints with proper static resource access
                .requestMatchers(
                    "/api/auth/**",
                    "/api/public/**",
                    "/h2-console/**",
                    "/",
                    "/index.html",
                    "/static/**",
                    "/css/**",
                    "/js/**",
                    "/images/**",
                    "/favicon.ico",
                    "/error",
                    "/styles.css",
                    "/script.js"
                ).permitAll()

                // Admin only endpoints
                .requestMatchers(
                    "/api/admin/**",
                    "/api/categories/create",
                    "/api/categories/update/**",
                    "/api/categories/delete/**",
                    "/api/menu/create",
                    "/api/menu/update/**",
                    "/api/menu/delete/**",
                    "/api/orders/admin/**",
                    "/api/users/admin/**"
                ).hasRole("ADMIN")

                // Staff endpoints (Admin + Staff)
                .requestMatchers(
                    "/api/orders/staff/**",
                    "/api/menu/staff/**"
                ).hasAnyRole("ADMIN", "STAFF")

                // Authenticated user endpoints
                .requestMatchers(
                    "/api/users/profile",
                    "/api/users/update-profile",
                    "/api/users/change-password",
                    "/api/cart/**",
                    "/api/orders/my/**",
                    "/api/orders/create",
                    "/api/payments/**"
                ).authenticated()

                // Public read-only endpoints
                .requestMatchers(
                    "/api/menu/**",
                    "/api/categories/**"
                ).permitAll()

                // All other requests require authentication
                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)

            // H2 Console configuration (for development)
            .headers(headers -> headers
                .frameOptions().sameOrigin()
                .contentTypeOptions().disable()
            );

        return http.build();
    }

    @Bean
    public JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint() {
        return new JwtAuthenticationEntryPoint();
    }
}