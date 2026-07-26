const db = require("../config/db");

const seedDatabase = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    console.log("DEBUG: Running Complete Database Reset & Seed...");

    // 1. Clear everything to ensure schema consistency
    await connection.query("SET FOREIGN_KEY_CHECKS = 0");
    await connection.query("TRUNCATE TABLE bookings");
    await connection.query("TRUNCATE TABLE seats");
    await connection.query("TRUNCATE TABLE shows");
    await connection.query("TRUNCATE TABLE theaters");
    await connection.query("TRUNCATE TABLE cities");
    await connection.query("TRUNCATE TABLE movies");
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");

    // 2. Seed Cities
    const cities = ['Bangalore', 'Pune', 'Mumbai'];
    for (let city of cities) {
      await connection.query("INSERT INTO cities (name) VALUES (?)", [city]);
    }
    const [allCities] = await connection.query("SELECT * FROM cities");

    // 3. Seed Movies
    const movies = [
      ['Patriot - (Malayalam)', 'Action Thriller', 145, 'Action', 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1000&auto=format&fit=crop'],
      ['Interstellar', 'Sci-Fi Epic', 169, 'Sci-Fi', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop'],
      ['The Dark Knight', 'Crime Drama', 152, 'Action', 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=1000&auto=format&fit=crop']
    ];
    for (let movie of movies) {
      await connection.query("INSERT INTO movies (title, description, duration, genre, poster_url) VALUES (?, ?, ?, ?, ?)", movie);
    }
    const [allMovies] = await connection.query("SELECT * FROM movies");

    // 4. Seed Theaters (linked to cities)
    const theaters = [
      ['PVR: Orion Mall', 'Rajajinagar', allCities[0].id], // Bangalore
      ['Cinepolis: Seasons Mall', 'Hadapsar', allCities[1].id], // Pune
      ['PVR: Juhu', 'Dynamix Mall', allCities[2].id] // Mumbai
    ];
    for (let t of theaters) {
      await connection.query("INSERT INTO theaters (name, address, city_id) VALUES (?, ?, ?)", t);
    }
    const [allTheaters] = await connection.query("SELECT * FROM theaters");

    // 5. Create Shows and Seats (208 per show)
    for (let m of allMovies) {
      for (let t of allTheaters) {
        const [resShow] = await connection.query(
          "INSERT INTO shows (movie_id, theater_id, show_time, price, screen) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 DAY), 250, 'Screen 1')",
          [m.id, t.id]
        );
        
        const showId = resShow.insertId;
        const rows = ['S', 'R', 'Q', 'P', 'N', 'M', 'L', 'K'];
        let seatQueries = [];
        for(let r of rows) {
          for(let i=1; i<=26; i++) {
            seatQueries.push([showId, `${r}${i}`]);
          }
        }
        await connection.query("INSERT INTO seats (show_id, seat_number) VALUES ?", [seatQueries]);
      }
    }

    await connection.commit();
    res.json({ message: "Database fully reset and seeded with City-Theater relationships!" });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error("DEBUG: Seeding Error:", error);
    res.status(500).json({ message: "Seeding failed. Check terminal." });
  } finally {
    if (connection) connection.release();
  }
};

const getAllMovies = async (req, res) => {
  try {
    const [movies] = await db.query("SELECT * FROM movies");
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: "Error fetching movies" });
  }
};

