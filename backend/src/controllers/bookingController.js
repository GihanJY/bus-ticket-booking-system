// controllers/booking.controller.js
const pool = require('../config/database');

const generateBookingReference = () => {
  return 'BK' + Date.now() + Math.random().toString(36).substring(2, 9).toUpperCase();
};

const getUserBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, s.departure_time, s.arrival_time, s.bus_number, 
              r.origin, r.destination 
       FROM bookings b
       LEFT JOIN bus_schedules s ON b.schedule_id = s.id
       LEFT JOIN bus_routes r ON s.route_id = r.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT b.*, s.departure_time, s.arrival_time, s.bus_number,
              r.origin, r.destination 
       FROM bookings b
       LEFT JOIN bus_schedules s ON b.schedule_id = s.id
       LEFT JOIN bus_routes r ON s.route_id = r.id
       WHERE b.id = $1 AND b.user_id = $2`,
      [id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
};

const createBooking = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { schedule_id, number_of_seats } = req.body;
    
    if (!schedule_id || !number_of_seats || number_of_seats < 1) {
      return res.status(400).json({ error: 'Invalid booking data' });
    }
    
    await client.query('BEGIN');
    
    // Check schedule availability
    const scheduleResult = await client.query(
      `SELECT s.*, r.base_price 
       FROM bus_schedules s
       LEFT JOIN bus_routes r ON s.route_id = r.id
       WHERE s.id = $1 AND s.status = 'active' FOR UPDATE`,
      [schedule_id]
    );
    
    if (scheduleResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Schedule not found or inactive' });
    }
    
    const schedule = scheduleResult.rows[0];
    
    if (schedule.available_seats < number_of_seats) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Not enough seats available' });
    }
    
    // Calculate total price
    const total_price = schedule.base_price * number_of_seats;
    
    // Create booking
    const booking_reference = generateBookingReference();
    const bookingResult = await client.query(
      `INSERT INTO bookings (user_id, schedule_id, booking_reference, number_of_seats, total_price, booking_status, payment_status)
       VALUES ($1, $2, $3, $4, $5, 'confirmed', 'pending') RETURNING *`,
      [req.user.id, schedule_id, booking_reference, number_of_seats, total_price]
    );
    
    // Update available seats
    await client.query(
      'UPDATE bus_schedules SET available_seats = available_seats - $1 WHERE id = $2',
      [number_of_seats, schedule_id]
    );
    
    await client.query('COMMIT');
    
    res.status(201).json(bookingResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  } finally {
    client.release();
  }
};

const cancelBooking = async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    
    await client.query('BEGIN');
    
    const bookingResult = await client.query(
      'SELECT * FROM bookings WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [id, req.user.id]
    );
    
    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const booking = bookingResult.rows[0];
    
    if (booking.booking_status === 'cancelled') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Booking already cancelled' });
    }
    
    // Update booking status
    await client.query(
      `UPDATE bookings 
       SET booking_status = 'cancelled', payment_status = 'refunded', updated_at = NOW() 
       WHERE id = $1`,
      [id]
    );
    
    // Return seats to schedule
    await client.query(
      'UPDATE bus_schedules SET available_seats = available_seats + $1 WHERE id = $2',
      [booking.number_of_seats, booking.schedule_id]
    );
    
    await client.query('COMMIT');
    
    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  } finally {
    client.release();
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;
    
    if (!['pending', 'paid', 'refunded'].includes(payment_status)) {
      return res.status(400).json({ error: 'Invalid payment status' });
    }
    
    const result = await pool.query(
      'UPDATE bookings SET payment_status = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *',
      [payment_status, id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({ error: 'Failed to update payment status' });
  }
};

module.exports = { getUserBookings, getBookingById, createBooking, cancelBooking, updatePaymentStatus };