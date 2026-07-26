const db = require("../config/db");
const { v4: uuidv4 } = require('uuid');

exports.bookTicket = async (req, res) => {
  let connection;
  try {
    const { show_id, seat_numbers } = req.body; 
    const userId = req.user.id;
    const bookingGroupId = uuidv4(); // Generate a unique group ID for this transaction

    if (!Array.isArray(seat_numbers) || seat_numbers.length === 0) {
      return res.status(400).json({ message: "No seats selected" });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    let totalAmount = 0;
    const bookedSeats = [];

    // Ensure the booking_group_id column exists (Safety check for dynamic update)
    try { await connection.query("ALTER TABLE bookings ADD COLUMN IF NOT EXISTS booking_group_id VARCHAR(50)"); } catch(e){}

    for (const seat_number of seat_numbers) {
      const [seats] = await connection.query(
        "SELECT * FROM seats WHERE show_id = ? AND BINARY seat_number = ? FOR UPDATE",
        [show_id, seat_number]
      );

      if (seats.length === 0 || seats[0].is_booked) {
        throw new Error(`Seat ${seat_number} is unavailable.`);
      }

      const [show] = await connection.query("SELECT price FROM shows WHERE id = ?", [show_id]);
      const price = parseFloat(show[0].price);
      totalAmount += price;

      await connection.query("UPDATE seats SET is_booked = TRUE WHERE id = ?", [seats[0].id]);

      await connection.query(
        "INSERT INTO bookings (user_id, show_id, seat_number, booking_time, amount, booking_group_id) VALUES (?, ?, ?, NOW(), ?, ?)",
        [userId, show_id, seat_number, price, bookingGroupId]
      );
      
      bookedSeats.push(seat_number);
    }

    await connection.commit();
    res.status(201).json({ 
      message: `Successfully booked ${bookedSeats.length} tickets`, 
      amount: totalAmount,
      booking_group_id: bookingGroupId 
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(400).json({ message: error.message || "Booking failed" });
  } finally {
    if (connection) connection.release();
  }
};

exports.getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const [bookings] = await db.query(
      `SELECT b.*, m.title as movie_title, m.poster_url, s.show_time, s.screen, t.name as theater_name 
       FROM bookings b 
       JOIN shows s ON b.show_id = s.id 
       JOIN movies m ON s.movie_id = m.id 
       JOIN theaters t ON s.theater_id = t.id 
       WHERE b.user_id = ? ORDER BY b.booking_time DESC`, [userId]);
    res.json(bookings);
  } catch (error) { res.status(500).json({ message: "Error fetching bookings" }); }
};

exports.getAllBookings = async (req, res) => {
  try {
    const [bookings] = await db.query(
      `SELECT b.*, u.name as user_name, m.title as movie_title, s.show_time, t.name as theater_name 
       FROM bookings b 
       JOIN users u ON b.user_id = u.id 
       JOIN shows s ON b.show_id = s.id 
       JOIN movies m ON s.movie_id = m.id 
       JOIN theaters t ON s.theater_id = t.id 
       ORDER BY b.booking_time DESC`);
    res.json(bookings);
  } catch (error) { res.status(500).json({ message: "Error fetching all bookings" }); }
};

exports.exchangeBooking = async (req, res) => {
  let connection;
  try {
    const { bookingGroupId, newShowId, newSeatNumbers } = req.body;
    
    if (!Array.isArray(newSeatNumbers) || newSeatNumbers.length === 0) {
      return res.status(400).json({ message: "New seats must be provided" });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    // 1. Get all original bookings for this group
    const [oldBookings] = await connection.query(
      "SELECT * FROM bookings WHERE booking_group_id = ? FOR UPDATE", 
      [bookingGroupId]
    );

    if (oldBookings.length === 0) throw new Error("Booking group not found");
    if (oldBookings.length !== newSeatNumbers.length) {
      throw new Error(`You must select exactly ${oldBookings.length} seats for the exchange.`);
    }

    // 2. Check timing (using first seat's show)
    const [oldShow] = await connection.query("SELECT show_time FROM shows WHERE id = ?", [oldBookings[0].show_id]);
    const showTime = new Date(oldShow[0].show_time);
    const now = new Date();
    const diffHours = (showTime - now) / (1000 * 60 * 60);

    if (diffHours < 2) {
      throw new Error("Exchanges are only allowed up to 2 hours before the show starts.");
    }

    // 3. Validate new seats
    const newSeats = [];
    for (const sn of newSeatNumbers) {
      const [s] = await connection.query(
        "SELECT * FROM seats WHERE show_id = ? AND BINARY seat_number = ? FOR UPDATE",
        [newShowId, sn]
      );
      if (s.length === 0 || s[0].is_booked) throw new Error(`Seat ${sn} is unavailable in the new show.`);
      newSeats.push(s[0]);
    }

    // 4. Release OLD seats
    for (const ob of oldBookings) {
      await connection.query(
        "UPDATE seats SET is_booked = FALSE WHERE show_id = ? AND BINARY seat_number = ?",
        [ob.show_id, ob.seat_number]
      );
    }

    // 5. Book NEW seats
    for (const ns of newSeats) {
      await connection.query("UPDATE seats SET is_booked = TRUE WHERE id = ?", [ns.id]);
    }

    // 6. Calculate Price Difference
    const [newShowData] = await connection.query("SELECT price FROM shows WHERE id = ?", [newShowId]);
    const newPricePerSeat = parseFloat(newShowData[0].price);
    const oldTotal = oldBookings.reduce((sum, b) => sum + parseFloat(b.amount), 0);
    const newTotal = newPricePerSeat * newSeatNumbers.length;
    const adjustment = newTotal - oldTotal;

    // 7. Update bookings
    // We'll update the existing rows with new show_id, seat_number, and updated amount
    for (let i = 0; i < oldBookings.length; i++) {
      await connection.query(
        "UPDATE bookings SET show_id = ?, seat_number = ?, amount = ?, booking_time = NOW() WHERE id = ?",
        [newShowId, newSeatNumbers[i], newPricePerSeat, oldBookings[i].id]
      );
    }

    await connection.commit();
    res.json({ 
      message: "Booking exchanged successfully", 
      adjustment,
      totalNewAmount: newTotal,
      adjustmentType: adjustment > 0 ? "extra" : adjustment < 0 ? "refund" : "none"
    });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(400).json({ message: error.message });
  } finally {
    if (connection) connection.release();
  }
};
