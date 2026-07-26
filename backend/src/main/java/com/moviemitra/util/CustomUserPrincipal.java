package com.moviemitra.util;

import java.security.Principal;

public class CustomUserPrincipal implements Principal {
    private final Integer id;
    private final String email;
    private final String role;

    public CustomUserPrincipal(Integer id, String email, String role) {
        this.id = id;
        this.email = email;
        this.role = role;
    }

    public Integer getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    @Override
    public String getName() {
        return email;
    }
}
