
package com.placement.backend.dto;

public class LeaderboardEntry {

    private int rank;
    private Long userId;
    private String name;
    private int points;
    private int predictions;
    private int settledPredictions;
    private int accuracy;

    public LeaderboardEntry(
            int rank,
            Long userId,
            String name,
            int points,
            int predictions,
            int settledPredictions,
            int accuracy) {
        this.rank = rank;
        this.userId = userId;
        this.name = name;
        this.points = points;
        this.predictions = predictions;
        this.settledPredictions = settledPredictions;
        this.accuracy = accuracy;
    }

    public int getRank() { return rank; }
    public Long getUserId() { return userId; }
    public String getName() { return name; }
    public int getPoints() { return points; }
    public int getPredictions() { return predictions; }
    public int getSettledPredictions() { return settledPredictions; }
    public int getAccuracy() { return accuracy; }
}
