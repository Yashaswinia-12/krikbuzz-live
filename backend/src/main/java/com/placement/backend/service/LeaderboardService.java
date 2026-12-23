
package com.placement.backend.service;

import com.placement.backend.dto.LeaderboardEntry;
import com.placement.backend.entity.Prediction;
import com.placement.backend.entity.User;
import com.placement.backend.repository.PredictionRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class LeaderboardService {

    private final PredictionRepository repository;

    public LeaderboardService(PredictionRepository repository) {
        this.repository = repository;
    }

    public List<LeaderboardEntry> getLeaderboard(Long matchId) {

        List<Prediction> predictions = repository.findByMatchId(matchId);

        Map<Long, FanStats> fanMap = new LinkedHashMap<>();

        for (Prediction prediction : predictions) {

            User user = prediction.getUser();

            if (user == null || user.getId() == null) {
                continue;
            }

            Long userId = user.getId();

            FanStats stats = fanMap.get(userId);

            if (stats == null) {
                stats = new FanStats(userId, user.getName());
                fanMap.put(userId, stats);
            }

            stats.predictions++;

            int points = prediction.getPoints() == null
                    ? 0 : prediction.getPoints();

            stats.points += points;

            if (Boolean.TRUE.equals(prediction.getSettled())) {
                stats.settledPredictions++;

                if (points > 0) {
                    stats.correctPredictions++;
                }
            }
        }

        List<FanStats> sortedFans = new ArrayList<>(fanMap.values());

        sortedFans.sort(
                Comparator.comparingInt((FanStats fan) -> fan.points)
                        .reversed()
                        .thenComparing(fan -> fan.name)
        );

        List<LeaderboardEntry> result = new ArrayList<>();

        int rank = 1;

        for (FanStats fan : sortedFans) {

            int accuracy = fan.settledPredictions == 0
                    ? 0
                    : (fan.correctPredictions * 100)
                    / fan.settledPredictions;

            result.add(new LeaderboardEntry(
                    rank++,
                    fan.userId,
                    fan.name,
                    fan.points,
                    fan.predictions,
                    fan.settledPredictions,
                    accuracy
            ));
        }

        return result;
    }

    private static class FanStats {

        private Long userId;
        private String name;
        private int points;
        private int predictions;
        private int settledPredictions;
        private int correctPredictions;

        private FanStats(Long userId, String name) {
            this.userId = userId;
            this.name = name;
        }
    }
}
