import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import toast from "react-hot-toast";

const Exchange = () => {
  const { bookingGroupId } = useParams();
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState("");
  const [shows, setShows] = useState([]);
  const [selectedShow, setSelectedShow] = useState("");
  const [showInfo, setShowInfo] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [originalBooking, setOriginalBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  const city = localStorage.getItem("selectedCity");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: allBookings } = await API.get("/booking/my-bookings");

        const group = allBookings.filter(
          (b) =>
            b.booking_group_id === bookingGroupId ||
            (!b.booking_group_id && b.id.toString() === bookingGroupId)
        );

        if (group.length === 0) {
          toast.error("Booking not found");
          navigate("/my-bookings");
          return;
        }

        const totalOriginalAmount = group.reduce(
          (sum, b) => sum + parseFloat(b.amount),
          0
        );

        setOriginalBooking({
          count: group.length,
          amount: totalOriginalAmount,
          movie: group[0].movie_title,
          theater: group[0].theater_name,
        });

        const { data: moviesData } = await API.get(`/movies/city/${city}/movies`);
        setMovies(moviesData);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load exchange data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [bookingGroupId, city, navigate]);

  const formatShowDateTime = (dateString) => {
    const d = new Date(dateString);

    return (
      d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) +
      " • " +
      d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  const handleMovieChange = async (movieId) => {
    setSelectedMovie(movieId);
    setSelectedShow("");
    setSelectedSeats([]);
    setShowInfo(null);

    try {
      const { data } = await API.get(`/movies/${movieId}/shows`);
      setShows(data);
    } catch (err) {
      toast.error("Failed to fetch shows");
    }
  };

  const handleShowChange = async (showId) => {
    setSelectedShow(showId);
    setSelectedSeats([]);

    try {
      const [seatsRes, showRes] = await Promise.all([
        API.get(`/movies/shows/${showId}/seats`),
        API.get(`/movies/shows/${showId}`),
      ]);

      setSeats(seatsRes.data);
      setShowInfo(showRes.data);
    } catch (err) {
      toast.error("Failed to load show details");
    }
  };

  const toggleSeat = (seat) => {
    if (!seat || seat.is_booked) return;

    if (selectedSeats.find((s) => s.id === seat.id)) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= originalBooking.count) {
        toast.error(`You can only select ${originalBooking.count} seats`);
        return;
      }

      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleExchange = async () => {
    if (selectedSeats.length !== originalBooking.count) {
      toast.error(`Please select exactly ${originalBooking.count} seats`);
      return;
    }

    setProcessing(true);

    try {
      const { data } = await API.post("/booking/exchange", {
        bookingGroupId,
        newShowId: selectedShow,
        newSeatNumbers: selectedSeats.map((s) => s.seat_number),
      });

      toast.success("Ticket Exchanged Successfully!");

      if (data.adjustment > 0) {
        toast(`Extra Payment of ₹${data.adjustment} processed`, { icon: "💳" });
      } else if (data.adjustment < 0) {
        toast(`Refund of ₹${Math.abs(data.adjustment)} initiated`, {
          icon: "💰",
        });
      }

      navigate("/my-bookings");
    } catch (err) {
      toast.error(err.response?.data?.message || "Exchange failed");
    } finally {
      setProcessing(false);
    }
  };

  const rows = [
    { name: "S", price: 380, label: "RECLINER" },
    { name: "R", price: 380, label: "" },
    { name: "Q", price: 260, label: "PRIME" },
    { name: "P", price: 260, label: "" },
    { name: "N", price: 260, label: "" },
    { name: "M", price: 260, label: "" },
    { name: "L", price: 260, label: "" },
    { name: "K", price: 310, label: "EXTRA LEGROOM" },
  ];

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger"></div>
      </div>
    );

  const currentTotal = selectedSeats.length * (showInfo?.price || 0);
  const adjustment = currentTotal - (originalBooking?.amount || 0);

  return (
    <div className="animate-fade-in pb-5">
      <div className="glass-morphism p-4 mb-4 border-0">
        <h3 className="fw-bold mb-1">
          Exchange <span className="text-danger">Ticket</span>
        </h3>
        <p className="text-muted small mb-0">
          Original: {originalBooking?.count} seats for {originalBooking?.movie}
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="glass-morphism p-4 h-100 border-0">
            <h5 className="fw-bold mb-4">
              <span className="text-danger me-2">01</span> Select Movie
            </h5>

            <div className="mb-4">
              <select
                className="form-select bg-dark text-white border-secondary rounded-3 p-2"
                value={selectedMovie}
                onChange={(e) => handleMovieChange(e.target.value)}
              >
                <option value="">Choose a movie...</option>
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedMovie && (
              <div className="animate-fade-in">
                <h5 className="fw-bold mb-4 mt-5">
                  <span className="text-danger me-2">02</span> Select Timing
                </h5>

                <div className="d-grid gap-2">
                  {shows.map((s) => (
                    <button
                      key={s.id}
                      className={`btn text-start p-3 rounded-3 transition-all ${
                        selectedShow === s.id
                          ? "btn-danger"
                          : "btn-outline-secondary text-white"
                      }`}
                      onClick={() => handleShowChange(s.id)}
                    >
                      <div className="fw-bold">
                        {formatShowDateTime(s.show_time)}
                      </div>

                      <small className="opacity-75">
                        {s.theater_name} • ₹{s.price || s.frontPrice}
                      </small>
                    </button>
                  ))}

                  {shows.length === 0 && (
                    <p className="text-muted small">
                      No shows available for this movie.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-8">
          <div className="glass-morphism p-4 h-100 border-0 text-center">
            {!selectedShow ? (
              <div className="d-flex flex-column align-items-center justify-content-center h-100 opacity-25 py-5">
                <i className="bi bi-grid-3x3-gap display-1"></i>
                <p className="mt-3 fs-5">Select a show to pick seats</p>
              </div>
            ) : (
              <div className="animate-fade-in">
                <h5 className="fw-bold mb-5 text-start">
                  <span className="text-danger me-2">03</span> Select{" "}
                  {originalBooking?.count} Seats
                </h5>

                <div
                  className="screen-glow mx-auto mb-4"
                  style={{ maxWidth: "400px" }}
                ></div>

                <div className="overflow-auto pb-4" style={{ maxHeight: "400px" }}>
                  <div className="d-flex flex-column align-items-center min-width-fit-content scale-75">
                    {rows.map((row) => (
                      <div
                        key={row.name}
                        className="d-flex align-items-center mb-2 gap-2"
                      >
                        <div
                          className="text-muted small fw-bold"
                          style={{ width: "20px" }}
                        >
                          {row.name}
                        </div>

                        <div className="d-flex gap-1">
                          {[...Array(26)].map((_, i) => {
                            const seatNum = `${row.name}${i + 1}`;
                            const seat = seats.find(
                              (s) => s.seat_number === seatNum
                            );
                            const isSelected = selectedSeats.find(
                              (s) => s.id === seat?.id
                            );

                            return (
                              <React.Fragment key={seatNum}>
                                {i === 13 && <div style={{ width: "20px" }}></div>}

                                <div
                                  className={`seat-premium ${
                                    seat?.is_booked
                                      ? "sold"
                                      : isSelected
                                      ? "selected"
                                      : "available"
                                  }`}
                                  onClick={() => toggleSeat(seat)}
                                  style={{
                                    width: "24px",
                                    height: "24px",
                                    fontSize: "0.6rem",
                                  }}
                                >
                                  {i + 1}
                                </div>
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-top border-secondary border-opacity-25">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-start">
                      <p className="small text-muted mb-0">
                        Original Price: ₹{originalBooking?.amount}
                      </p>
                      <p className="small text-muted mb-1">
                        New Price: ₹{currentTotal}
                      </p>
                      <h5
                        className={`fw-bold mb-0 ${
                          adjustment > 0
                            ? "text-danger"
                            : adjustment < 0
                            ? "text-success"
                            : "text-main"
                        }`}
                      >
                        {adjustment > 0
                          ? `Pay Extra: ₹${adjustment}`
                          : adjustment < 0
                          ? `Refund: ₹${Math.abs(adjustment)}`
                          : "Same Price"}
                      </h5>
                    </div>

                    <button
                      className="btn btn-premium px-5 py-3"
                      disabled={
                        selectedSeats.length !== originalBooking?.count ||
                        processing
                      }
                      onClick={handleExchange}
                    >
                      {processing ? "Processing..." : "Confirm Exchange"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Exchange;