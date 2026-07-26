import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';
import API from "../services/api";

const SeatSelection = () => {
  const { showId } = useParams();
  const [seats, setSeats] = useState([]);
  const [showInfo, setShowInfo] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [seatsRes, showRes] = await Promise.all([
          API.get(`/movies/shows/${showId}/seats`),
          API.get(`/movies/shows/${showId}`)
        ]);
        setSeats(seatsRes.data);
        setShowInfo(showRes.data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load layout");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [showId]);

  const toggleSeat = (seat, seatNum) => {
    if (!seat) return;
    if (seat.is_booked) return;
    if (selectedSeats.find(s => s.id === seat.id)) {
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= 10) {
        toast.error("Max 10 seats allowed per booking");
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const rows = [
    { name: 'S', price: showInfo?.frontPrice ?? 380, label: 'FRONT' },
    { name: 'R', price: showInfo?.frontPrice ?? 380, label: '' },
    { name: 'Q', price: showInfo?.middlePrice ?? 260, label: 'Middle' },
    { name: 'P', price: showInfo?.middlePrice ?? 260, label: '' },
    { name: 'N', price: showInfo?.middlePrice ?? 260, label: '' },
    { name: 'M', price: showInfo?.middlePrice ?? 260, label: '' },
    { name: 'L', price: showInfo?.middlePrice ?? 260, label: '' },
    { name: 'K', price: showInfo?.balconyPrice ?? 310, label: 'RECLINER' },
  ];

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-danger"></div>
    </div>
  );

  return (
    <div className="animate-fade-in pb-5">
      {/* Header */}
      <div className="glass-morphism p-3 mb-4 d-flex align-items-center gap-3">
        <button className="btn btn-link text-main p-0" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left fs-4"></i>
        </button>
        <div>
          <h5 className="mb-0 fw-bold">{showInfo?.movie_title}</h5>
          <small className="text-muted">{showInfo?.theater_name} | {formatTime(showInfo?.show_time)}</small>
        </div>
      </div>

      {/* Cinema Screen */}
      <div className="text-center mb-5">
        <div className="screen-glow mx-auto" style={{maxWidth: '600px'}}></div>
        <small className="text-muted tracking-widest opacity-50">SCREEN THIS WAY</small>
      </div>

      {/* Seat Layout */}
      <div className="container-fluid overflow-auto pb-4">
        <div className="d-flex flex-column align-items-center min-width-fit-content">
          {rows.map((row) => (
            <React.Fragment key={row.name}>
              {row.label && (
                <div className="w-100 text-start pt-4 pb-2 mt-2 opacity-50" style={{maxWidth: '850px'}}>
                  <small className="fw-bold" style={{fontSize: '0.7rem', letterSpacing: '1px'}}>₹{row.price} {row.label}</small>
                </div>
              )}
              <div className="d-flex align-items-center mb-2 gap-3">
                <div className="text-muted small fw-bold" style={{width: '20px'}}>{row.name}</div>
                
                <div className="d-flex gap-1">
                  {[...Array(26)].map((_, i) => {
                    const seatNum = `${row.name}${i + 1}`;
                    const seat = seats.find(s => s.seat_number === seatNum);
                    const isSelected = selectedSeats.find(s => s.id === seat?.id);
                    
                    // Add spacer after 13 seats for aisle
                    return (
                      <React.Fragment key={seatNum}>
                        {i === 13 && <div style={{width: '30px'}}></div>}
                        <div
                          className={`seat-premium ${seat?.is_booked ? 'sold' : isSelected ? 'selected' : 'available'}`}
                          onClick={() => toggleSeat(seat, seatNum)}
                        >
                          {i + 1}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="d-flex justify-content-center gap-4 py-4 mt-5 opacity-75">
        <div className="d-flex align-items-center gap-2"><div className="seat-premium available" style={{width: '16px', height: '16px'}}></div> <small>Available</small></div>
        <div className="d-flex align-items-center gap-2"><div className="seat-premium selected" style={{width: '16px', height: '16px'}}></div> <small>Selected</small></div>
        <div className="d-flex align-items-center gap-2"><div className="seat-premium sold" style={{width: '16px', height: '16px'}}></div> <small>Sold</small></div>
      </div>

      {/* Booking Bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed-bottom glass-morphism m-3 p-3 animate-fade-in shadow-lg border-0" style={{zIndex: 1000}}>
          <div className="container d-flex justify-content-between align-items-center">
            <div>
              <p className="text-muted small mb-0">{selectedSeats.length} Seats Selected</p>
              <h4 className="fw-bold mb-0 text-main">
                  ₹{selectedSeats.reduce((acc, s) => {
                    const row = s.seat_number[0];
                    const price = row === 'S' || row === 'R' ? (showInfo?.frontPrice ?? 380) : row === 'K' ? (showInfo?.balconyPrice ?? 310) : (showInfo?.middlePrice ?? 260);
                    return acc + price;
                  }, 0)}
              </h4>
            </div>
            <button 
              className="btn btn-premium btn-lg px-5"
              onClick={() => navigate("/payment", {
                state: {
                  showId,
                  seatNumbers: selectedSeats.map(s => s.seat_number),
                  totalAmount: selectedSeats.reduce((acc, s) => {
                    const row = s.seat_number[0];
                    const price = row === 'S' || row === 'R' ? (showInfo?.frontPrice ?? 380) : row === 'K' ? (showInfo?.balconyPrice ?? 310) : (showInfo?.middlePrice ?? 260);
                    return acc + price;
                  }, 0),
                  movieTitle: showInfo.movie_title,
                  theater: showInfo.theater_name,
                  time: formatTime(showInfo.show_time)
                }
              })}
            >
              Confirm Booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatSelection;