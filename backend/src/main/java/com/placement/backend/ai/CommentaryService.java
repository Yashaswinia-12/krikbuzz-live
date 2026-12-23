
package com.placement.backend.ai;

import com.placement.backend.entity.Commentary;
import com.placement.backend.entity.Match;
import com.placement.backend.repository.CommentaryRepository;
import com.placement.backend.repository.MatchRepository;
import org.springframework.stereotype.Service;

@Service
public class CommentaryService {

    private final GeminiService geminiService;
    private final CommentaryRepository commentaryRepository;
    private final MatchRepository matchRepository;

    public CommentaryService(
            GeminiService geminiService,
            CommentaryRepository commentaryRepository,
            MatchRepository matchRepository) {
        this.geminiService = geminiService;
        this.commentaryRepository = commentaryRepository;
        this.matchRepository = matchRepository;
    }

    public Commentary generateCommentary(Long matchId, String event) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found"));

        String prompt =
                "Generate short cricket commentary for "
                        + match.getTeamA() + " vs " + match.getTeamB()
                        + ". Current score: " + match.getRuns()
                        + "/" + match.getWickets()
                        + ". Event: " + event;

        Commentary commentary = new Commentary();
        commentary.setMatch(match);
        commentary.setText(geminiService.ask(prompt));
        commentary.setType("AI");

        return commentaryRepository.save(commentary);
    }

    public Object getCommentary(Long matchId) {
        return commentaryRepository
                .findByMatchIdOrderByCreatedAtDesc(matchId);
    }
}
