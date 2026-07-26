package com.moviemitra.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "show_id")
    private Show show;

    @Column(name = "seat_number", nullable = false, length = 10)
    private String seatNumber;

    @Column(name = "booking_time")
    private LocalDateTime bookingTime;

    @Column(precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "booking_group_id", length = 50)
    private String bookingGroupId;

    @Column(name = "payment_gateway", length = 50)
    private String paymentGateway = "Razorpay";

    // Constructors
    public Booking() {}

    public Booking(User user, Show show, String seatNumber, LocalDateTime bookingTime, BigDecimal amount, String bookingGroupId) {
        this.user = user;
        this.show = show;
        this.seatNumber = seatNumber;
        this.bookingTime = bookingTime;
        this.amount = amount;
        this.bookingGroupId = bookingGroupId;
    }

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Show getShow() { return show; }
    public void setShow(Show show) { this.show = show; }

    public String getSeatNumber() { return seatNumber; }
    public void setSeatNumber(String seatNumber) { this.seatNumber = seatNumber; }

    public LocalDateTime getBookingTime() { return bookingTime; }
    public void setBookingTime(LocalDateTime bookingTime) { this.bookingTime = bookingTime; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getBookingGroupId() { return bookingGroupId; }
    public void setBookingGroupId(String bookingGroupId) { this.bookingGroupId = bookingGroupId; }

    public String getPaymentGateway() { return paymentGateway; }
    public void setPaymentGateway(String paymentGateway) { this.paymentGateway = paymentGateway; }
}
