package com.moviemitra.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "movies")
public class Movie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Integer duration;

    @Column(length = 100)
    private String genre;

    @Column(name = "imdb_rating")
    private Double imdbRating;

    @Column(name = "poster_url", length = 500)
    private String posterUrl;

    // Constructors
    public Movie() {}

    public Movie(String title, String description, Integer duration, String genre, String posterUrl) {
        this.title = title;
        this.description = description;
        this.duration = duration;
        this.genre = genre;
        this.posterUrl = posterUrl;
        this.imdbRating = 8.5;
    }

    public Movie(String title, String description, Integer duration, String genre, String posterUrl, Double imdbRating) {
        this.title = title;
        this.description = description;
        this.duration = duration;
        this.genre = genre;
        this.posterUrl = posterUrl;
        this.imdbRating = imdbRating;
    }

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }

    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }

    @JsonProperty("poster_url")
    public String getPosterUrl() { return posterUrl; }
    
    @JsonProperty("poster")
    public String getPoster() { return posterUrl; }

    public void setPosterUrl(String posterUrl) { this.posterUrl = posterUrl; }

    public Double getImdbRating() { return imdbRating; }
    public void setImdbRating(Double imdbRating) { this.imdbRating = imdbRating; }
}
