
package com.placement.backend.service;

import com.placement.backend.entity.Match;
import com.placement.backend.repository.MatchRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MatchService {

    private final MatchRepository repository;

    public MatchService(MatchRepository repository) {
        this.repository = repository;
    }

    public Match createMatch(Match match) {
        return repository.save(match);
    }

    public List<Match> getAllMatches() {
        return repository.findAll();
    }

    public Match getMatch(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Match not found"));
    }

    public List<Match> getLiveMatches() {
        return repository.findByStatus("LIVE");
    }

    public Match updateMatch(Long id, Match updated) {
        Match match = getMatch(id);

        match.setTitle(updated.getTitle());
        match.setTeamA(updated.getTeamA());
        match.setTeamB(updated.getTeamB());
        match.setStatus(updated.getStatus());

        return repository.save(match);
    }

    public void deleteMatch(Long id) {
        repository.delete(getMatch(id));
    }
}
