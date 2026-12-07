
package com.example.devverify.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "Welcome to Developer Verification Platform!";
    }

    @GetMapping("/api/status")
    public String status() {
        return "Developer Verification Platform API is running!";
    }
}
