
package com.placement.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "balls",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"match_id", "seq"}))
public class Ball {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @Column(nullable = false)
    private Long seq;

    private Integer innings;
    private Integer runs;
    private Integer batsmanRuns;
    private Integer extras;
    private Integer wickets;

    private String eventType;
    private String commentary;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Ball() {}

    public Long getId() { return id; }
    public Match getMatch() { return match; }
    public Long getSeq() { return seq; }
    public Integer getInnings() { return innings; }
    public Integer getRuns() { return runs; }
    public Integer getBatsmanRuns() { return batsmanRuns; }
    public Integer getExtras() { return extras; }
    public Integer getWickets() { return wickets; }
    public String getEventType() { return eventType; }
    public String getCommentary() { return commentary; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setMatch(Match match) { this.match = match; }
    public void setSeq(Long seq) { this.seq = seq; }
    public void setInnings(Integer innings) { this.innings = innings; }
    public void setRuns(Integer runs) { this.runs = runs; }
    public void setBatsmanRuns(Integer runs) { this.batsmanRuns = runs; }
    public void setExtras(Integer extras) { this.extras = extras; }
    public void setWickets(Integer wickets) { this.wickets = wickets; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public void setCommentary(String commentary) { this.commentary = commentary; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
