package com.moviemitra.repository;

import com.moviemitra.model.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Integer> {
    List<Show> findByMovieId(Integer movieId);
    List<Show> findByTheaterCityName(String cityName);
    List<Show> findByTheaterId(Integer theaterId);
    List<Show> findAllByOrderByShowTimeDesc();
}
