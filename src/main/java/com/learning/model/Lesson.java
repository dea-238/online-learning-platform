package com.learning.model;

public class Lesson {
    private int id;
    private String title;
    private int duration;
    private String videoUrl;

    public Lesson() {}

    public Lesson(int id, String title, int duration, String videoUrl) {
        this.id = id;
        this.title = title;
        this.duration = duration;
        this.videoUrl = videoUrl;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public int getDuration() { return duration; }
    public void setDuration(int duration) { this.duration = duration; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
}