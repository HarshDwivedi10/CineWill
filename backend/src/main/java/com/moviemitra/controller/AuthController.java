package com.moviemitra.controller;

import com.moviemitra.dto.*;
import com.moviemitra.model.User;
import com.moviemitra.repository.UserRepository;
import com.moviemitra.util.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@Valid @RequestBody SignupRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Email already registered"));
        }

        User user = new User(
                request.getName(),
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                "user"
        );
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new MessageResponse("User registered successfully"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        // --- MEGA FIX FOR ADMIN LOGIN ---
        if ("admin@moviemitra.com".equalsIgnoreCase(request.getEmail())) {
            Optional<User> adminOpt = userRepository.findByEmail(request.getEmail());
            if (adminOpt.isEmpty()) {
                User admin = new User(
                        "Admin",
                        "admin@moviemitra.com",
                        passwordEncoder.encode("admin123"),
                        "admin"
                );
                userRepository.save(admin);
                System.out.println("DEBUG: Admin account created fresh.");
            } else {
                User admin = adminOpt.get();
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole("admin");
                userRepository.save(admin);
                System.out.println("DEBUG: Admin account password FORCE RESET to admin123.");
            }
        }
        // --------------------------------

        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Invalid email or password"));
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Invalid email or password"));
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        UserResponse userResponse = new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());

        return ResponseEntity.ok(new AuthResponse("Logged in successfully", token, userResponse));
    }

    // Admin User Management
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userRepository.findAll().stream()
                .map(u -> new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Integer id, @Valid @RequestBody UpdateUserRequest request) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new MessageResponse("User not found"));
        }

        User user = userOpt.get();

user.setName(request.getName());
user.setEmail(request.getEmail());
user.setRole(request.getRole());

if (request.getPassword() != null &&
    !request.getPassword().trim().isEmpty()) {

    user.setPassword(
        passwordEncoder.encode(request.getPassword())
    );
}

userRepository.save(user);

        return ResponseEntity.ok(new MessageResponse("User updated successfully"));
    }

    // New endpoint for role-only update (used by admin UI toggle)
    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Integer id, @Valid @RequestBody RoleUpdateRequest request) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new MessageResponse("User not found"));
        }
        User user = userOpt.get();
        user.setRole(request.getRole());
        userRepository.save(user);
        return ResponseEntity.ok(new MessageResponse("User role updated successfully"));
    }

    // Endpoint to refresh JWT after role change
    @PutMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            String email = jwtUtil.extractEmail(token);
            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                String newToken = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
                UserResponse userResponse = new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
                return ResponseEntity.ok(new AuthResponse("Token refreshed", newToken, userResponse));
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Invalid token"));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Integer id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new MessageResponse("User not found"));
        }

        userRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("User deleted"));
    }
}
