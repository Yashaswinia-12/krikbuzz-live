
package com.placement.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "matches")
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Stable identifier such as "demo"
    @Column(name = "match_key", unique = true)
    private String matchKey;

    private String title;
    private String teamA;
    private String teamB;
    private String status = "LIVE";

    private Integer innings = 1;
    private Integer runs = 0;
    private Integer wickets = 0;
    private Integer legalBalls = 0;

    private Long lastSeq = 0L;

    // First innings summary
    private Integer firstInningsRuns = 0;
    private Integer firstInningsWickets = 0;
    private Integer firstInningsLegalBalls = 0;

    // Match configuration
    private Integer oversPerInnings = 20;

    // Match result
    private String result;

    public Match() {}

    public Match(String title, String teamA, String teamB) {
        this.title = title;
        this.teamA = teamA;
        this.teamB = teamB;
    }

    public Long getId() { return id; }
    public String getMatchKey() { return matchKey; }
    public String getTitle() { return title; }
    public String getTeamA() { return teamA; }
    public String getTeamB() { return teamB; }
    public String getStatus() { return status; }
    public Integer getInnings() { return innings; }
    public Integer getRuns() { return runs; }
    public Integer getWickets() { return wickets; }
    public Integer getLegalBalls() { return legalBalls; }
    public Long getLastSeq() { return lastSeq; }

    public Integer getFirstInningsRuns() { return firstInningsRuns; }
    public Integer getFirstInningsWickets() { return firstInningsWickets; }
    public Integer getFirstInningsLegalBalls() { return firstInningsLegalBalls; }
    public Integer getOversPerInnings() { return oversPerInnings; }
    public String getResult() { return result; }

    public void setId(Long id) { this.id = id; }
    public void setMatchKey(String matchKey) { this.matchKey = matchKey; }
    public void setTitle(String title) { this.title = title; }
    public void setTeamA(String teamA) { this.teamA = teamA; }
    public void setTeamB(String teamB) { this.teamB = teamB; }
    public void setStatus(String status) { this.status = status; }
    public void setInnings(Integer innings) { this.innings = innings; }
    public void setRuns(Integer runs) { this.runs = runs; }
    public void setWickets(Integer wickets) { this.wickets = wickets; }
    public void setLegalBalls(Integer legalBalls) { this.legalBalls = legalBalls; }
    public void setLastSeq(Long lastSeq) { this.lastSeq = lastSeq; }

    public void setFirstInningsRuns(Integer runs) {
        this.firstInningsRuns = runs;
    }

    public void setFirstInningsWickets(Integer wickets) {
        this.firstInningsWickets = wickets;
    }

    public void setFirstInningsLegalBalls(Integer balls) {
        this.firstInningsLegalBalls = balls;
    }

    public void setOversPerInnings(Integer overs) {
        this.oversPerInnings = overs;
    }

    public void setResult(String result) {
        this.result = result;
    }
}
