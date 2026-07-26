package com.moviemitra.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.Arrays;
import java.util.Collections;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtFilter jwtFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public authentication endpoints
                .requestMatchers("/api/auth/signup", "/api/auth/login").permitAll()
                
                // Public Movie / Theater / City endpoints
                .requestMatchers(HttpMethod.GET, "/api/movies").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/movies/{id}").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/movies/{movieId}/shows").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/movies/shows/{showId}/seats").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/movies/theater/{theaterId}/movies").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/movies/city/{cityName}/theaters").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/movies/city/{cityName}/movies").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/movies/admin/cities").permitAll()
                .requestMatchers("/api/movies/seed").permitAll()
                
                // Static file uploads and welcome
                .requestMatchers("/uploads/**", "/").permitAll()
                
                // Admin only endpoints
                .requestMatchers("/api/auth/refresh-token").authenticated()
                .requestMatchers("/api/movies/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/booking/all").hasRole("ADMIN")
                .requestMatchers("/api/auth/users/**").hasRole("ADMIN")
                
                // Authenticated user endpoints
                .requestMatchers("/api/booking/book").authenticated()
                .requestMatchers("/api/booking/my-bookings").authenticated()
                .requestMatchers("/api/booking/exchange").authenticated()
                
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(Collections.singletonList("*"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Cache-Control", "Accept", "X-Requested-With"));
        config.setExposedHeaders(Collections.singletonList("Authorization"));
        config.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
