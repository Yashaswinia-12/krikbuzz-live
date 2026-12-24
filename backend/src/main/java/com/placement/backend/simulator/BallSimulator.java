
package com.placement.backend.simulator;

import com.placement.backend.entity.Ball;
import com.placement.backend.entity.Match;
import com.placement.backend.repository.MatchRepository;
import com.placement.backend.service.ScoreService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.Random;

@Component
public class BallSimulator {

    private static final Logger logger =
            LoggerFactory.getLogger(BallSimulator.class);

    private final MatchRepository matchRepository;
    private final ScoreService scoreService;
    private final Random random = new Random();

    public BallSimulator(
            MatchRepository matchRepository,
            ScoreService scoreService) {
        this.matchRepository = matchRepository;
        this.scoreService = scoreService;
    }

  //  @Scheduled(fixedDelay = 3000)
    public void simulateMatches() {

        Match match = matchRepository.findByMatchKey("demo")
                .orElseGet(this::createDemoMatch);

        if (!"LIVE".equalsIgnoreCase(match.getStatus())) {
            return;
        }

        try {
            Ball ball = new Ball();

            int outcome = random.nextInt(100);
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

            scoreService.addBall(match.getId(), ball);

            logger.info("Simulated {} for demo match {}", type, match.getId());

        } catch (Exception e) {
            logger.error("Simulation failed for demo match {}", match.getId(), e);
        }
    }

    private Match createDemoMatch() {

        Match match = new Match(
                "KrikBuzz Live Demo",
                "India",
                "Australia"
        );

        match.setMatchKey("demo");
        match.setStatus("LIVE");
        match.setOversPerInnings(20);

        Match savedMatch = matchRepository.save(match);

        logger.info("Created demo match with ID {}", savedMatch.getId());

        return savedMatch;
    }
}
