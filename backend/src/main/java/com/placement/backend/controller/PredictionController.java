package com.placement.backend.controller;

import com.placement.backend.service.PredictionService;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;

import java.util.Map;

@RestController
@RequestMapping("/api/matches/{matchId}/predictions")
public class PredictionController {

    private final PredictionService service;

    public PredictionController(PredictionService service) {
        this.service = service;
    }

    public record PredictionRequest(
            Integer innings,
            Integer over,
            String bucket
    ) {}

    @PostMapping
    public Map<String, Object> createPrediction(
            @PathVariable Long matchId,
            @RequestBody PredictionRequest request,
            Authentication authentication) {

        return service.createPrediction(
                authentication.getName(),
                matchId,
                request.innings(),
                request.over(),
                request.bucket()
        );
    }
}