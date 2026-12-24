package com.placement.backend.service;

import com.placement.backend.entity.Match;
import com.placement.backend.repository.MatchRepository;
import com.placement.backend.repository.BallRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class MatchService {

    private final MatchRepository repository;
    private final BallRepository ballRepository;

    public MatchService(
            MatchRepository repository,
            BallRepository ballRepository) {
        this.repository = repository;
        this.ballRepository = ballRepository;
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

    @Transactional
    public void deleteMatch(Long id) {
        Match match = getMatch(id);

        ballRepository.deleteByMatch_Id(id);
        repository.delete(match);
    }
}