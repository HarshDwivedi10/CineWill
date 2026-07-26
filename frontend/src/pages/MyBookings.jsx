import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import toast from "react-hot-toast";

const MyBookings = () => {
  const [groupedBookings, setGroupedBookings] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      const { data } = await API.get("/booking/my-bookings");

      const groups = data.reduce((acc, booking) => {
        const groupId =
          booking.booking_group_id ||
          booking.bookingGroupId ||
          `single-${booking.id}`;

        if (!acc[groupId]) {
          acc[groupId] = {
            ...booking,
            groupId,
            seats: [],
            totalAmount: 0,
          };
        }

        acc[groupId].seats.push({
          bookingId: booking.id,
          seatNumber:
            booking.seat_number || booking.seatNumber || booking.seat,
          amount: parseFloat(booking.amount || 0),
        });

        acc[groupId].totalAmount += parseFloat(booking.amount || 0);
        return acc;
      }, {});

      setGroupedBookings(groups);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelSingleTicket = (bookingId) => {
    toast(
      (t) => (
        <div>
          <p className="mb-2 fw-bold">Cancel this ticket?</p>

          <div className="d-flex gap-2">
            <button
              className="btn btn-danger btn-sm"
              onClick={async () => {
                toast.dismiss(t.id);

                try {
                  await API.delete(`/booking/cancel/${bookingId}`);
                  toast.success("Ticket cancelled. Refund initiated.");
                  fetchBookings();
                } catch (err) {
                  toast.error(err.response?.data?.message || "Cancel failed");
                }
              }}
            >
              Yes
            </button>

            <button
              className="btn btn-secondary btn-sm"
              onClick={() => toast.dismiss(t.id)}
            >
              No
            </button>
          </div>
        </div>
      ),
      { duration: 10000 }
    );
  };

  const cancelAllTickets = (group) => {
    toast(
      (t) => (
        <div>
          <p className="mb-2 fw-bold">Cancel all tickets?</p>

          <div className="d-flex gap-2">
            <button
              className="btn btn-danger btn-sm"
              onClick={async () => {
                toast.dismiss(t.id);

                try {
                  if (group.booking_group_id || group.bookingGroupId) {
                    await API.delete(
                      `/booking/cancel-group/${
                        group.booking_group_id || group.bookingGroupId
                      }`
                    );
                  } else {
                    await API.delete(`/booking/cancel/${group.id}`);
                  }

                  toast.success("All tickets cancelled. Refund initiated.");
                  fetchBookings();
                } catch (err) {
                  toast.error(
                    err.response?.data?.message || "Cancel all failed"
                  );
                }
              }}
            >
              Yes
            </button>

            <button
              className="btn btn-secondary btn-sm"
              onClick={() => toast.dismiss(t.id)}
            >
              No
            </button>
          </div>
        </div>
      ),
      { duration: 10000 }
    );
  };

  const formatDateTime = (dateStr) => {
    const d = new Date(dateStr);
    return (
      d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }) +
      " | " +
      d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-danger"></div>
      </div>
    );

  return (
    <div className="animate-fade-in px-2">
      <h2 className="fw-bold mb-4">
        Your <span className="text-danger">Tickets</span>
      </h2>

      <div className="row g-4">
        {Object.values(groupedBookings).length > 0 ? (
          Object.values(groupedBookings).map((group) => (
            <div key={group.groupId} className="col-12 col-lg-6">
              <div className="glass-morphism overflow-hidden d-flex flex-column flex-sm-row h-100 border-0 shadow-lg">
                <div className="col-sm-4 p-0">
                  <img
                    src={group.poster_url}
                    alt={group.movie_title}
                    className="w-100 h-100 object-fit-cover"
                    style={{ minHeight: "200px" }}
                  />
                </div>

                <div className="col-sm-8 p-4 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="fw-bold mb-0">{group.movie_title}</h5>
                      <span className="badge bg-danger text-white fw-bold rounded-pill px-3 py-2">
                        Confirmed
                      </span>
                    </div>

                    <p className="text-muted small mb-3">
                      <i className="bi bi-geo-alt me-1"></i>
                      {group.theater_name}
                    </p>

                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <small className="text-muted d-block">SHOW TIME</small>
                        <span className="small fw-bold">
                          {formatDateTime(group.show_time)}
                        </span>
                      </div>

                      <div className="col-6">
                        <small className="text-muted d-block">SCREEN</small>
                        <span className="small fw-bold">
                          {group.screen || "Screen 1"}
                        </span>
                      </div>

                      <div className="col-12 mt-2">
                        <small className="text-muted d-block">
                          SEATS ({group.seats.length})
                        </small>

                        <div className="d-flex flex-wrap gap-2 mt-2">
                          {group.seats.map((seat) => (
                            <div
                              key={seat.bookingId}
                              className="d-flex align-items-center gap-1"
                            >
                              <span className="badge bg-secondary bg-opacity-25 text-white border border-secondary border-opacity-25 px-2 py-2">
                                {seat.seatNumber || "N/A"}
                              </span>

                              <button
                                className="btn btn-outline-danger btn-sm rounded-pill px-2 py-0"
                                onClick={() =>
                                  cancelSingleTicket(seat.bookingId)
                                }
                                title="Cancel this ticket"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-top border-secondary border-opacity-25 pt-3">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <small className="text-muted d-block">TOTAL PAID</small>
                        <h5 className="fw-bold mb-0 text-danger">
                          ₹{group.totalAmount}
                        </h5>
                      </div>

                      <button
                        className="btn btn-outline-light btn-sm rounded-pill px-3"
                        onClick={() =>
                          navigate(
                            `/exchange/${
                              group.booking_group_id ||
                              group.bookingGroupId ||
                              group.id
                            }`
                          )
                        }
                      >
                        <i className="bi bi-arrow-left-right me-1"></i>
                        Exchange
                      </button>
                    </div>

                    <button
                      className="btn btn-outline-danger btn-sm rounded-pill px-3 w-100"
                      onClick={() => cancelAllTickets(group)}
                    >
                      Cancel All
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-5 glass-morphism w-100">
            <i className="bi bi-ticket-perforated display-1 text-muted opacity-25"></i>
            <h4 className="mt-4 text-muted">No bookings yet</h4>
            <p className="small text-muted">Book your first movie now!</p>
            <button
              className="btn btn-premium mt-3"
              onClick={() => navigate("/movies")}
            >
              Explore Movies
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;