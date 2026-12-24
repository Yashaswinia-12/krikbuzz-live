package com.placement.backend.repository;

import com.placement.backend.entity.Ball;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BallRepository extends JpaRepository<Ball, Long> {

    List<Ball> findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
            Long matchId, Long seq
    );

    List<Ball> findByMatchIdOrderBySeqAsc(Long matchId);

    List<Ball> findByMatchIdAndInningsOrderBySeqAsc(
            Long matchId, Integer innings
    );

    void deleteByMatch_Id(Long matchId);
}