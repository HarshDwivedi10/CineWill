package com.moviemitra.model;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "shows")
public class Show {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "movie_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Movie movie;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "theater_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Theater theater;

    @Column(name = "show_time", nullable = false)
    private LocalDateTime showTime;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal frontPrice;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal balconyPrice;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal middlePrice;

    @Column(length = 50)
    private String screen;

    // Constructors
    public Show() {}

    public Show(Movie movie, Theater theater, LocalDateTime showTime, BigDecimal balconyPrice, BigDecimal middlePrice, BigDecimal frontPrice, String screen) {
        this.movie = movie;
        this.theater = theater;
        this.showTime = showTime;
        this.balconyPrice = balconyPrice;
        this.middlePrice = middlePrice;
        this.frontPrice = frontPrice;
        this.screen = screen;
    }

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Movie getMovie() { return movie; }
    public void setMovie(Movie movie) { this.movie = movie; }

    public Theater getTheater() { return theater; }
    public void setTheater(Theater theater) { this.theater = theater; }

    public LocalDateTime getShowTime() { return showTime; }
    public void setShowTime(LocalDateTime showTime) { this.showTime = showTime; }

    public BigDecimal getBalconyPrice() { return balconyPrice; }
    public void setBalconyPrice(BigDecimal balconyPrice) { this.balconyPrice = balconyPrice; }

    public BigDecimal getFrontPrice() { return frontPrice; }
    public void setFrontPrice(BigDecimal frontPrice) { this.frontPrice = frontPrice; }

    public BigDecimal getMiddlePrice() { return middlePrice; }
    public void setMiddlePrice(BigDecimal middlePrice) { this.middlePrice = middlePrice; }

    public String getScreen() { return screen; }
    public void setScreen(String screen) { this.screen = screen; }
}
