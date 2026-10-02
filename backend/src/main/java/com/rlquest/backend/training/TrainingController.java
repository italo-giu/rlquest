package com.rlquest.backend.training;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/training")
public class TrainingController {

    @GetMapping("/hello")
    public String hello() {
        return "RL Forge backend is running";
    }
}
