
package com.placement.backend.controller;

import com.placement.backend.entity.Match;
import com.placement.backend.entity.Ball;
import com.placement.backend.service.MatchService;
import com.placement.backend.service.ScoreService;
import com.placement.backend.repository.MatchRepository;
import com.placement.backend.repository.BallRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matchService;
    private final ScoreService scoreService;
    private final MatchRepository matchRepository;
    private final BallRepository ballRepository;

    public MatchController(
            MatchService matchService,
            ScoreService scoreService,
            MatchRepository matchRepository,
            BallRepository ballRepository) {

        this.matchService = matchService;
        this.scoreService = scoreService;
        this.matchRepository = matchRepository;
        this.ballRepository = ballRepository;
    }

    @GetMapping
    public Object getAllMatches() {
        return matchService.getAllMatches();
    }

    @GetMapping("/live")
    public Object getLiveMatches() {
        return matchService.getLiveMatches();
    }

    @GetMapping("/{id}")
    public Object getMatch(@PathVariable Long id) {
        return matchService.getMatch(id);
    }

    @PostMapping
    public Object createMatch(@RequestBody Match match) {
        return matchService.createMatch(match);
    }

    @PutMapping("/{id}")
    public Object updateMatch(
            @PathVariable Long id,
            @RequestBody Match match) {
        return matchService.updateMatch(id, match);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> deleteMatch(@PathVariable Long id) {
        matchService.deleteMatch(id);
        return Map.of("message", "Match deleted successfully");
    }

    @GetMapping("/{id}/scorecard")
    public Object getScorecard(@PathVariable Long id) {
        return scoreService.getScorecard(id);
    }

    @GetMapping("/{id}/events")
    public Object getEvents(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") Long after) {
        return scoreService.getEventsAfter(id, after);
    }

    @PostMapping("/{id}/balls")
    public Object addBall(
            @PathVariable Long id,
            @RequestBody Ball ball) {
        return scoreService.addBall(id, ball);
    }

    @GetMapping("/{id}/balls")
    public Map<String, Object> getBalls(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") Long since) {

        if (!matchRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Match not found"
            );
        }

        return Map.of(
                "balls",
                ballRepository.findByMatchIdAndSeqGreaterThanOrderBySeqAsc(id, since)
        );
    }

}
