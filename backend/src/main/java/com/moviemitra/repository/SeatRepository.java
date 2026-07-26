package com.moviemitra.repository;

import com.moviemitra.model.Seat;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Integer> {
    List<Seat> findByShowIdOrderBySeatNumber(Integer showId);
    
    Optional<Seat> findByShowIdAndSeatNumber(Integer showId, String seatNumber);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Seat s WHERE s.show.id = :showId AND s.seatNumber = :seatNumber")
    Optional<Seat> findAndLockByShowIdAndSeatNumber(@Param("showId") Integer showId, @Param("seatNumber") String seatNumber);
}
