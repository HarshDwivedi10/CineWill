package com.moviemitra.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class ShowRequest {
    @NotNull(message = "Movie ID is required")
    @JsonProperty("movie_id")
    private Integer movieId;

    @NotNull(message = "Theater ID is required")
    @JsonProperty("theater_id")
    private Integer theaterId;

    @NotBlank(message = "Show time is required")
    @JsonProperty("show_time")
    private String showTime;



    @NotNull(message = "Balcony price is required")
    private BigDecimal balconyPrice;

    @NotNull(message = "Middle price is required")
    private BigDecimal middlePrice;

    @NotNull(message = "Front price is required")
    private BigDecimal frontPrice;

    private String screen = "Screen 1";

    // Getters and Setters
    public Integer getMovieId() { return movieId; }
    public void setMovieId(Integer movieId) { this.movieId = movieId; }

    public Integer getTheaterId() { return theaterId; }
    public void setTheaterId(Integer theaterId) { this.theaterId = theaterId; }

    public String getShowTime() { return showTime; }
    public void setShowTime(String showTime) { this.showTime = showTime; }



    public String getScreen() { return screen; }
    public void setScreen(String screen) { this.screen = screen; }

    public BigDecimal getBalconyPrice() { return balconyPrice; }
    public void setBalconyPrice(BigDecimal balconyPrice) { this.balconyPrice = balconyPrice; }

    public BigDecimal getMiddlePrice() { return middlePrice; }
    public void setMiddlePrice(BigDecimal middlePrice) { this.middlePrice = middlePrice; }

    public BigDecimal getFrontPrice() { return frontPrice; }
    public void setFrontPrice(BigDecimal frontPrice) { this.frontPrice = frontPrice; }
}
