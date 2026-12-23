package com.placement.backend.controller;

import com.placement.backend.service.AIService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.Map;

@RestController
@RequestMapping("/api/matches/{matchId}/ask")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    public record AskRequest(String question) {}

    @PostMapping
    public ResponseEntity<Map<String, String>> askQuestion(
            @PathVariable Long matchId,
            @RequestBody AskRequest request) {

        String answer = aiService.askMatchQuestion(
                matchId,
                request.question()
        );

        return ResponseEntity.ok(
                Map.of("answer", answer)
        );
    }
}