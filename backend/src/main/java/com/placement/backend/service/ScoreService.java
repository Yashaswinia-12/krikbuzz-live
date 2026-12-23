
package com.placement.backend.service;

import com.placement.backend.entity.Ball;
import com.placement.backend.entity.Match;
import com.placement.backend.repository.BallRepository;
import com.placement.backend.repository.MatchRepository;
import com.placement.backend.websocket.MatchWebSocketHandler;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class ScoreService {

    private final BallRepository ballRepository;
    private final MatchRepository matchRepository;
    private final MatchWebSocketHandler webSocketHandler;

    public ScoreService(
            BallRepository ballRepository,
            MatchRepository matchRepository,
            MatchWebSocketHandler webSocketHandler) {

        this.ballRepository = ballRepository;
        this.matchRepository = matchRepository;
        this.webSocketHandler = webSocketHandler;
    }

    private static class ScoreTotals {
        int runs = 0;
        int wickets = 0;
        int legalBalls = 0;
    }

    private boolean isLegalDelivery(Ball ball) {
        String event = ball.getEventType() == null
                ? ""
                : ball.getEventType().toUpperCase();

        return !event.equals("WIDE")
                && !event.equals("NO_BALL");
    }

    private int getBallWickets(Ball ball) {
        if (ball.getWickets() != null) {
            return ball.getWickets();
        }

        return "WICKET".equalsIgnoreCase(ball.getEventType())
                ? 1 : 0;
    }

    private int getOversLimit(Match match) {
        return match.getOversPerInnings() == null
                ? 20 : match.getOversPerInnings();
    }

    private ScoreTotals calculateTotals(
            List<Ball> balls, Integer innings) {

        ScoreTotals totals = new ScoreTotals();

        for (Ball ball : balls) {

            if (!Objects.equals(ball.getInnings(), innings)) {
                continue;
            }

            totals.runs += ball.getRuns() == null
                    ? 0 : ball.getRuns();

            totals.wickets += getBallWickets(ball);

            if (isLegalDelivery(ball)) {
                totals.legalBalls++;
            }
        }

        totals.wickets = Math.min(totals.wickets, 10);

        return totals;
    }

    private boolean isInningsOver(
            ScoreTotals totals, Match match) {

        return totals.wickets >= 10
                || totals.legalBalls >= getOversLimit(match) * 6;
    }

    private void completeMatch(
            Match match, ScoreTotals totals) {

        int firstRuns = match.getFirstInningsRuns() == null
                ? 0 : match.getFirstInningsRuns();

        int secondRuns = totals.runs;

        match.setStatus("COMPLETED");

        if (secondRuns > firstRuns) {

            int wicketsRemaining = 10 - totals.wickets;

            match.setResult(
                    match.getTeamB() + " won by "
                            + wicketsRemaining + " wickets"
            );

        } else if (secondRuns == firstRuns) {

            match.setResult("Match tied");

        } else {

            int runDifference = firstRuns - secondRuns;

            match.setResult(
                    match.getTeamA() + " won by "
                            + runDifference + " runs"
            );
        }
    }

    @Transactional
    public Ball addBall(Long matchId, Ball ball) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found"));

        if (!"LIVE".equalsIgnoreCase(match.getStatus())) {
            throw new IllegalStateException("Match is not live");
        }

        List<Ball> previousBalls =
                ballRepository.findByMatchIdOrderBySeqAsc(matchId);

        ScoreTotals totals =
                calculateTotals(previousBalls, match.getInnings());

        if (isInningsOver(totals, match)) {
            throw new IllegalStateException(
                    "Innings already completed");
        }

        if (ball.getRuns() != null && ball.getRuns() < 0) {
            throw new IllegalArgumentException(
                    "Runs cannot be negative");
        }

        int incomingWickets = getBallWickets(ball);

        if (incomingWickets < 0
                || totals.wickets + incomingWickets > 10) {
            throw new IllegalArgumentException(
                    "Invalid wicket count");
        }

        if (ball.getRuns() == null) {
            ball.setRuns(0);
        }

        if (ball.getWickets() == null && incomingWickets > 0) {
            ball.setWickets(incomingWickets);
        }

        long seq = (match.getLastSeq() == null
                ? 0L : match.getLastSeq()) + 1L;

        ball.setMatch(match);
        ball.setSeq(seq);
        ball.setInnings(match.getInnings());

        Ball savedBall = ballRepository.save(ball);

        // Update current innings totals.
        totals.runs += savedBall.getRuns() == null
                ? 0 : savedBall.getRuns();

        totals.wickets += getBallWickets(savedBall);

        if (isLegalDelivery(savedBall)) {
            totals.legalBalls++;
        }

        match.setRuns(totals.runs);
        match.setWickets(totals.wickets);
        match.setLegalBalls(totals.legalBalls);
        match.setLastSeq(seq);

        // First innings completion.
        if (match.getInnings() == 1
                && isInningsOver(totals, match)) {

            match.setFirstInningsRuns(totals.runs);
            match.setFirstInningsWickets(totals.wickets);
            match.setFirstInningsLegalBalls(totals.legalBalls);

            // Start second innings.
            match.setInnings(2);
            match.setRuns(0);
            match.setWickets(0);
            match.setLegalBalls(0);
        }

        // Second innings completion.
        else if (match.getInnings() == 2) {

            int target = (match.getFirstInningsRuns() == null
                    ? 0 : match.getFirstInningsRuns()) + 1;

            // Chase successful.
            if (totals.runs >= target) {

                completeMatch(match, totals);

            }

            // All wickets lost or overs completed.
            else if (isInningsOver(totals, match)) {

                completeMatch(match, totals);
            }
        }

        matchRepository.save(match);

        // Broadcast the saved delivery.
        webSocketHandler.broadcast(matchId, savedBall);

        return savedBall;
    }

    public List<Ball> getScorecard(Long matchId) {

        return ballRepository.findByMatchIdOrderBySeqAsc(matchId);
    }

    public List<Ball> getEventsAfter(
            Long matchId, Long sequence) {

        return ballRepository
                .findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
                        matchId, sequence);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getLiveScore(Long matchId) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found"));

        List<Ball> balls =
                ballRepository.findByMatchIdOrderBySeqAsc(matchId);

        ScoreTotals totals =
                calculateTotals(balls, match.getInnings());

        int runs = totals.runs;
        int wickets = totals.wickets;
        int legalBalls = totals.legalBalls;

        String overs =
                (legalBalls / 6) + "." + (legalBalls % 6);

        double runRate = legalBalls == 0
                ? 0.0
                : (runs * 6.0) / legalBalls;

        runRate = Math.round(runRate * 100.0) / 100.0;

        int firstRuns = match.getFirstInningsRuns() == null
                ? 0 : match.getFirstInningsRuns();

        int target = firstRuns + 1;

        Map<String, Object> score = new HashMap<>();

        score.put("matchId", match.getId());
        score.put("title", match.getTitle());
        score.put("teamA", match.getTeamA());
        score.put("teamB", match.getTeamB());
        score.put("status", match.getStatus());

        score.put("innings", match.getInnings());
        score.put("runs", runs);
        score.put("wickets", wickets);
        score.put("legalBalls", legalBalls);
        score.put("overs", overs);
        score.put("runRate", runRate);

        score.put("lastSeq", match.getLastSeq());

        score.put("firstInningsRuns", firstRuns);
        score.put("firstInningsWickets",
                match.getFirstInningsWickets());

        score.put("target",
                match.getInnings() == 2 ? target : null);

        score.put("runsRequired",
                match.getInnings() == 2
                        && "LIVE".equalsIgnoreCase(match.getStatus())
                        ? Math.max(0, target - runs)
                        : null);

        score.put("result", match.getResult());

        return score;
    }
}
