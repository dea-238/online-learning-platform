package com.learning.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @PostMapping("/login")
    public String login(@RequestBody LoginRequest request) {
        if ("student@learn.com".equals(request.getEmail()) && "password".equals(request.getPassword())) {
            return "Login successful";
        }
        return "Invalid credentials";
    }

    @PostMapping("/register")
    public String register(@RequestBody RegisterRequest request) {
        return "Registration successful! Please login with student@learn.com / password";
    }

    static class LoginRequest {
        private String email;
        private String password;
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    static class RegisterRequest {
        private String name;
        private String email;
        private String password;
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}