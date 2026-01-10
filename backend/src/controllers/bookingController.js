const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const generateBookingReference = () => {
  return 'BK-' + uuidv4().toUpperCase().substring(0, 13);
};

const getUserBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT b.*, s.departure_time, s.arrival_time, s.bus_number, s.status as schedule_status,
             r.origin, r.destination, r.distance, r.duration
      FROM bookings b
      LEFT JOIN bus_schedules s ON b.schedule_id = s.id
      LEFT JOIN bus_routes r ON s.route_id = r.id
      WHERE b.user_id = $1
    `;
    const params = [req.user.id];

    if (status) {
      params.push(status);
      query += ` AND b.booking_status = $${params.length}`;
    }

    // Get total count
    const countResult = await pool.query(
      query.replace(/SELECT b\.\*, s\.departure_time.*FROM/, 'SELECT COUNT(*) FROM'),
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    query += ` ORDER BY b.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    
    res.json({
      bookings: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT b.*, s.departure_time, s.arrival_time, s.bus_number, s.status as schedule_status,
              r.origin, r.destination, r.distance, r.duration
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
  const client = await pool.getTransaction();
  
  try {
    const { schedule_id, number_of_seats } = req.body;
    
    if (!schedule_id || !number_of_seats || number_of_seats < 1) {
      return res.status(400).json({ error: 'Valid schedule ID and number of seats are required' });
    }
    
    await client.query('BEGIN');
    
    // Check schedule availability with row lock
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
    
    // Check if schedule is in the past
    const now = new Date();
    const departureTime = new Date(schedule.departure_time);
    
    if (departureTime < now) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Cannot book past schedules' });
    }
    
    if (schedule.available_seats < number_of_seats) {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        error: 'Not enough seats available',
        available: schedule.available_seats,
        requested: number_of_seats
      });
    }
    
    // Calculate total price
    const total_price = parseFloat(schedule.base_price) * number_of_seats;
    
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
    
    // Fetch complete booking details
    const completeBookingResult = await pool.query(
      `SELECT b.*, s.departure_time, s.arrival_time, s.bus_number,
              r.origin, r.destination
       FROM bookings b
       LEFT JOIN bus_schedules s ON b.schedule_id = s.id
       LEFT JOIN bus_routes r ON s.route_id = r.id
       WHERE b.id = $1`,
      [bookingResult.rows[0].id]
    );
    
    res.status(201).json(completeBookingResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  } finally {
    client.release();
  }
};

const cancelBooking = async (req, res) => {
  const client = await pool.getTransaction();
  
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

    if (booking.booking_status === 'completed') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Cannot cancel completed booking' });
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

// ADMIN ONLY ENDPOINTS

const getAllBookings = async (req, res) => {
  try {
    const { user_id, schedule_id, booking_status, payment_status, page = 1, limit = 50 } = req.query;
    
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT b.*, s.departure_time, s.arrival_time, s.bus_number,
             r.origin, r.destination,
             u.email, u.first_name, u.last_name
      FROM bookings b
      LEFT JOIN bus_schedules s ON b.schedule_id = s.id
      LEFT JOIN bus_routes r ON s.route_id = r.id
      LEFT JOIN users u ON b.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (user_id) {
      params.push(user_id);
      query += ` AND b.user_id = $${params.length}`;
    }

    if (schedule_id) {
      params.push(schedule_id);
      query += ` AND b.schedule_id = $${params.length}`;
    }

    if (booking_status) {
      params.push(booking_status);
      query += ` AND b.booking_status = $${params.length}`;
    }

    if (payment_status) {
      params.push(payment_status);
      query += ` AND b.payment_status = $${params.length}`;
    }

    // Get total count
    const countResult = await pool.query(
      query.replace(/SELECT b\.\*, s\.departure_time.*FROM/, 'SELECT COUNT(*) FROM'),
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    query += ` ORDER BY b.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    
    res.json({
      bookings: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

const adminCancelBooking = async (req, res) => {
  const client = await pool.getTransaction();
  
  try {
    const { id } = req.params;
    
    await client.query('BEGIN');
    
    const bookingResult = await client.query(
      'SELECT * FROM bookings WHERE id = $1 FOR UPDATE',
      [id]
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
    
    res.json({ message: 'Booking cancelled successfully by admin' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Admin cancel booking error:', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  } finally {
    client.release();
  }
};

const adminUpdatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;
    
    if (!['pending', 'paid', 'refunded'].includes(payment_status)) {
      return res.status(400).json({ error: 'Invalid payment status' });
    }
    
    const result = await pool.query(
      'UPDATE bookings SET payment_status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [payment_status, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Admin update payment status error:', error);
    res.status(500).json({ error: 'Failed to update payment status' });
  }
};

module.exports = { 
  getUserBookings, 
  getBookingById, 
  createBooking, 
  cancelBooking, 
  updatePaymentStatus,
  getAllBookings,
  adminCancelBooking,
  adminUpdatePaymentStatus
};