package com.placement.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "predictions")
public class Prediction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    private Integer innings;

    @Column(name = "over_number")
    private Integer overNumber;

    private String bucket;

    private Integer predictedRuns;
    private Integer predictedWickets;

    private Integer points = 0;
    private Boolean settled = false;
    private LocalDateTime createdAt = LocalDateTime.now();

    public Prediction() {}

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Match getMatch() { return match; }
    public Integer getInnings() { return innings; }
    public Integer getOverNumber() { return overNumber; }
    public String getBucket() { return bucket; }
    public Integer getPredictedRuns() { return predictedRuns; }
    public Integer getPredictedWickets() { return predictedWickets; }
    public Integer getPoints() { return points; }
    public Boolean getSettled() { return settled; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setUser(User user) { this.user = user; }
    public void setMatch(Match match) { this.match = match; }
    public void setInnings(Integer innings) { this.innings = innings; }
    public void setOverNumber(Integer overNumber) { this.overNumber = overNumber; }
    public void setBucket(String bucket) { this.bucket = bucket; }
    public void setPredictedRuns(Integer runs) { this.predictedRuns = runs; }
    public void setPredictedWickets(Integer wickets) { this.predictedWickets = wickets; }
    public void setPoints(Integer points) { this.points = points; }
    public void setSettled(Boolean settled) { this.settled = settled; }
}