const getMovieById = async (req, res) => {
  try {
    const [movie] = await db.query("SELECT * FROM movies WHERE id = ?", [req.params.id]);
    res.json(movie[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching movie" });
  }
};

const getShowById = async (req, res) => {
  try {
    const [show] = await db.query(
      `SELECT s.*, m.title as movie_title, t.name as theater_name, t.address, c.name as city 
       FROM shows s JOIN movies m ON s.movie_id = m.id 
       JOIN theaters t ON s.theater_id = t.id 
       JOIN cities c ON t.city_id = c.id
       WHERE s.id = ?`, [req.params.id]);
    res.json(show[0]);
  } catch (error) {
    res.status(500).json({ message: "Error fetching show" });
  }
};

const getShowsByMovieId = async (req, res) => {
  try {
    const [shows] = await db.query(
      `SELECT s.*, t.name as theater_name, t.address, c.name as city 
       FROM shows s JOIN theaters t ON s.theater_id = t.id 
       JOIN cities c ON t.city_id = c.id
       WHERE s.movie_id = ?`,
      [req.params.movieId]);
    res.json(shows);
  } catch (error) {
    res.status(500).json({ message: "Error fetching shows" });
  }
};

const getSeatsByShowId = async (req, res) => {
  try {
    const [seats] = await db.query("SELECT * FROM seats WHERE show_id = ? ORDER BY seat_number", [req.params.showId]);
    res.json(seats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching seats" });
  }
};

const getMoviesByTheater = async (req, res) => {
  try {
    const [movies] = await db.query(
      "SELECT DISTINCT m.* FROM movies m JOIN shows s ON m.id = s.movie_id WHERE s.theater_id = ?",
      [req.params.theaterId]);
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: "Error fetching movies for theater" });
  }
};

const addMovie = async (req, res) => {
  try {
    const { title, description, duration, genre } = req.body;
    const poster_url = req.file ? `http://localhost:5000/uploads/${req.file.filename}` : "";
    await db.query("INSERT INTO movies (title, description, duration, genre, poster_url) VALUES (?, ?, ?, ?, ?)", [title, description, duration, genre, poster_url]);
    res.status(201).json({ message: "Movie added with local poster!" });
  } catch (error) { 
    console.error(error);
    res.status(500).json({ message: "Error adding movie" }); 
  }
};

const updateMovie = async (req, res) => {
  try {
    const { title, description, duration, genre } = req.body;
    let query = "UPDATE movies SET title = ?, description = ?, duration = ?, genre = ? WHERE id = ?";
    let params = [title, description, duration, genre, req.params.id];
    
    if (req.file) {
      query = "UPDATE movies SET title = ?, description = ?, duration = ?, genre = ?, poster_url = ? WHERE id = ?";
      params = [title, description, duration, genre, `http://localhost:5000/uploads/${req.file.filename}`, req.params.id];
    }
    
    await db.query(query, params);
    res.json({ message: "Movie updated successfully" });
  } catch (error) { res.status(500).json({ message: "Error updating movie" }); }
};

const deleteMovie = async (req, res) => {
  try { await db.query("DELETE FROM movies WHERE id = ?", [req.params.id]); res.json({ message: "Movie deleted" }); }
  catch (error) { res.status(500).json({ message: "Error deleting movie" }); }
};

const getTheaters = async (req, res) => {
  try { 
    const [theaters] = await db.query("SELECT t.*, c.name as city FROM theaters t JOIN cities c ON t.city_id = c.id"); 
    res.json(theaters); 
  }
  catch (error) { res.status(500).json({ message: "Error fetching theaters" }); }
};

const addTheater = async (req, res) => {
  try {
    const { name, address, city_id } = req.body;
    await db.query("INSERT INTO theaters (name, address, city_id) VALUES (?, ?, ?)", [name, address, city_id]);
    res.status(201).json({ message: "Theater added" });
  } catch (error) { res.status(500).json({ message: "Error adding theater" }); }
};

const deleteTheater = async (req, res) => {
  try { await db.query("DELETE FROM theaters WHERE id = ?", [req.params.id]); res.json({ message: "Theater deleted" }); }
  catch (error) { res.status(500).json({ message: "Error deleting theater" }); }
};

const updateTheater = async (req, res) => {
  try {
    const { name, address, city_id } = req.body;
    await db.query("UPDATE theaters SET name = ?, address = ?, city_id = ? WHERE id = ?", [name, address, city_id, req.params.id]);
    res.json({ message: "Theater updated" });
  } catch (error) { res.status(500).json({ message: "Error updating theater" }); }
};

const addShow = async (req, res) => {
  try {
    const { movie_id, theater_id, show_time, price, screen } = req.body;
    const [result] = await db.query("INSERT INTO shows (movie_id, theater_id, show_time, price, screen) VALUES (?, ?, ?, ?, ?)", [movie_id, theater_id, show_time, price, screen]);
    const showId = result.insertId;
    const rows = ['S', 'R', 'Q', 'P', 'N', 'M', 'L', 'K'];
    let seatQueries = [];
    for(let r of rows) { for(let i=1; i<=26; i++) seatQueries.push([showId, `${r}${i}`]); }
    await db.query("INSERT INTO seats (show_id, seat_number) VALUES ?", [seatQueries]);
    res.status(201).json({ message: "Show added with 208 seats" });
  } catch (error) { res.status(500).json({ message: "Error adding show" }); }
};

const getAllShows = async (req, res) => {
  try {
    const [shows] = await db.query(`
      SELECT s.*, m.title as movie_title, t.name as theater_name, c.name as city 
      FROM shows s 
      LEFT JOIN movies m ON s.movie_id = m.id 
      LEFT JOIN theaters t ON s.theater_id = t.id
      LEFT JOIN cities c ON t.city_id = c.id
      ORDER BY s.show_time DESC`);
    res.json(shows);
  } catch (error) { 
    console.error("Error in getAllShows:", error);
    res.status(500).json({ message: "Error fetching all shows" }); 
  }
};

const deleteShow = async (req, res) => {
  try { await db.query("DELETE FROM shows WHERE id = ?", [req.params.id]); res.json({ message: "Show deleted" }); }
  catch (error) { res.status(500).json({ message: "Error deleting show" }); }
};

const updateShow = async (req, res) => {
  try {
    const { movie_id, theater_id, show_time, price, screen } = req.body;
    await db.query(
      "UPDATE shows SET movie_id = ?, theater_id = ?, show_time = ?, price = ?, screen = ? WHERE id = ?",
      [movie_id, theater_id, show_time, price, screen, req.params.id]
    );
    res.json({ message: "Show updated successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating show" });
  }
};

const getAllCities = async (req, res) => {
  try { const [cities] = await db.query("SELECT * FROM cities"); res.json(cities); }
  catch (error) { res.status(500).json({ message: "Error fetching cities" }); }
};

const addCity = async (req, res) => {
  try {
    await db.query("INSERT INTO cities (name) VALUES (?)", [req.body.name]);
    res.status(201).json({ message: "City added" });
  } catch (error) { res.status(500).json({ message: "Error adding city" }); }
};

const deleteCity = async (req, res) => {
  try { await db.query("DELETE FROM cities WHERE id = ?", [req.params.id]); res.json({ message: "City deleted" }); }
  catch (error) { res.status(500).json({ message: "Error deleting city" }); }
};

const updateCity = async (req, res) => {
  try {
    await db.query("UPDATE cities SET name = ? WHERE id = ?", [req.body.name, req.params.id]);
    res.json({ message: "City updated" });
  } catch (error) { res.status(500).json({ message: "Error updating city" }); }
};

const getTheatersByCity = async (req, res) => {
  try {
    const [theaters] = await db.query(
      `SELECT t.*, c.name as city FROM theaters t 
       JOIN cities c ON t.city_id = c.id 
       WHERE c.name = ?`, [req.params.cityName]);
    res.json(theaters);
  } catch (error) {
    res.status(500).json({ message: "Error fetching theaters for city" });
  }
};

const getMoviesByCity = async (req, res) => {
  try {
    const [movies] = await db.query(
      `SELECT DISTINCT m.* FROM movies m 
       JOIN shows s ON m.id = s.movie_id 
       JOIN theaters t ON s.theater_id = t.id 
       JOIN cities c ON t.city_id = c.id 
       WHERE c.name = ?`, [req.params.cityName]);
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: "Error fetching movies for city" });
  }
};

module.exports = {
  seedDatabase, getAllMovies, getMovieById, getShowById, getShowsByMovieId, getSeatsByShowId, 
  getMoviesByTheater, addMovie, deleteMovie, updateMovie, getTheaters, addTheater, deleteTheater, updateTheater, addShow, getAllShows, deleteShow, updateShow,
  getAllCities, addCity, deleteCity, updateCity, getTheatersByCity, getMoviesByCity
};
