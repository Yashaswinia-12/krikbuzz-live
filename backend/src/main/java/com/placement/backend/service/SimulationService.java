
package com.placement.backend.service;

import com.placement.backend.entity.Ball;
import com.placement.backend.entity.Match;
import com.placement.backend.repository.MatchRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class SimulationService {

    private final MatchRepository matchRepository;
    private final ScoreService scoreService;

    public SimulationService(
            MatchRepository matchRepository,
            ScoreService scoreService) {
        this.matchRepository = matchRepository;
        this.scoreService = scoreService;
    }

    public Map<String, Object> simulate(Long matchId) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Match not found"));

        if (!"LIVE".equalsIgnoreCase(match.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Match is not live");
        }

        int startingInnings = match.getInnings();
        int oversLimit = match.getOversPerInnings() == null
                ? 20 : match.getOversPerInnings();

        List<Ball> generatedBalls = new ArrayList<>();

        int legalDeliveries = 0;

        while (legalDeliveries < 6) {

            Match current = matchRepository.findById(matchId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Match not found"));

            if (!"LIVE".equalsIgnoreCase(current.getStatus())
                    || current.getInnings() != startingInnings) {
                break;
            }

            if (current.getLegalBalls() == null
                    || current.getWickets() == null) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Invalid match statistics");
            }

            if (current.getLegalBalls() >= oversLimit * 6
                    || current.getWickets() >= 10) {
                break;
            }

            Ball ball = new Ball();

            int outcome = ThreadLocalRandom.current().nextInt(100);

            int runs;
            String type;

            if (outcome < 35) {
                runs = 0;
                type = "DOT";
            } else if (outcome < 60) {
                runs = 1;
                type = "RUN";
            } else if (outcome < 75) {
                runs = 2;
                type = "RUN";
            } else if (outcome < 85) {
                runs = 4;
                type = "FOUR";
            } else if (outcome < 92) {
                runs = 6;
                type = "SIX";
            } else if (outcome < 96) {
                runs = 0;
                type = "WICKET";
            } else {
                runs = 1;
                type = "WIDE";
            }

            ball.setRuns(runs);
            ball.setBatsmanRuns("WIDE".equals(type) ? 0 : runs);
            ball.setExtras("WIDE".equals(type) ? 1 : 0);
            ball.setWickets("WICKET".equals(type) ? 1 : 0);
            ball.setEventType(type);
            ball.setCommentary("Simulated event: " + type);

            try {
                Ball savedBall = scoreService.addBall(matchId, ball);
                generatedBalls.add(savedBall);
            } catch (IllegalStateException ex) {
                break;
            }

            if (!"WIDE".equals(type)) {
                legalDeliveries++;
            }
        }

        Match updated = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Match not found"));

        return Map.of(
                "message", "Simulation completed",
                "matchId", matchId,
                "innings", updated.getInnings(),
                "runs", updated.getRuns(),
                "wickets", updated.getWickets(),
                "legalBalls", updated.getLegalBalls(),
                "lastSeq", updated.getLastSeq(),
                "balls", generatedBalls
        );
    }
}
