package com.placement.backend.service;

import com.placement.backend.entity.Match;
import com.placement.backend.entity.Prediction;
import com.placement.backend.entity.User;
import com.placement.backend.repository.MatchRepository;
import com.placement.backend.repository.PredictionRepository;
import com.placement.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class PredictionService {

    private final PredictionRepository predictionRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;

    public PredictionService(
            PredictionRepository predictionRepository,
            UserRepository userRepository,
            MatchRepository matchRepository) {

        this.predictionRepository = predictionRepository;
        this.userRepository = userRepository;
        this.matchRepository = matchRepository;
    }

    @Transactional
    public Map<String, Object> createPrediction(
            String email,
            Long matchId,
            Integer innings,
            Integer over,
            String bucket) {

        if (innings == null || innings < 1 ||
                over == null || over < 0 ||
                bucket == null ||
                !List.of("0-5", "6-10", "11+").contains(bucket)) {
            throw new IllegalArgumentException("Invalid prediction details");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found"));

        Prediction prediction = new Prediction();
        prediction.setUser(user);
        prediction.setMatch(match);
        prediction.setInnings(innings);
        prediction.setOverNumber(over);
        prediction.setBucket(bucket);

        Prediction saved = predictionRepository.save(prediction);

        return Map.of(
                "id", saved.getId(),
                "matchId", matchId,
                "innings", innings,
                "over", over,
                "bucket", bucket
        );
    }

    public List<Prediction> getMatchPredictions(Long matchId) {
        return predictionRepository.findByMatchId(matchId);
    }

    public List<Prediction> getUserPredictions(Long userId) {
        return predictionRepository.findByUserId(userId);
    }
}