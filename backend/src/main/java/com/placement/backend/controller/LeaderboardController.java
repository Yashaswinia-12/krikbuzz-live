
package com.placement.backend.controller;

import com.placement.backend.dto.LeaderboardEntry;
import com.placement.backend.service.LeaderboardService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches/{matchId}/leaderboard")
public class LeaderboardController {

    private final LeaderboardService service;

    public LeaderboardController(LeaderboardService service) {
        this.service = service;
    }

    @GetMapping
    public List<LeaderboardEntry> getLeaderboard(
            @PathVariable Long matchId) {

        return service.getLeaderboard(matchId);
    }
}
