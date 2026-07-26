import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const CitySelector = () => {
  const [cities, setCities] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const { data } = await API.get("/movies/admin/cities");
        setCities(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCities();
  }, []);

  const selectCity = (city) => {
    localStorage.setItem("selectedCity", city);
    navigate("/movies");
  };

  return (
    <div className="container py-5 mt-5">
      <div className="text-center mb-5 animate-fade-in">
        <h1 className="fw-bold display-4 mb-3">Welcome to <span className="text-danger">CineWill</span></h1>
        <p className="text-muted fs-5">Please select your city to continue</p>
      </div>

      <div className="row g-4 justify-content-center animate-fade-in" style={{animationDelay: '0.2s'}}>
        {cities.map((city) => (
          <div key={city.id} className="col-6 col-md-3">
            <div 
              className="glass-morphism p-4 text-center cursor-pointer glass-card"
              onClick={() => selectCity(city.name)}
              style={{ cursor: 'pointer' }}
            >
              <div className="bg-danger bg-opacity-10 rounded-circle p-3 mb-3 d-inline-block">
                <i className="bi bi-geo-alt-fill text-danger fs-3"></i>
              </div>
              <h5 className="mb-0 fw-bold">{city.name}</h5>
            </div>
          </div>
        ))}
      </div>

      {cities.length === 0 && (
        <div className="text-center py-5 opacity-50">
          <div className="spinner-border text-danger" role="status"></div>
          <p className="mt-3">Loading cities...</p>
        </div>
      )}
    </div>
  );
};

export default CitySelector;
