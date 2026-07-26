package com.moviemitra.repository;

import com.moviemitra.model.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Integer> {
    List<Booking> findByUserIdOrderByBookingTimeDesc(Integer userId);
    
    List<Booking> findAllByOrderByBookingTimeDesc();
    
    List<Booking> findByBookingGroupId(String bookingGroupId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.bookingGroupId = :bookingGroupId")
    List<Booking> findAndLockByBookingGroupId(@Param("bookingGroupId") String bookingGroupId);
}
