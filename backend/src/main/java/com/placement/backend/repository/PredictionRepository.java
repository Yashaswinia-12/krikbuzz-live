
package com.placement.backend.repository;

import com.placement.backend.entity.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PredictionRepository extends JpaRepository<Prediction, Long> {

    List<Prediction> findByMatchId(Long matchId);

    List<Prediction> findByUserId(Long userId);

    List<Prediction> findAllByOrderByPointsDesc();
}
