package com.moviemitra.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class BookingRequest {
    @NotNull(message = "Show ID is required")
    @JsonProperty("show_id")
    private Integer showId;

    @NotEmpty(message = "Seat numbers are required")
    @JsonProperty("seat_numbers")
    private List<String> seatNumbers;

    // Getters and Setters
    public Integer getShowId() { return showId; }
    public void setShowId(Integer showId) { this.showId = showId; }

    public List<String> getSeatNumbers() { return seatNumbers; }
    public void setSeatNumbers(List<String> seatNumbers) { this.seatNumbers = seatNumbers; }
}
