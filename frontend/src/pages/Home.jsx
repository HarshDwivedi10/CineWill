import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  const city = localStorage.getItem("selectedCity");
  const navigate = useNavigate();

  useEffect(() => {
    if (!city) {
      navigate("/select-city");
      return;
    }

    const fetchMovies = async () => {
      try {
        const { data } = await API.get(`/movies/city/${city}/movies`);

        console.log("MOVIES API RESPONSE:", data);
        console.log("IS ARRAY:", Array.isArray(data));
        console.log("MOVIE COUNT:", data?.length);

        setMovies(data || []);
      } catch (err) {
        console.error("MOVIE FETCH ERROR:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [city, navigate]);

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "60vh" }}
      >
        <div className="spinner-grow text-danger" role="status"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-content-between align-items-end mb-4 px-2">
        <div>
          <h2 className="fw-bold mb-0">
            Recommended Movies ({movies.length})
          </h2>
          <p className="text-muted small">
            Handpicked for you in {city}
          </p>
        </div>

        <button className="btn btn-link text-danger text-decoration-none fw-bold small">
          See All <i className="bi bi-chevron-right"></i>
        </button>
      </div>

      <div className="movie-grid">
        {movies.map((movie) => (
          <div
            key={movie.id}
            className="glass-card rounded-4 overflow-hidden position-relative animate-fade-in"
            onClick={() => navigate(`/movie/${movie.id}`)}
            style={{ cursor: "pointer" }}
          >
            <div className="ratio ratio-2x3">
              <img
                src={
                  movie.poster_url ||
                  movie.posterUrl ||
                  "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2059&auto=format&fit=crop"
                }
                alt={movie.title}
                className="img-fluid object-fit-cover"
              />
            </div>

            <div className="p-3 bg-dark bg-opacity-75 backdrop-blur position-absolute bottom-0 w-100">
              <h6 className="text-truncate mb-1 fw-bold">
                {movie.title}
              </h6>

              <div className="d-flex justify-content-between align-items-center">
                <span className="badge bg-secondary bg-opacity-50 small">
                  {movie.genre
                    ? movie.genre.split(",")[0]
                    : "Movie"}
                </span>

                <span className="small text-warning fw-bold">
                  <i className="bi bi-star-fill me-1"></i>
                  {movie.imdbRating != null ? Number(movie.imdbRating).toFixed(1) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {movies.length === 0 && (
        <div className="text-center py-5 glass-morphism mt-4">
          <i className="bi bi-camera-reels display-1 text-muted opacity-25"></i>

          <h4 className="mt-3 text-muted">
            No movies found in {city}
          </h4>

          <p className="small text-muted">
            Try switching to a different city
          </p>

          <button
            className="btn btn-outline-danger mt-2 rounded-pill px-4"
            onClick={() => navigate("/select-city")}
          >
            Change City
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;