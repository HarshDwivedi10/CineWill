import React, { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";
import toast from "react-hot-toast";

const MovieDetails = () => {
  const { id } = useParams();
  const city = localStorage.getItem("selectedCity");

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  // Build a 7-day date strip starting from today
  const buildDates = () => {
    const dates = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      dates.push(d);
    }
    return dates;
  };
  const dates = buildDates();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [movieRes, showsRes] = await Promise.all([
          API.get(`/movies/${id}`),
          API.get(`/movies/${id}/shows`),
        ]);

        const queryParams = new URLSearchParams(location.search);
        const theaterId = queryParams.get("theaterId");

        let fetchedShows = showsRes.data;

        if (theaterId) {
          fetchedShows = fetchedShows.filter(
            (s) => Number(s.theater_id) === Number(theaterId)
          );
        } else if (city) {
          fetchedShows = fetchedShows.filter(
            (s) => s.city?.toLowerCase() === city.toLowerCase()
          );
        }

        setMovie(movieRes.data);
        setShows(fetchedShows);

        if (fetchedShows.length > 0) {
          // Set default selected date to the first show's date
          const firstDate = new Date(fetchedShows[0].show_time)
            .toISOString()
            .split("T")[0];
          setSelectedDate(firstDate);
        } else {
          // Default to today
          setSelectedDate(new Date().toISOString().split("T")[0]);
        }
      } catch (err) {
        console.error("Error loading movie details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, city, location.search]);

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFullDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Filter shows for the selected date
  const showsForDate = shows.filter((s) => {
    const showDate = new Date(s.show_time).toISOString().split("T")[0];
    return showDate === selectedDate;
  });

  // Dates that have shows (for highlighting active dates)
  const datesWithShows = new Set(
    shows.map((s) => new Date(s.show_time).toISOString().split("T")[0])
  );

  // Group shows for selected date by theater
  const theaterGroups = Array.from(
    new Set(showsForDate.map((s) => s.theater_name))
  ).map((theaterName) => ({
    theaterName,
    address: showsForDate.find((s) => s.theater_name === theaterName)?.address,
    shows: showsForDate.filter((s) => s.theater_name === theaterName),
  }));

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-danger"></div>
      </div>
    );
  }

  if (!movie) {
    return <div className="text-center py-5">Movie not found</div>;
  }

  const rating = movie.imdbRating != null ? Number(movie.imdbRating).toFixed(1) : null;

  return (
    <div className="animate-fade-in pb-5">
      {/* ── Back button ── */}
      <button
        className="btn btn-link text-muted p-0 mb-3 d-flex align-items-center gap-1 small"
        onClick={() => navigate(-1)}
      >
        <i className="bi bi-chevron-left"></i> Back
      </button>

      {/* ── Movie Hero Card ── */}
      <div
        className="glass-morphism border-0 rounded-4 p-4 mb-4"
        style={{ background: "rgba(255,255,255,0.04)" }}
      >
        <div className="d-flex gap-4 align-items-center">
          {/* Poster */}
          <div
            className="flex-shrink-0 rounded-3 overflow-hidden shadow-lg"
            style={{ width: 120, height: 160 }}
          >
            <img
              src={movie.poster_url}
              alt={movie.title}
              className="w-100 h-100 object-fit-cover"
              onError={(e) => {
                e.target.src =
                  "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=500&auto=format&fit=crop";
              }}
            />
          </div>

          {/* Info */}
          <div className="flex-grow-1">
            <h2 className="fw-bold mb-2">{movie.title}</h2>

            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              {/* Duration badge */}
              <span
                className="badge d-flex align-items-center gap-1 px-3 py-2"
                style={{
                  background: "rgba(220,53,69,0.2)",
                  color: "#ff6b7a",
                  border: "1px solid rgba(220,53,69,0.35)",
                  borderRadius: 20,
                  fontSize: "0.78rem",
                }}
              >
                <i className="bi bi-clock"></i> {movie.duration}
              </span>

              {/* Genre badges */}
              {movie.genre?.split(",").map((g) => (
                <span
                  key={g.trim()}
                  className="badge px-3 py-2"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    color: "#ccc",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 20,
                    fontSize: "0.78rem",
                  }}
                >
                  {g.trim()}
                </span>
              ))}

              {/* IMDb Rating */}
              {rating && (
                <span
                  className="d-flex align-items-center gap-1 fw-bold"
                  style={{ color: "#f5c518", fontSize: "0.9rem" }}
                >
                  <i className="bi bi-star-fill"></i>
                  {rating}
                  <span
                    className="fw-normal text-muted"
                    style={{ fontSize: "0.75rem" }}
                  >
                    /10 IMDb
                  </span>
                </span>
              )}
            </div>

            <p
              className="text-muted mb-0 small"
              style={{ lineHeight: 1.7, maxWidth: 600 }}
            >
              {movie.description}
            </p>
          </div>
        </div>
      </div>

      {/* ── Date Strip ── */}
      <div
        className="glass-morphism border-0 rounded-4 px-4 py-3 mb-4 d-flex align-items-center gap-3 overflow-auto"
        style={{ background: "rgba(255,255,255,0.04)" }}
      >
        {dates.map((d) => {
          const iso = d.toISOString().split("T")[0];
          const isActive = iso === selectedDate;
          const hasShows = datesWithShows.has(iso);
          const dayName = d
            .toLocaleDateString("en-US", { weekday: "short" })
            .toUpperCase();
          const dayNum = d.getDate();
          const month = d
            .toLocaleDateString("en-US", { month: "short" })
            .toUpperCase();

          return (
            <button
              key={iso}
              onClick={() => setSelectedDate(iso)}
              className="border-0 rounded-3 d-flex flex-column align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 64,
                height: 72,
                cursor: hasShows ? "pointer" : "default",
                background: isActive
                  ? "#e41c30"
                  : hasShows
                  ? "rgba(255,255,255,0.07)"
                  : "rgba(255,255,255,0.03)",
                color: isActive ? "#fff" : hasShows ? "#fff" : "#555",
                transition: "all 0.2s",
              }}
            >
              <span style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: 1 }}>
                {dayName}
              </span>
              <span style={{ fontSize: "1.5rem", fontWeight: 800, lineHeight: 1.1 }}>
                {dayNum}
              </span>
              <span style={{ fontSize: "0.65rem", fontWeight: 600, letterSpacing: 1 }}>
                {month}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Shows for Selected Date ── */}
      {theaterGroups.length > 0 ? (
        <div className="d-grid gap-3">
          {theaterGroups.map(({ theaterName, address, shows: tShows }) => (
            <div
              key={theaterName}
              className="glass-morphism border-0 rounded-4 p-4"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              {/* Theater header */}
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{
                    width: 42,
                    height: 42,
                    background: "rgba(220,53,69,0.15)",
                    color: "#e41c30",
                  }}
                >
                  <i className="bi bi-building fs-5"></i>
                </div>
                <div>
                  <div className="fw-bold" style={{ fontSize: "1rem" }}>
                    {theaterName}
                  </div>
                  <div className="d-flex align-items-center gap-3 mt-1">
                    <span
                      className="small d-flex align-items-center gap-1"
                      style={{ color: "#27ae60", fontSize: "0.75rem" }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          background: "#27ae60",
                          borderRadius: 2,
                          display: "inline-block",
                        }}
                      ></span>
                      M-Ticket
                    </span>
                    <span
                      className="small d-flex align-items-center gap-1"
                      style={{ color: "#f39c12", fontSize: "0.75rem" }}
                    >
                      <i className="bi bi-cup-straw"></i> Food &amp; Beverage
                    </span>
                  </div>
                </div>
              </div>

              {/* Show time buttons */}
              <div className="d-flex flex-wrap gap-3">
                {tShows.map((show) => (
                  <button
                    key={show.id}
                    onClick={() => {
                      const currentUser = JSON.parse(localStorage.getItem("user"));
                      if (!currentUser || !currentUser.token) {
                        toast.error("Please login to book seats");
                        navigate("/login");
                        return;
                      }
                      navigate(`/book/${show.id}`);
                    }}
                    className="border rounded-3 d-flex flex-column align-items-center justify-content-center"
                    style={{
                      width: 110,
                      height: 68,
                      background: "transparent",
                      borderColor: "rgba(255,255,255,0.18) !important",
                      border: "1.5px solid rgba(255,255,255,0.18)",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      color: "#fff",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = "1.5px solid #27ae60";
                      e.currentTarget.style.background = "rgba(39,174,96,0.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = "1.5px solid rgba(255,255,255,0.18)";
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span className="fw-bold" style={{ fontSize: "1rem" }}>
                      {formatTime(show.show_time)}
                    </span>
                    <span className="text-muted" style={{ fontSize: "0.72rem" }}>
                      {formatFullDate(show.show_time)}
                    </span>
                    <span
                      style={{ fontSize: "0.62rem", color: "#27ae60", marginTop: 2 }}
                    >
                      Cancellation available
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="glass-morphism border-0 rounded-4 p-5 text-center"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <i className="bi bi-calendar-x display-3 text-muted opacity-25"></i>
          <h5 className="mt-3 text-muted fw-bold">No shows on this date</h5>
          <p className="small text-muted mb-0">
            Try selecting a different date above
          </p>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;