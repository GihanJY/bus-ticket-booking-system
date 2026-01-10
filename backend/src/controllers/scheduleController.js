const pool = require('../config/database');

const getAllSchedules = async (req, res) => {
  try {
    const { route_id, date, status, origin, destination, page = 1, limit = 50 } = req.query;

    const offset = (page - 1) * limit;

    let query = `
      SELECT s.*, r.origin, r.destination, r.base_price, r.distance, r.duration
      FROM bus_schedules s 
      LEFT JOIN bus_routes r ON s.route_id = r.id 
      WHERE 1=1
    `;
    const params = [];

    if (route_id) {
      params.push(route_id);
      query += ` AND s.route_id = $${params.length}`;
    }

    if (date) {
      params.push(date);
      query += ` AND DATE(s.departure_time) = $${params.length}`;
    }

    if (status) {
      params.push(status);
      query += ` AND s.status = $${params.length}`;
    }

    if (origin) {
      params.push(`%${origin}%`);
      query += ` AND r.origin ILIKE $${params.length}`;
    }

    if (destination) {
      params.push(`%${destination}%`);
      query += ` AND r.destination ILIKE $${params.length}`;
    }

    // Get total count
    const countResult = await pool.query(
      query.replace(/SELECT s\.\*, r\.origin.*FROM/, 'SELECT COUNT(*) FROM'),
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    query += ` ORDER BY s.departure_time ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({
      schedules: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get schedules error:', error);
    res.status(500).json({ error: 'Failed to fetch schedules' });
  }
};

const getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT s.*, r.origin, r.destination, r.base_price, r.distance, r.duration
       FROM bus_schedules s 
       LEFT JOIN bus_routes r ON s.route_id = r.id 
       WHERE s.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ error: 'Failed to fetch schedule' });
  }
};

const createSchedule = async (req, res) => {
  try {
    const { route_id, departure_time, arrival_time, bus_number, total_seats, status } = req.body;

    if (!route_id || !departure_time || !arrival_time || !total_seats) {
      return res.status(400).json({ error: 'Route ID, departure time, arrival time, and total seats are required' });
    }

    if (total_seats <= 0) {
      return res.status(400).json({ error: 'Total seats must be positive' });
    }

    // Verify route exists
    const routeResult = await pool.query('SELECT id FROM bus_routes WHERE id = $1', [route_id]);
    if (routeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Route not found' });
    }

    // Validate times
    const departure = new Date(departure_time);
    const arrival = new Date(arrival_time);
    if (arrival <= departure) {
      return res.status(400).json({ error: 'Arrival time must be after departure time' });
    }

    const result = await pool.query(
      `INSERT INTO bus_schedules (route_id, departure_time, arrival_time, bus_number, total_seats, available_seats, status) 
   VALUES ($1, $2, $3, $4, $5, $5, $6) RETURNING *`,
      [route_id, departure_time, arrival_time, bus_number || null, total_seats, status || 'active']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ error: 'Failed to create schedule' });
  }
};

const updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { route_id, departure_time, arrival_time, bus_number, total_seats, available_seats, status } = req.body;
    if (!route_id || !departure_time || !arrival_time || !total_seats || available_seats === undefined || !status) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (total_seats <= 0) {
      return res.status(400).json({ error: 'Total seats must be positive' });
    }

    if (available_seats < 0 || available_seats > total_seats) {
      return res.status(400).json({ error: 'Available seats must be between 0 and total seats' });
    }

    if (!['active', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Verify route exists
    const routeResult = await pool.query('SELECT id FROM bus_routes WHERE id = $1', [route_id]);
    if (routeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Route not found' });
    }

    // Validate times
    const departure = new Date(departure_time);
    const arrival = new Date(arrival_time);

    if (arrival <= departure) {
      return res.status(400).json({ error: 'Arrival time must be after departure time' });
    }

    const result = await pool.query(
      `UPDATE bus_schedules 
   SET route_id = $1, departure_time = $2, arrival_time = $3, bus_number = $4, 
       total_seats = $5, available_seats = $6, status = $7 
   WHERE id = $8 RETURNING *`,
      [route_id, departure_time, arrival_time, bus_number || null, total_seats, available_seats, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({ error: 'Failed to update schedule' });
  }
};

const deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    // Check if schedule has bookings
    const bookingsResult = await pool.query(
      "SELECT COUNT(*) FROM bookings WHERE schedule_id = $1 AND booking_status != 'cancelled'",
      [id]
    );

    const bookingCount = parseInt(bookingsResult.rows[0].count);

    if (bookingCount > 0) {
      return res.status(400).json({
        error: 'Cannot delete schedule with active bookings',
        bookingCount
      });
    }

    const result = await pool.query('DELETE FROM bus_schedules WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(500).json({ error: 'Failed to delete schedule' });
  }
};

module.exports = { getAllSchedules, getScheduleById, createSchedule, updateSchedule, deleteSchedule };