import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import toast from 'react-hot-toast';

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await API.post("/auth/signup", { name, email, password });
      toast.success("Account created! Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="glass-morphism p-5 shadow-lg border-0 animate-fade-in" style={{ width: "450px" }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-1">Join <span className="text-danger">Us</span></h2>
          <p className="text-muted small">Create your account for personalized experiences</p>
        </div>
        
        <form onSubmit={handleSignup}>
          <div className="mb-3">
            <label className="form-label text-muted small fw-bold tracking-widest text-uppercase" style={{fontSize: '0.7rem'}}>Full Name</label>
            <input
              type="text"
              className="form-control bg-dark bg-opacity-25 text-white border-secondary border-opacity-25 py-3 rounded-4"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label text-muted small fw-bold tracking-widest text-uppercase" style={{fontSize: '0.7rem'}}>Email Address</label>
            <input
              type="email"
              className="form-control bg-dark bg-opacity-25 text-white border-secondary border-opacity-25 py-3 rounded-4"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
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
            Create Account
          </button>
        </form>
        
        <p className="text-center mt-5 mb-0 text-muted small">
          Already have an account? <Link to="/login" className="text-danger fw-bold text-decoration-none ms-1">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
