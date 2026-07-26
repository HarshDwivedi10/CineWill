import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/auth/login", { email, password });
      localStorage.setItem("user", JSON.stringify(data));
      toast.success("Welcome back!");
      navigate("/select-city");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="glass-morphism p-5 shadow-lg border-0 animate-fade-in" style={{ width: "450px" }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-1">Welcome <span className="text-danger">Back</span></h2>
          <p className="text-muted small">Sign in to continue your cinematic journey</p>
        </div>
        
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="form-label text-muted small fw-bold tracking-widest text-uppercase" style={{fontSize: '0.7rem'}}>Email Address</label>
            <input
              type="email"
              className="form-control bg-dark bg-opacity-25 text-white border-secondary border-opacity-25 py-3 rounded-4"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label text-muted small fw-bold tracking-widest text-uppercase" style={{fontSize: '0.7rem'}}>Password</label>
            <input
              type="password"
              className="form-control bg-dark bg-opacity-25 text-white border-secondary border-opacity-25 py-3 rounded-4"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-premium w-100 py-3 mt-2 shadow-lg">
            Sign In
          </button>
        </form>
        
        <p className="text-center mt-5 mb-0 text-muted small">
          New to CineWill? <Link to="/signup" className="text-danger fw-bold text-decoration-none ms-1">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
