
package com.placement.backend.controller;

import com.placement.backend.service.ScoreService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/matches")
public class ScoreController {

    private final ScoreService scoreService;

    public ScoreController(ScoreService scoreService) {
        this.scoreService = scoreService;
    }

    @GetMapping("/{matchId}/score")
    public ResponseEntity<Map<String, Object>> getLiveScore(
            @PathVariable Long matchId) {

        return ResponseEntity.ok(
                scoreService.getLiveScore(matchId)
        );
    }
}
