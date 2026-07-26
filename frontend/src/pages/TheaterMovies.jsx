import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import API from "../services/api";

const TheaterMovies = () => {
  const { theaterId } = useParams();
  const [movies, setMovies] = useState([]);
  const [theater, setTheater] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        let currentTheater = null;
        const city = localStorage.getItem("selectedCity");
        
        // 1. Try selected city first (standard path)
        if (city) {
          try {
            const res = await API.get(`/movies/city/${city}/theaters`);
            currentTheater = res.data.find(t => t.id === parseInt(theaterId));
          } catch (e) {
            console.error(e);
          }
        }
        
        // 2. If not found, search all cities
        if (!currentTheater) {
          try {
            const citiesRes = await API.get("/movies/admin/cities");
            const cities = citiesRes.data || [];
            for (const c of cities) {
              try {
                const res = await API.get(`/movies/city/${c.name}/theaters`);
                const found = res.data.find(t => t.id === parseInt(theaterId));
                if (found) {
                  currentTheater = found;
                  break;
                }
              } catch (e) {
                // Ignore city fetch failure
              }
            }
          } catch (e) {
            console.error(e);
          }
        }

        // 3. Fallback to admin route
        if (!currentTheater) {
          try {
            const theatersRes = await API.get("/movies/admin/theaters");
            currentTheater = theatersRes.data.find(t => t.id === parseInt(theaterId));
          } catch (e) {
            console.error(e);
          }
        }

        setTheater(currentTheater);

        const { data } = await API.get(`/movies/theater/${theaterId}/movies`);
        // Ensure movies data is always an array; some back‑end responses return a single object when only one movie exists.
        const moviesArray = Array.isArray(data) ? data : (data ? [data] : []);
        setMovies(moviesArray);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [theaterId]);

  if (loading) return <div className="d-flex justify-content-center py-5"><div className="spinner-border text-danger"></div></div>;

  return (
    <div className="animate-fade-in px-2">
      <div className="glass-morphism p-4 mb-5 border-0">
        <p className="text-muted small mb-0"><i className="bi bi-geo-alt-fill me-1 text-danger"></i> {[theater?.name, theater?.address, theater?.city].filter(Boolean).join(', ')}</p>
      </div>

      <h4 className="mb-4 fw-bold d-flex align-items-center gap-2">
        <i className="bi bi-play-circle-fill text-danger"></i> Now Showing
      </h4>

      <div className="movie-grid">
        {movies.map(movie => (
          <div
            key={movie.id}
            className="glass-card rounded-4 overflow-hidden position-relative"
            onClick={() => navigate(`/movie/${movie.id}?theaterId=${theaterId}`)}
            style={{ cursor: 'pointer' }}
          >
            <div className="ratio ratio-2x3">
              <img
                src={movie.poster_url}
                className="img-fluid object-fit-cover"
                alt={movie.title}
                onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=500&auto=format&fit=crop"; }}
              />
            </div>
            <div className="p-3 bg-dark bg-opacity-75 backdrop-blur position-absolute bottom-0 w-100">
              <h6 className="fw-bold text-truncate mb-1">{movie.title}</h6>
              <p className="text-muted small mb-0">{movie.genre}</p>
            </div>
          </div>
        ))}
      </div>

      {movies.length === 0 && (
        <div className="text-center py-5 glass-morphism w-100 mt-4">
          <i className="bi bi-calendar-x display-1 text-muted opacity-25"></i>
          <p className="mt-4 fw-bold text-muted">No movies scheduled today.</p>
          <button onClick={() => navigate("/theaters")} className="btn btn-outline-danger btn-sm rounded-pill px-4 mt-2">Back to Theaters</button>
        </div>
      )}
    </div>
  );
};

export default TheaterMovies;
