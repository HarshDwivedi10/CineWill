import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city] = useState(localStorage.getItem("selectedCity"));
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const carouselRef = useRef(null);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const url = city ? `/movies/city/${city}/movies` : `/movies`;
        const { data } = await API.get(url);
        setMovies(data || []);
      } catch (err) {
        console.error("Error fetching now showing movies:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [city]);

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = direction === "left" ? -280 : 280;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="container py-2 animate-fade-in">
      {/* Cinematic Hero */}
      <div className="home-hero">
        <div className="home-hero-content">
          <h1 className="display-3 fw-bold text-white mb-2" style={{ letterSpacing: "-1.5px" }}>
            Cine<span className="text-danger">Will</span>
          </h1>
          <h3 className="fw-semibold text-white mb-3" style={{ fontSize: "1.75rem" }}>
            Freedom to Watch, Freedom to Change
          </h3>
          <p className="text-muted mb-4 lead" style={{ fontSize: "1.1rem" }}>
            Discover movies, book tickets, and enjoy unforgettable experiences at your favorite theaters.
          </p>
          <button className="btn btn-premium px-4 py-3 rounded-pill d-flex align-items-center gap-2" onClick={() => navigate("/movies")}>
            Explore Movies <i className="bi bi-arrow-right"></i>
          </button>
        </div>
      </div>

      {/* Quick Access Title */}
      <div className="text-center mb-4">
        <h2 className="fw-bold">Quick <span className="text-danger">Access</span></h2>
        <p className="text-muted small">Everything you need, right at your fingertips</p>
      </div>

      {/* Quick Access Grid */}
      <div className="row g-4 mb-5">
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="quick-access-card" onClick={() => navigate("/select-city")}>
            <div>
              <div className="quick-access-icon-bg">
                <i className="bi bi-geo-alt-fill text-danger fs-3"></i>
              </div>
              <h5 className="fw-bold text-white mb-2">Select City</h5>
              <p className="text-muted small mb-0">Choose your city to see movies and theaters near you.</p>
            </div>
            <div className="quick-access-arrow">
              <i className="bi bi-arrow-right text-white"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="quick-access-card" onClick={() => navigate("/theaters")}>
            <div>
              <div className="quick-access-icon-bg">
                <i className="bi bi-building text-danger fs-3"></i>
              </div>
              <h5 className="fw-bold text-white mb-2">Browse by Theatres</h5>
              <p className="text-muted small mb-0">Explore theaters, show timings and facilities available.</p>
            </div>
            <div className="quick-access-arrow">
              <i className="bi bi-arrow-right text-white"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="quick-access-card" onClick={() => navigate("/movies")}>
            <div>
              <div className="quick-access-icon-bg">
                <i className="bi bi-play-btn-fill text-danger fs-3"></i>
              </div>
              <h5 className="fw-bold text-white mb-2">Now Showing Movies</h5>
              <p className="text-muted small mb-0">Check out the latest movies playing in theatres near you.</p>
            </div>
            <div className="quick-access-arrow">
              <i className="bi bi-arrow-right text-white"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="quick-access-card" onClick={() => navigate(user ? "/my-bookings" : "/login")}>
            <div>
              <div className="quick-access-icon-bg">
                <i className="bi bi-person-circle text-danger fs-3"></i>
              </div>
              <h5 className="fw-bold text-white mb-2">{user ? "My Tickets" : "Sign In / Sign Up"}</h5>
              <p className="text-muted small mb-0">
                {user ? "Book tickets, manage bookings and view your check-ins." : "Book tickets, manage bookings and get exclusive offers."}
              </p>
            </div>
            <div className="quick-access-arrow">
              <i className="bi bi-arrow-right text-white"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Why MovieMitra Section */}
      <div className="text-center mb-4">
        <h3 className="fw-bold">Why <span className="text-danger">CineWill?</span></h3>
      </div>

      <div className="feature-strip row g-4 mb-5 mx-0 align-items-center">
        <div className="col-12 col-md-4 d-flex align-items-center gap-3">
          <div className="feature-item-icon">
            <i className="bi bi-arrow-left-right text-danger fs-4"></i>
          </div>
          <div>
            <h6 className="fw-bold mb-1">Ticket Exchange</h6>
            <p className="text-muted small mb-0" style={{ fontSize: "0.85rem" }}>Can't make it? Exchange your tickets easily with other users.</p>
          </div>
        </div>

        <div className="col-12 col-md-4 d-flex align-items-center gap-3 border-start border-secondary border-opacity-25 ps-md-4">
          <div className="feature-item-icon">
            <i className="bi bi-x-circle text-danger fs-4"></i>
          </div>
          <div>
            <h6 className="fw-bold mb-1">Partial Ticket Cancellation</h6>
            <p className="text-muted small mb-0" style={{ fontSize: "0.85rem" }}>Cancel part of your tickets and get partial refund conveniently.</p>
          </div>
        </div>

        <div className="col-12 col-md-4 d-flex align-items-center gap-3 border-start border-secondary border-opacity-25 ps-md-4">
          <div className="feature-item-icon">
            <i className="bi bi-lightning-charge-fill text-danger fs-4"></i>
          </div>
          <div>
            <h6 className="fw-bold mb-1">Easy Booking Experience</h6>
            <p className="text-muted small mb-0" style={{ fontSize: "0.85rem" }}>Simple, fast and secure booking process for a seamless experience.</p>
          </div>
        </div>
      </div>

      {/* Now Showing Section */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="fw-bold mb-0">Now <span className="text-danger">Showing</span></h2>
          <p className="text-muted small mb-0">
            {city ? `Currently playing in ${city}` : "Discover top movies playing near you"}
          </p>
        </div>
        <Link to="/movies" className="text-danger text-decoration-none fw-bold small d-flex align-items-center gap-1">
          View All Movies <i className="bi bi-arrow-right"></i>
        </Link>
      </div>

      {/* Carousel Wrapper */}
      <div className="carousel-wrapper mb-5">
        <button className="carousel-btn btn-prev" onClick={() => scrollCarousel("left")} aria-label="Previous Movies">
          <i className="bi bi-chevron-left"></i>
        </button>

        <div className="movie-carousel-container" ref={carouselRef}>
          {loading ? (
            <div className="d-flex justify-content-center align-items-center w-100 py-5">
              <div className="spinner-grow text-danger" role="status"></div>
            </div>
          ) : movies.length > 0 ? (
            movies.map((movie) => (
              <div key={movie.id} className="movie-carousel-card" onClick={() => navigate(`/movie/${movie.id}`)}>
                <img
                  src={
                    movie.posterUrl ||
                    movie.poster_url ||
                    "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2059&auto=format&fit=crop"
                  }
                  alt={movie.title}
                />
                <div className="p-3">
                  <h6 className="text-truncate fw-bold mb-1 text-white">{movie.title}</h6>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="badge bg-secondary bg-opacity-30 small text-muted">
                      {movie.genre ? movie.genre.split(",")[0] : "Movie"}
                    </span>
                    <span className="small text-warning fw-bold d-flex align-items-center gap-1">
                      <i className="bi bi-star-fill"></i>
                      {movie.imdbRating != null ? Number(movie.imdbRating).toFixed(1) : "8.5"}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-5 w-100 glass-morphism">
              <i className="bi bi-camera-reels display-4 text-muted opacity-25 mb-3"></i>
              <h5 className="text-muted">No movies found {city ? `in ${city}` : ""}.</h5>
              <button className="btn btn-outline-danger btn-sm mt-3 rounded-pill px-4" onClick={() => navigate("/select-city")}>
                Select Another City
              </button>
            </div>
          )}
        </div>

        <button className="carousel-btn btn-next" onClick={() => scrollCarousel("right")} aria-label="Next Movies">
          <i className="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>
  );
};

export default HomePage;
