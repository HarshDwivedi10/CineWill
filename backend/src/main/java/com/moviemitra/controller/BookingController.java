package com.moviemitra.controller;

import com.moviemitra.dto.*;
import com.moviemitra.model.*;
import com.moviemitra.repository.*;
import com.moviemitra.util.CustomUserPrincipal;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/booking")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ShowRepository showRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/book")
    @Transactional
    public ResponseEntity<?> bookTicket(@Valid @RequestBody BookingRequest request) {
        try {
            CustomUserPrincipal principal = (CustomUserPrincipal) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            Integer userId = principal.getId();

            Optional<User> userOpt = userRepository.findById(userId);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("User not found"));
            }
            User user = userOpt.get();

            Optional<Show> showOpt = showRepository.findById(request.getShowId());
            if (showOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("Show not found"));
            }
            Show show = showOpt.get();

            String bookingGroupId = UUID.randomUUID().toString();
            BigDecimal ticketPrice = show.getFrontPrice();
            BigDecimal totalAmount = BigDecimal.ZERO;
            List<String> bookedSeatsList = new ArrayList<>();

            for (String seatNumber : request.getSeatNumbers()) {
                Optional<Seat> seatOpt = seatRepository.findAndLockByShowIdAndSeatNumber(request.getShowId(), seatNumber);
                if (seatOpt.isEmpty() || seatOpt.get().getIsBooked()) {
                    throw new RuntimeException("Seat " + seatNumber + " is unavailable.");
                }

                Seat seat = seatOpt.get();
                seat.setIsBooked(true);
                seatRepository.save(seat);

                Booking booking = new Booking(
                        user,
                        show,
                        seatNumber,
                        LocalDateTime.now(),
                        ticketPrice,
                        bookingGroupId
                );
                bookingRepository.save(booking);

                totalAmount = totalAmount.add(ticketPrice);
                bookedSeatsList.add(seatNumber);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully booked " + bookedSeatsList.size() + " tickets");
            response.put("amount", totalAmount);
            response.put("booking_group_id", bookingGroupId);

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<Map<String, Object>>> getUserBookings() {
        CustomUserPrincipal principal = (CustomUserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        Integer userId = principal.getId();

        List<Booking> bookings = bookingRepository.findByUserIdOrderByBookingTimeDesc(userId);

        List<Map<String, Object>> response = bookings.stream().map(b -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", b.getId());
            map.put("user_id", b.getUser().getId());
            map.put("show_id", b.getShow().getId());
            map.put("seat_number", b.getSeatNumber());
            map.put("booking_time", b.getBookingTime().toString());
            map.put("amount", b.getAmount());
            map.put("booking_group_id", b.getBookingGroupId());
            map.put("payment_gateway", b.getPaymentGateway());
            map.put("movie_title", b.getShow().getMovie() != null ? b.getShow().getMovie().getTitle() : "Unknown");
            map.put("poster_url", b.getShow().getMovie() != null ? b.getShow().getMovie().getPosterUrl() : "");
            map.put("show_time", b.getShow().getShowTime().toString());
            map.put("screen", b.getShow().getScreen());
            map.put("theater_name", b.getShow().getTheater() != null ? b.getShow().getTheater().getName() : "Unknown");
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> getAllBookings() {
        List<Booking> bookings = bookingRepository.findAllByOrderByBookingTimeDesc();

        List<Map<String, Object>> response = bookings.stream().map(b -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", b.getId());
            map.put("user_id", b.getUser().getId());
            map.put("user_name", b.getUser().getName());
            map.put("show_id", b.getShow().getId());
            map.put("seat_number", b.getSeatNumber());
            map.put("booking_time", b.getBookingTime().toString());
            map.put("amount", b.getAmount());
            map.put("booking_group_id", b.getBookingGroupId());
            map.put("movie_title", b.getShow().getMovie() != null ? b.getShow().getMovie().getTitle() : "Unknown");
            map.put("show_time", b.getShow().getShowTime().toString());
            map.put("theater_name", b.getShow().getTheater() != null ? b.getShow().getTheater().getName() : "Unknown");
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/cancel/{bookingId}")
    @Transactional
    public ResponseEntity<?> cancelSingleTicket(@PathVariable Integer bookingId) {
        try {
            CustomUserPrincipal principal = (CustomUserPrincipal) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            Integer userId = principal.getId();

            Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);

            if (bookingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Booking not found"));
            }

            Booking booking = bookingOpt.get();

            if (!booking.getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new MessageResponse("You are not allowed to cancel this booking"));
            }

            Optional<Seat> seatOpt = seatRepository.findAndLockByShowIdAndSeatNumber(
                    booking.getShow().getId(),
                    booking.getSeatNumber()
            );

            if (seatOpt.isPresent()) {
                Seat seat = seatOpt.get();
                seat.setIsBooked(false);
                seatRepository.save(seat);
            }

            bookingRepository.delete(booking);

            return ResponseEntity.ok(new MessageResponse("Ticket cancelled successfully"));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/cancel-group/{bookingGroupId}")
    @Transactional
    public ResponseEntity<?> cancelAllTickets(@PathVariable String bookingGroupId) {
        try {
            CustomUserPrincipal principal = (CustomUserPrincipal) SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            Integer userId = principal.getId();

            List<Booking> bookings = bookingRepository.findByBookingGroupId(bookingGroupId);

            if (bookings.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Booking group not found"));
            }

            for (Booking booking : bookings) {
                if (!booking.getUser().getId().equals(userId)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(new MessageResponse("You are not allowed to cancel this booking group"));
                }
            }

            for (Booking booking : bookings) {
                Optional<Seat> seatOpt = seatRepository.findAndLockByShowIdAndSeatNumber(
                        booking.getShow().getId(),
                        booking.getSeatNumber()
                );

                if (seatOpt.isPresent()) {
                    Seat seat = seatOpt.get();
                    seat.setIsBooked(false);
                    seatRepository.save(seat);
                }
            }

            bookingRepository.deleteAll(bookings);

            return ResponseEntity.ok(new MessageResponse("All tickets cancelled successfully"));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/exchange")
    @Transactional
    public ResponseEntity<?> exchangeBooking(@Valid @RequestBody ExchangeRequest request) {
        try {
            List<Booking> oldBookings = bookingRepository.findAndLockByBookingGroupId(request.getBookingGroupId());

            if (oldBookings.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("Booking group not found"));
            }

            if (oldBookings.size() != request.getNewSeatNumbers().size()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new MessageResponse("You must select exactly " + oldBookings.size() + " seats for the exchange."));
            }

            Show oldShow = oldBookings.get(0).getShow();
            LocalDateTime showTime = oldShow.getShowTime();
            LocalDateTime now = LocalDateTime.now();

            long diffHours = Duration.between(now, showTime).toHours();

            if (diffHours < 2) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new MessageResponse("Exchanges are only allowed up to 2 hours before the show starts."));
            }

            Optional<Show> newShowOpt = showRepository.findById(request.getNewShowId());

            if (newShowOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("New show not found"));
            }

            Show newShow = newShowOpt.get();

            List<Seat> newSeatsToBook = new ArrayList<>();

            for (String newSeatNum : request.getNewSeatNumbers()) {
                Optional<Seat> seatOpt = seatRepository.findAndLockByShowIdAndSeatNumber(request.getNewShowId(), newSeatNum);

                if (seatOpt.isEmpty() || seatOpt.get().getIsBooked()) {
                    throw new RuntimeException("Seat " + newSeatNum + " is unavailable in the new show.");
                }

                newSeatsToBook.add(seatOpt.get());
            }

            for (Booking oldBooking : oldBookings) {
                Optional<Seat> oldSeatOpt = seatRepository.findAndLockByShowIdAndSeatNumber(
                        oldBooking.getShow().getId(),
                        oldBooking.getSeatNumber()
                );

                if (oldSeatOpt.isPresent()) {
                    Seat oldSeat = oldSeatOpt.get();
                    oldSeat.setIsBooked(false);
                    seatRepository.save(oldSeat);
                }
            }

            for (Seat newSeat : newSeatsToBook) {
                newSeat.setIsBooked(true);
                seatRepository.save(newSeat);
            }

            BigDecimal newPricePerSeat = newShow.getFrontPrice();
            BigDecimal newTotal = newPricePerSeat.multiply(new BigDecimal(request.getNewSeatNumbers().size()));

            BigDecimal oldTotal = oldBookings.stream()
                    .map(Booking::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal adjustment = newTotal.subtract(oldTotal);

            for (int i = 0; i < oldBookings.size(); i++) {
                Booking booking = oldBookings.get(i);
                booking.setShow(newShow);
                booking.setSeatNumber(request.getNewSeatNumbers().get(i));
                booking.setAmount(newPricePerSeat);
                booking.setBookingTime(LocalDateTime.now());
                bookingRepository.save(booking);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Booking exchanged successfully");
            response.put("adjustment", adjustment);
            response.put("totalNewAmount", newTotal);

            String adjustmentType = "none";

            if (adjustment.compareTo(BigDecimal.ZERO) > 0) {
                adjustmentType = "extra";
            } else if (adjustment.compareTo(BigDecimal.ZERO) < 0) {
                adjustmentType = "refund";
            }

            response.put("adjustmentType", adjustmentType);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse(e.getMessage()));
        }
    }
}