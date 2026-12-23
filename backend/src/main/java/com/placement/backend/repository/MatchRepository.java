
package com.placement.backend.repository;

import com.placement.backend.entity.Match;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatchRepository extends JpaRepository<Match, Long> {

    List<Match> findByStatus(String status);

    Optional<Match> findByTitle(String title);

    Optional<Match> findByMatchKey(String matchKey);
}
