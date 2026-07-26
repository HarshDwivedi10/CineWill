import React from "react";
import { useNavigate } from "react-router-dom";
import CitySelector from "./CitySelector";

const Landing = () => {
  const navigate = useNavigate();

  const handleExplore = () => {
    // Ensure a city is selected before navigating to movies
    const city = localStorage.getItem("selectedCity");
    if (!city) {
      // If no city selected, redirect to city selector first
      navigate("/select-city");
    } else {
      navigate("/movies");
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center glass-morphism p-5" style={{background: "linear-gradient(135deg, #0d0d0d, #1a1a1a)"}}>
      <h1 className="display-4 fw-bold text-white mb-3" style={{letterSpacing: "-1px"}}>
        Welcome to <span className="text-danger">CineWill</span>
      </h1>
      <p className="lead text-muted mb-4 text-center" style={{maxWidth: "600px"}}>
        Your ultimate cinema companion. Browse movies, reserve seats, and enjoy a seamless booking experience.
      </p>
      <button className="btn btn-premium btn-lg" onClick={handleExplore}>
        Explore Movies
      </button>
      {/* Include city selector as an optional quick selection */}
      <div className="mt-5 w-100" style={{maxWidth: "400px"}}>
        <CitySelector />
      </div>
    </div>
  );
};

export default Landing;
