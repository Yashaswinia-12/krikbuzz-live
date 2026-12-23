
package com.placement.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "commentaries")
public class Commentary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "match_id")
    private Match match;

    @Column(length = 1000)
    private String text;

    private String type;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Commentary() {}

    public Long getId() { return id; }
    public Match getMatch() { return match; }
    public String getText() { return text; }
    public String getType() { return type; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setMatch(Match match) { this.match = match; }
    public void setText(String text) { this.text = text; }
    public void setType(String type) { this.type = type; }
}
