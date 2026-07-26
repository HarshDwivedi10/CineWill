import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';
import API from "../services/api";

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showId, seatNumbers, totalAmount, movieTitle, theater, time } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState("Razorpay");
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1); 

  useEffect(() => {
    if (!showId || !seatNumbers) {
      navigate("/select-city");
    }
  }, [showId, seatNumbers, navigate]);

  const handlePayment = async () => {
    setIsProcessing(true);
    setStep(2);

    // Simulate payment gateway delay
    setTimeout(async () => {
      try {
        await API.post("/booking/book", {
          show_id: showId,
          seat_numbers: seatNumbers,
          payment_method: paymentMethod
        });
        toast.success("Booking Confirmed!");
        setStep(3);
        setTimeout(() => {
          navigate("/my-bookings");
        }, 2000);
      } catch (err) {
        toast.error(err.response?.data?.message || "Payment failed");
        setStep(1);
        setIsProcessing(false);
      }
    }, 2000);
  };

  if (step === 2) {
    return (
      <div className="container py-5 text-center min-vh-100 d-flex align-items-center justify-content-center animate-fade-in">
        <div className="glass-morphism p-5 border-0 shadow-lg" style={{maxWidth: '500px'}}>
           <div className="spinner-grow text-danger mb-4" style={{width: '3rem', height: '3rem'}} role="status"></div>
           <h3 className="fw-bold">Processing Secure Payment</h3>
           <p className="text-muted small">Please do not close this window or refresh the page.</p>
           <div className="mt-4 p-3 rounded-3" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <small className="text-muted d-block mb-1">BOOKING SEATS</small>
              <div className="fw-bold text-main">{seatNumbers?.join(", ")}</div>
           </div>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="container py-5 text-center min-vh-100 d-flex align-items-center justify-content-center animate-fade-in">
        <div className="glass-morphism p-5 border-0 shadow-lg bg-success bg-opacity-10" style={{maxWidth: '500px'}}>
          <div className="bg-success rounded-circle d-inline-flex p-3 mb-4">
            <i className="bi bi-check-lg display-4 text-white"></i>
          </div>
          <h2 className="fw-bold text-success">Booking Confirmed!</h2>
          <p className="opacity-75">Enjoy your movie at {theater}. Your tickets are ready!</p>
          <div className="mt-3">
            <span className="spinner-border spinner-border-sm text-success me-2"></span>
            <small className="text-success">Redirecting to your tickets...</small>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="glass-morphism p-4 border-0 shadow-lg">
            <h2 className="fw-bold mb-4">Final <span className="text-danger">Payment</span></h2>
            
        <div className="bg-dark p-4 rounded-4 mb-4 border border-secondary border-opacity-25">
        <h5 className="fw-bold mb-1 text-white">{movieTitle}</h5>
        <p className="text-light opacity-75 small mb-3">{theater} • {time}</p>
              
              <div className="d-flex justify-content-between align-items-center border-top border-secondary border-opacity-10 pt-3">
                 <div className="d-flex flex-wrap gap-1 col-7">
                    {seatNumbers?.map(s => <span key={s} className="badge bg-secondary bg-opacity-25 small">{s}</span>)}
                 </div>
                 <h3 className="mb-0 fw-bold text-danger">₹{totalAmount}</h3>
              </div>
            </div>

            <div className="mb-4">
               <label className="fw-bold small text-muted mb-3 text-uppercase tracking-widest">Select Payment Method</label>
               <div 
                 className={`p-3 rounded-4 mb-3 d-flex align-items-center transition-all ${paymentMethod === 'Razorpay' ? 'bg-danger bg-opacity-10 border border-danger' : 'bg-white bg-opacity-5 border border-transparent'}`}
                 onClick={() => setPaymentMethod('Razorpay')}
                 style={{cursor: 'pointer'}}
               >
                  <div className={`rounded-circle me-3 d-flex align-items-center justify-content-center ${paymentMethod === 'Razorpay' ? 'bg-danger' : 'bg-secondary'}`} style={{width: '20px', height: '20px'}}>
                    {paymentMethod === 'Razorpay' && <i className="bi bi-check text-white small"></i>}
                  </div>
                  <i className="bi bi-credit-card me-3 fs-4 text-danger"></i>
                  <span className="fw-bold">Razorpay Secure</span>
               </div>
               <div 
                 className={`p-3 rounded-4 mb-3 d-flex align-items-center opacity-50`}
                 style={{cursor: 'not-allowed'}}
               >
                  <div className="rounded-circle me-3 bg-secondary" style={{width: '20px', height: '20px'}}></div>
                  <i className="bi bi-wallet2 me-3 fs-4 text-muted"></i>
                  <span className="fw-bold">Wallet / UPI (Offline)</span>
               </div>
            </div>

            <button className="btn btn-premium w-100 py-3 fw-bold fs-5 shadow mt-2" onClick={handlePayment}>
              Confirm & Pay ₹{totalAmount}
            </button>
            <p className="text-center text-muted small mt-4 opacity-50">By proceeding, you agree to our Terms of Service</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
