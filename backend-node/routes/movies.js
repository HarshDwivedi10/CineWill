const express = require("express");
const router = express.Router();
const movieController = require("../controllers/movieController");
const { authenticate, adminOnly } = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

// MULTER CONFIG
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Public routes
router.get("/", movieController.getAllMovies);
router.get("/:id", movieController.getMovieById);
router.get("/:movieId/shows", movieController.getShowsByMovieId);
router.get("/shows/:showId/seats", movieController.getSeatsByShowId);
router.get("/theater/:theaterId/movies", movieController.getMoviesByTheater);
router.get("/city/:cityName/theaters", movieController.getTheatersByCity);
router.get("/city/:cityName/movies", movieController.getMoviesByCity);

// Admin CRUD routes
router.post("/admin/movies", authenticate, adminOnly, upload.single("poster"), movieController.addMovie);
router.put("/admin/movies/:id", authenticate, adminOnly, upload.single("poster"), movieController.updateMovie);
router.delete("/admin/movies/:id", authenticate, adminOnly, movieController.deleteMovie);

router.get("/admin/theaters", authenticate, adminOnly, movieController.getTheaters);
router.post("/admin/theaters", authenticate, adminOnly, movieController.addTheater);
router.put("/admin/theaters/:id", authenticate, adminOnly, movieController.updateTheater);
router.delete("/admin/theaters/:id", authenticate, adminOnly, movieController.deleteTheater);

router.get("/admin/shows", authenticate, adminOnly, movieController.getAllShows);
router.post("/admin/shows", authenticate, adminOnly, movieController.addShow);
router.put("/admin/shows/:id", authenticate, adminOnly, movieController.updateShow);
router.delete("/admin/shows/:id", authenticate, adminOnly, movieController.deleteShow);

router.get("/admin/cities", movieController.getAllCities);
router.post("/admin/cities", authenticate, adminOnly, movieController.addCity);
router.put("/admin/cities/:id", authenticate, adminOnly, movieController.updateCity);
router.delete("/admin/cities/:id", authenticate, adminOnly, movieController.deleteCity);

module.exports = router;