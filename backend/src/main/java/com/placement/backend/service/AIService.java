
package com.placement.backend.service;

import com.placement.backend.ai.GeminiService;
import com.placement.backend.entity.Ball;
import com.placement.backend.entity.Match;
import com.placement.backend.repository.BallRepository;
import com.placement.backend.repository.MatchRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AIService {

    private final GeminiService geminiService;
    private final MatchRepository matchRepository;
    private final BallRepository ballRepository;

    public AIService(
            GeminiService geminiService,
            MatchRepository matchRepository,
            BallRepository ballRepository) {
        this.geminiService = geminiService;
        this.matchRepository = matchRepository;
        this.ballRepository = ballRepository;
    }

    public String askMatchQuestion(Long matchId, String question) {

        if (question == null || question.isBlank()
                || question.length() > 1000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please provide a valid question."
            );
        }

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Match not found"
                ));

        List<Ball> balls =
                ballRepository.findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
                        matchId, 0L
                );

        StringBuilder matchData = new StringBuilder();

        matchData.append("Match: ")
                .append(match.getTeamA())
                .append(" vs ")
                .append(match.getTeamB())
                .append("\nStatus: ")
                .append(match.getStatus())
                .append("\nCurrent innings: ")
                .append(match.getInnings())
                .append("\nCurrent score: ")
                .append(match.getRuns())
                .append("/")
                .append(match.getWickets())
                .append("\nRecorded deliveries: ")
                .append(balls.size())
                .append("\n\nRecent recorded events:\n");

        int start = Math.max(0, balls.size() - 20);

        for (int i = start; i < balls.size(); i++) {
            Ball ball = balls.get(i);

            matchData.append("Sequence ")
                    .append(ball.getSeq())
                    .append(", innings ")
                    .append(ball.getInnings())
                    .append(", runs ")
                    .append(ball.getRuns())
                    .append(", wickets ")
                    .append(ball.getWickets())
                    .append(", event ")
                    .append(ball.getEventType())
                    .append(", commentary ")
                    .append(ball.getCommentary())
                    .append("\n");
        }

        String prompt =
                "You are an expert cricket match assistant.\n"
                        + "Answer the user's question using ONLY the "
                        + "provided stored match information.\n"
                        + "Do not invent scores, events, statistics or players.\n"
                        + "If the information is insufficient, clearly say so.\n\n"
                        + "STORED MATCH DATA:\n"
                        + matchData
                        + "\nUSER QUESTION:\n"
                        + question;

        return geminiService.ask(prompt);
    }
}
