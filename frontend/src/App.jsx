import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import HomePage from "./pages/HomePage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MovieDetails from "./pages/MovieDetails";
import SeatSelection from "./pages/SeatSelection";
import Payment from "./pages/Payment";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";
import Exchange from "./pages/Exchange";
import CitySelector from "./pages/CitySelector";
import TheaterList from "./pages/TheaterList";
import TheaterMovies from "./pages/TheaterMovies";
import { Toaster } from 'react-hot-toast';

const ProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }
  if (user.user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return children;
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));
  const city = localStorage.getItem("selectedCity");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg glass-morphism sticky-top m-3 py-2 px-4 border-0">
      <div className="container-fluid">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <div className="bg-danger rounded-circle p-2 d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px'}}>
            <i className="bi bi-play-fill text-white fs-4"></i>
          </div>
          <span className="fw-bold fs-4 tracking-tight text-white" style={{letterSpacing: '-1px'}}>Cine<span style={{ color: '#F84464' }}>Will</span></span>
        </Link>

        <button className="navbar-toggler border-0 text-white" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <i className="bi bi-list fs-2"></i>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center gap-3 mt-3 mt-lg-0">
            <li className="nav-item">
              <Link className={`nav-link ${location.pathname === '/' ? 'text-danger fw-bold' : 'text-main'}`} to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link to="/select-city" className="nav-link text-main d-flex align-items-center gap-1 opacity-75">
                <i className="bi bi-geo-alt-fill text-danger"></i> {city || "Select City"}
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${location.pathname === '/movies' ? 'text-danger fw-bold' : 'text-main'}`} to="/movies">Movies</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${location.pathname === '/theaters' ? 'text-danger fw-bold' : 'text-main'}`} to="/theaters">Theaters</Link>
            </li>
            
            {user ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-main" to="/my-bookings">My Tickets</Link>
                </li>
               {user?.user?.role === 'admin' && (
                  <li className="nav-item">
                    <Link className="btn btn-outline-danger btn-sm px-3 rounded-pill" to="/admin">Admin Panel</Link>
                  </li>
                )}
                <li className="nav-item ms-lg-2">
                  <div className="dropdown">
                    <button className="btn d-flex align-items-center gap-2 text-main border-0 bg-transparent" type="button" data-bs-toggle="dropdown">
                      <img 
                        src={user?.user?.role === 'admin' 
                          ? "https://api.dicebear.com/7.x/avataaars/svg?seed=Garrett" 
                          : "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} 
                        alt="profile" 
                        className="rounded-circle object-fit-cover" 
                        style={{width: '32px', height: '32px', border: '1.5px solid rgba(255,255,255,0.2)'}} 
                      />
                      <span>Hi, {user?.user?.name?.split(' ')[0] || 'User'}</span>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end glass-morphism border-0 mt-2">
                      <li><button className="dropdown-item text-danger fw-bold" onClick={handleLogout}>Logout</button></li>
                    </ul>
                  </div>
                </li>
              </>
            ) : (
              <li className="nav-item ms-lg-3">
                <Link className="btn btn-premium rounded-pill px-4" to="/login">Sign In</Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

const App = () => {
  return (
    <Router>
      <Toaster position="top-center" reverseOrder={false} />
      <div className="min-vh-100 d-flex flex-column">
        <Navbar />
        <main className="flex-grow-1 container py-4">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/select-city" element={<CitySelector />} />
            <Route path="/movies" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/movie/:id" element={<MovieDetails />} />
            
            {/* Protected user routes */}
            <Route path="/book/:showId" element={<ProtectedRoute><SeatSelection /></ProtectedRoute>} />
            <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
            <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
            <Route path="/exchange/:bookingGroupId" element={<ProtectedRoute><Exchange /></ProtectedRoute>} />
            
            {/* Protected admin-only routes */}
            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            
            <Route path="/theaters" element={<TheaterList />} />
            <Route path="/theater/:theaterId" element={<TheaterMovies />} />
          </Routes>
        </main>
        
        <footer className="py-5 mt-5 border-top border-secondary text-center opacity-50">
          <p className="small mb-0">© 2026 CineWill. Built for the ultimate cinema experience.</p>
        </footer>
      </div>
    </Router>
  );
};

export default App;
