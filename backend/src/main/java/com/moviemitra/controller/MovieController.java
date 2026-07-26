package com.moviemitra.controller;

import com.moviemitra.dto.*;
import com.moviemitra.model.*;
import com.moviemitra.repository.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private CityRepository cityRepository;

    @Autowired
    private TheaterRepository theaterRepository;

    @Autowired
    private ShowRepository showRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @PersistenceContext
    private EntityManager entityManager;

    private static final String UPLOAD_DIR = "uploads/";

    // --- SEED DATABASE ---
    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<?> seedDatabase() {
        try {
            System.out.println("DEBUG: Running Complete Database Reset & Seed...");

            // 1. Clear everything to ensure schema consistency
            entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 0").executeUpdate();
            entityManager.createNativeQuery("TRUNCATE TABLE bookings").executeUpdate();
            entityManager.createNativeQuery("TRUNCATE TABLE seats").executeUpdate();
            entityManager.createNativeQuery("TRUNCATE TABLE shows").executeUpdate();
            entityManager.createNativeQuery("TRUNCATE TABLE theaters").executeUpdate();
            entityManager.createNativeQuery("TRUNCATE TABLE cities").executeUpdate();
            entityManager.createNativeQuery("TRUNCATE TABLE movies").executeUpdate();
            entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 1").executeUpdate();

            // 2. Seed Cities
            List<String> cityNames = Arrays.asList("Bangalore", "Pune", "Mumbai");
            List<City> cities = new ArrayList<>();
            for (String cityName : cityNames) {
                City city = new City(cityName);
                entityManager.persist(city);
                cities.add(city);
            }

            // 3. Seed Movies
            List<Movie> movies = new ArrayList<>();
            movies.add(new Movie("Patriot - (Malayalam)", "An intense action thriller about sacrifice and duty.", 145, "Action, Thriller", "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1000&auto=format&fit=crop"));
            movies.add(new Movie("Interstellar", "A journey beyond space and time to save humanity.", 169, "Sci-Fi, Adventure", "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop"));
            movies.add(new Movie("The Dark Knight", "Batman faces his greatest challenge against the Joker.", 152, "Action, Crime", "https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=1000&auto=format&fit=crop"));
            for (Movie m : movies) {
                entityManager.persist(m);
            }

            // 4. Seed Theaters
            List<Theater> theaters = new ArrayList<>();
            theaters.add(new Theater("PVR: Orion Mall", "Rajajinagar", cities.get(0)));
            theaters.add(new Theater("Cinepolis: Seasons Mall", "Hadapsar", cities.get(1)));
            theaters.add(new Theater("PVR: Juhu", "Dynamix Mall", cities.get(2)));
            for (Theater t : theaters) {
                entityManager.persist(t);
            }

            // 5. Create Shows and Seats (208 per show)
            LocalDateTime showTime = LocalDateTime.now().plusDays(1);
            String[] rows = {"S", "R", "Q", "P", "N", "M", "L", "K"};

            for (Movie m : movies) {
                for (Theater t : theaters) {
                	Show show = new Show(
                		    m,
                		    t,
                		    showTime,
                		    new BigDecimal("350.00"), // balcony
                		    new BigDecimal("250.00"), // middle
                		    new BigDecimal("150.00"), // front
                		    "Screen 1"
                		);
                    entityManager.persist(show);

                    for (String r : rows) {
                        for (int i = 1; i <= 26; i++) {
                            Seat seat = new Seat(show, r + i, false);
                            entityManager.persist(seat);
                        }
                    }
                }
            }

            return ResponseEntity.ok(new MessageResponse("Database fully reset and seeded with City-Theater relationships!"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Seeding failed: " + e.getMessage()));
        }
    }

    // --- PUBLIC ENDPOINTS ---

    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies() {
        return ResponseEntity.ok(movieRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getMovieById(@PathVariable Integer id) {
        Optional<Movie> movie = movieRepository.findById(id);
        if (movie.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Movie not found"));
        }
        return ResponseEntity.ok(movie.get());
    }

    @GetMapping("/{movieId}/shows")
    public ResponseEntity<List<Map<String, Object>>> getShowsByMovieId(@PathVariable Integer movieId) {
        List<Show> shows = showRepository.findByMovieId(movieId);
        List<Map<String, Object>> response = shows.stream().map(s -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", s.getId());
            map.put("movie_id", s.getMovie().getId());
            map.put("theater_id", s.getTheater().getId());
            map.put("theater_name", s.getTheater().getName());
            map.put("address", s.getTheater().getAddress());
            map.put("city", s.getTheater().getCity().getName());
            map.put("show_time", s.getShowTime().toString());
            map.put("frontPrice", s.getFrontPrice());
            map.put("middlePrice", s.getMiddlePrice());
            map.put("balconyPrice", s.getBalconyPrice());
            map.put("screen", s.getScreen());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/shows/{showId}")
    public ResponseEntity<?> getShowById(@PathVariable Integer showId) {
        Optional<Show> showOpt = showRepository.findById(showId);
        if (showOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Show not found"));
        }
        Show s = showOpt.get();
        Map<String, Object> map = new HashMap<>();
        map.put("id", s.getId());
        map.put("movie_id", s.getMovie() != null ? s.getMovie().getId() : null);
        map.put("movie_title", s.getMovie() != null ? s.getMovie().getTitle() : "Unknown Movie");
        map.put("theater_id", s.getTheater() != null ? s.getTheater().getId() : null);
        map.put("theater_name", s.getTheater() != null ? s.getTheater().getName() : "Unknown Theater");
        map.put("address", s.getTheater() != null ? s.getTheater().getAddress() : "");
        map.put("city", (s.getTheater() != null && s.getTheater().getCity() != null) ? s.getTheater().getCity().getName() : "Unknown City");
        map.put("show_time", s.getShowTime().toString());
        map.put("price", s.getFrontPrice());
        map.put("frontPrice", s.getFrontPrice());
        map.put("middlePrice", s.getMiddlePrice());
        map.put("balconyPrice", s.getBalconyPrice());
        map.put("screen", s.getScreen());
        return ResponseEntity.ok(map);
    }

    @GetMapping("/shows/{showId}/seats")
    public ResponseEntity<List<Map<String, Object>>> getSeatsByShowId(@PathVariable Integer showId) {
        List<Seat> seats = seatRepository.findByShowIdOrderBySeatNumber(showId);
        List<Map<String, Object>> response = seats.stream().map(s -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", s.getId());
            map.put("show_id", s.getShow() != null ? s.getShow().getId() : null);
            map.put("seat_number", s.getSeatNumber());
            map.put("is_booked", s.getIsBooked());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/theater/{theaterId}/movies")
    public ResponseEntity<List<Movie>> getMoviesByTheater(@PathVariable Integer theaterId) {
        List<Show> shows = showRepository.findByTheaterId(theaterId);
        List<Movie> movies = shows.stream()
                .map(Show::getMovie)
                .distinct()
                .collect(Collectors.toList());
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/city/{cityName}/theaters")
    public ResponseEntity<List<Map<String, Object>>> getTheatersByCity(@PathVariable String cityName) {
        List<Theater> theaters = theaterRepository.findByCityName(cityName);
        List<Map<String, Object>> response = theaters.stream().map(t -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", t.getId());
            map.put("name", t.getName());
            map.put("address", t.getAddress());
            map.put("city", t.getCity().getName());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/city/{cityName}/movies")
    public ResponseEntity<List<Movie>> getMoviesByCity(@PathVariable String cityName) {
        List<Show> shows = showRepository.findByTheaterCityName(cityName);
        List<Movie> movies = shows.stream()
                .map(Show::getMovie)
                .distinct()
                .collect(Collectors.toList());
        return ResponseEntity.ok(movies);
    }

    // --- ADMIN CRUD ENDPOINTS ---

    @PostMapping("/admin/movies")
    public ResponseEntity<?> addMovie(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("duration") Integer duration,
            @RequestParam("genre") String genre,
            @RequestParam(value = "imdbRating", required = false, defaultValue = "8.5") Double imdbRating,
            @RequestParam(value = "poster", required = false) MultipartFile poster) {
        try {
            String posterUrl = "";
            if (poster != null && !poster.isEmpty()) {
                File dir = new File(UPLOAD_DIR);
                if (!dir.exists()) dir.mkdirs();
                
                String filename = System.currentTimeMillis() + "_" + poster.getOriginalFilename();
                Path filepath = Paths.get(UPLOAD_DIR, filename);
                Files.copy(poster.getInputStream(), filepath, StandardCopyOption.REPLACE_EXISTING);
                posterUrl = "http://localhost:5001/uploads/" + filename;
            }

            Movie movie = new Movie(title, description, duration, genre, posterUrl, imdbRating);
            movieRepository.save(movie);
            return ResponseEntity.status(HttpStatus.CREATED).body(new MessageResponse("Movie added with local poster!"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new MessageResponse("Error adding movie"));
        }
    }

    @PutMapping("/admin/movies/{id}")
    public ResponseEntity<?> updateMovie(
            @PathVariable Integer id,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("duration") Integer duration,
            @RequestParam("genre") String genre,
            @RequestParam(value = "imdbRating", required = false) Double imdbRating,
            @RequestParam(value = "poster", required = false) MultipartFile poster) {
        try {
            Optional<Movie> movieOpt = movieRepository.findById(id);
            if (movieOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Movie not found"));
            }

            Movie movie = movieOpt.get();
            movie.setTitle(title);
            movie.setDescription(description);
            movie.setDuration(duration);
            movie.setGenre(genre);
            if (imdbRating != null) movie.setImdbRating(imdbRating);

            if (poster != null && !poster.isEmpty()) {
                File dir = new File(UPLOAD_DIR);
                if (!dir.exists()) dir.mkdirs();
                
                String filename = System.currentTimeMillis() + "_" + poster.getOriginalFilename();
                Path filepath = Paths.get(UPLOAD_DIR, filename);
                Files.copy(poster.getInputStream(), filepath, StandardCopyOption.REPLACE_EXISTING);
                movie.setPosterUrl("http://localhost:5001/uploads/" + filename);
            }

            movieRepository.save(movie);
            return ResponseEntity.ok(new MessageResponse("Movie updated successfully"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new MessageResponse("Error updating movie"));
        }
    }

    @DeleteMapping("/admin/movies/{id}")
    public ResponseEntity<?> deleteMovie(@PathVariable Integer id) {
        if (!movieRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Movie not found"));
        }
        movieRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Movie deleted"));
    }

    @GetMapping("/admin/theaters")
    public ResponseEntity<List<Map<String, Object>>> getTheaters() {
        List<Theater> theaters = theaterRepository.findAll();
        List<Map<String, Object>> response = theaters.stream().map(t -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", t.getId());
            map.put("name", t.getName());
            map.put("address", t.getAddress());
            map.put("city_id", t.getCity().getId());
            map.put("city", t.getCity().getName());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/admin/theaters")
    public ResponseEntity<?> addTheater(@Valid @RequestBody TheaterRequest request) {
        Optional<City> cityOpt = cityRepository.findById(request.getCityId());
        if (cityOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("City not found"));
        }

        Theater theater = new Theater(request.getName(), request.getAddress(), cityOpt.get());
        theaterRepository.save(theater);
        return ResponseEntity.status(HttpStatus.CREATED).body(new MessageResponse("Theater added"));
    }

    @PutMapping("/admin/theaters/{id}")
    public ResponseEntity<?> updateTheater(@PathVariable Integer id, @Valid @RequestBody TheaterRequest request) {
        Optional<Theater> theaterOpt = theaterRepository.findById(id);
        if (theaterOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Theater not found"));
        }

        Optional<City> cityOpt = cityRepository.findById(request.getCityId());
        if (cityOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("City not found"));
        }

        Theater theater = theaterOpt.get();
        theater.setName(request.getName());
        theater.setAddress(request.getAddress());
        theater.setCity(cityOpt.get());
        theaterRepository.save(theater);

        return ResponseEntity.ok(new MessageResponse("Theater updated"));
    }

    @DeleteMapping("/admin/theaters/{id}")
    public ResponseEntity<?> deleteTheater(@PathVariable Integer id) {
        if (!theaterRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Theater not found"));
        }
        theaterRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Theater deleted"));
    }

    @GetMapping("/admin/shows")
    public ResponseEntity<List<Map<String, Object>>> getAllShows() {
        List<Show> shows = showRepository.findAllByOrderByShowTimeDesc();
        List<Map<String, Object>> response = shows.stream().map(s -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", s.getId());
            map.put("movie_id", s.getMovie() != null ? s.getMovie().getId() : null);
            map.put("movie_title", s.getMovie() != null ? s.getMovie().getTitle() : "Unknown Movie");
            map.put("theater_id", s.getTheater() != null ? s.getTheater().getId() : null);
            map.put("theater_name", s.getTheater() != null ? s.getTheater().getName() : "Unknown Theater");
            map.put("city", (s.getTheater() != null && s.getTheater().getCity() != null) ? s.getTheater().getCity().getName() : "Unknown City");
            map.put("show_time", s.getShowTime().toString());
            map.put("price", s.getFrontPrice());
            map.put("screen", s.getScreen());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/admin/shows")
    @Transactional
    public ResponseEntity<?> addShow(@Valid @RequestBody ShowRequest request) {
        Optional<Movie> movieOpt = movieRepository.findById(request.getMovieId());
        Optional<Theater> theaterOpt = theaterRepository.findById(request.getTheaterId());

        if (movieOpt.isEmpty() || theaterOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("Movie or Theater not found"));
        }

        try {
            LocalDateTime showTime = LocalDateTime.parse(request.getShowTime(), DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            Show show = new Show(movieOpt.get(), theaterOpt.get(), showTime, request.getBalconyPrice(), request.getMiddlePrice(), request.getFrontPrice(), request.getScreen());
            showRepository.save(show);

            // Generate 208 seats
            String[] rows = {"S", "R", "Q", "P", "N", "M", "L", "K"};
            List<Seat> seats = new ArrayList<>();
            for (String r : rows) {
                for (int i = 1; i <= 26; i++) {
                    seats.add(new Seat(show, r + i, false));
                }
            }
            seatRepository.saveAll(seats);

            return ResponseEntity.status(HttpStatus.CREATED).body(new MessageResponse("Show added with 208 seats"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new MessageResponse("Error adding show"));
        }
    }

    @PutMapping("/admin/shows/{id}")
    public ResponseEntity<?> updateShow(@PathVariable Integer id, @Valid @RequestBody ShowRequest request) {
        Optional<Show> showOpt = showRepository.findById(id);
        if (showOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Show not found"));
        }

        Optional<Movie> movieOpt = movieRepository.findById(request.getMovieId());
        Optional<Theater> theaterOpt = theaterRepository.findById(request.getTheaterId());

        if (movieOpt.isEmpty() || theaterOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("Movie or Theater not found"));
        }

        try {
            LocalDateTime showTime = LocalDateTime.parse(request.getShowTime(), DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            Show show = showOpt.get();
            show.setMovie(movieOpt.get());
            show.setTheater(theaterOpt.get());
            show.setShowTime(showTime);
            show.setFrontPrice(request.getFrontPrice());
            show.setMiddlePrice(request.getMiddlePrice());
            show.setBalconyPrice(request.getBalconyPrice());
            show.setScreen(request.getScreen());
            
            showRepository.save(show);
            return ResponseEntity.ok(new MessageResponse("Show updated successfully!"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new MessageResponse("Error updating show"));
        }
    }

    @DeleteMapping("/admin/shows/{id}")
    public ResponseEntity<?> deleteShow(@PathVariable Integer id) {
        if (!showRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Show not found"));
        }
        showRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Show deleted"));
    }

    @GetMapping("/admin/cities")
    public ResponseEntity<List<City>> getAllCities() {
        return ResponseEntity.ok(cityRepository.findAll());
    }

    @PostMapping("/admin/cities")
    public ResponseEntity<?> addCity(@Valid @RequestBody CityRequest request) {
        if (cityRepository.findByName(request.getName()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse("City already exists"));
        }
        City city = new City(request.getName());
        cityRepository.save(city);
        return ResponseEntity.status(HttpStatus.CREATED).body(new MessageResponse("City added"));
    }

    @PutMapping("/admin/cities/{id}")
    public ResponseEntity<?> updateCity(@PathVariable Integer id, @Valid @RequestBody CityRequest request) {
        Optional<City> cityOpt = cityRepository.findById(id);
        if (cityOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("City not found"));
        }

        City city = cityOpt.get();
        city.setName(request.getName());
        cityRepository.save(city);
        return ResponseEntity.ok(new MessageResponse("City updated"));
    }

    @DeleteMapping("/admin/cities/{id}")
    public ResponseEntity<?> deleteCity(@PathVariable Integer id) {
        if (!cityRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("City not found"));
        }
        cityRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("City deleted"));
    }
}
