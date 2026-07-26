package com.moviemitra.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class ExchangeRequest {
    @NotBlank(message = "Booking Group ID is required")
    private String bookingGroupId;

    @NotNull(message = "New Show ID is required")
    private Integer newShowId;

    @NotEmpty(message = "New Seat numbers are required")
    private List<String> newSeatNumbers;

    // Getters and Setters
    public String getBookingGroupId() { return bookingGroupId; }
    public void setBookingGroupId(String bookingGroupId) { this.bookingGroupId = bookingGroupId; }

    public Integer getNewShowId() { return newShowId; }
    public void setNewShowId(Integer newShowId) { this.newShowId = newShowId; }

    public List<String> getNewSeatNumbers() { return newSeatNumbers; }
    public void setNewSeatNumbers(List<String> newSeatNumbers) { this.newSeatNumbers = newSeatNumbers; }
}
