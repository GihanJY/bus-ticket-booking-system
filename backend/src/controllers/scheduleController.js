// controllers/schedule.controller.js
const pool = require('../config/database');

const getAllSchedules = async (req, res) => {
  try {
    const { route_id, date, status } = req.query;
    
    let query = `
      SELECT s.*, r.origin, r.destination, r.base_price 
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
    
    query += ' ORDER BY s.departure_time ASC';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get schedules error:', error);
    res.status(500).json({ error: 'Failed to fetch schedules' });
  }
};

const getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT s.*, r.origin, r.destination, r.base_price 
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
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const result = await pool.query(
      `INSERT INTO bus_schedules (route_id, departure_time, arrival_time, bus_number, total_seats, available_seats, status) 
       VALUES ($1, $2, $3, $4, $5, $5, $6) RETURNING *`,
      [route_id, departure_time, arrival_time, bus_number, total_seats, status || 'active']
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
    
    const result = await pool.query(
      `UPDATE bus_schedules 
       SET route_id = $1, departure_time = $2, arrival_time = $3, bus_number = $4, 
           total_seats = $5, available_seats = $6, status = $7 
       WHERE id = $8 RETURNING *`,
      [route_id, departure_time, arrival_time, bus_number, total_seats, available_seats, status, id]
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