import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

const TheaterList = () => {
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const city = localStorage.getItem("selectedCity");
  const navigate = useNavigate();

  useEffect(() => {
    if (!city) {
      navigate("/select-city");
      return;
    }

    const fetchTheaters = async () => {
      try {
        const { data } = await API.get(`/movies/city/${city}/theaters`);
        setTheaters(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTheaters();
  }, [city, navigate]);

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-danger"></div>
    </div>
  );

  return (
    <div className="animate-fade-in px-2">
      <div className="d-flex justify-content-between align-items-end mb-5 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">Theaters in <span className="text-danger">{city}</span></h2>
          <p className="text-muted small mb-0">Browse cinemas near you</p>
        </div>
        <button onClick={() => navigate("/select-city")} className="btn btn-outline-secondary btn-sm rounded-pill px-3 text-white border-opacity-25">
          <i className="bi bi-geo-alt me-1"></i> Change City
        </button>
      </div>

      <div className="row g-4">
        {theaters.length > 0 ? (
          theaters.map(theater => (
            <div key={theater.id} className="col-md-6 col-lg-4">
              <div className="glass-morphism h-100 p-4 glass-card border-0 d-flex flex-column">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-danger bg-opacity-10 p-3 rounded-3 me-3">
                    <i className="bi bi-building fs-4 text-danger"></i>
                  </div>
                  <h5 className="fw-bold mb-0">{theater.name}</h5>
                </div>
                <p className="text-muted small mb-4 flex-grow-1">
                  <i className="bi bi-geo-alt me-1 text-danger"></i> {theater.address}
                </p>
                <Link to={`/theater/${theater.id}`} className="btn btn-premium w-100">
                  View Movies
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-5 glass-morphism w-100">
            <i className="bi bi-search display-1 text-muted opacity-25"></i>
            <h4 className="mt-4 text-muted">No theaters found</h4>
            <p className="small text-muted">We haven't expanded to {city} yet!</p>
            <button onClick={() => navigate("/select-city")} className="btn btn-outline-danger mt-2 rounded-pill px-4">Switch City</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TheaterList;
