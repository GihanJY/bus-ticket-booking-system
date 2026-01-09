// controllers/route.controller.js
const pool = require('../config/database');

const getAllRoutes = async (req, res) => {
  try {
    const { origin, destination } = req.query;
    
    let query = 'SELECT * FROM bus_routes WHERE 1=1';
    const params = [];
    
    if (origin) {
      params.push(`%${origin}%`);
      query += ` AND origin ILIKE $${params.length}`;
    }
    
    if (destination) {
      params.push(`%${destination}%`);
      query += ` AND destination ILIKE $${params.length}`;
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get routes error:', error);
    res.status(500).json({ error: 'Failed to fetch routes' });
  }
};

const getRouteById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM bus_routes WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Route not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get route error:', error);
    res.status(500).json({ error: 'Failed to fetch route' });
  }
};

const createRoute = async (req, res) => {
  try {
    const { origin, destination, distance, duration, base_price } = req.body;
    
    if (!origin || !destination) {
      return res.status(400).json({ error: 'Origin and destination are required' });
    }
    
    const result = await pool.query(
      'INSERT INTO bus_routes (origin, destination, distance, duration, base_price) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [origin, destination, distance, duration, base_price]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create route error:', error);
    res.status(500).json({ error: 'Failed to create route' });
  }
};

const updateRoute = async (req, res) => {
  try {
    const { id } = req.params;
    const { origin, destination, distance, duration, base_price } = req.body;
    
    const result = await pool.query(
      'UPDATE bus_routes SET origin = $1, destination = $2, distance = $3, duration = $4, base_price = $5 WHERE id = $6 RETURNING *',
      [origin, destination, distance, duration, base_price, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Route not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update route error:', error);
    res.status(500).json({ error: 'Failed to update route' });
  }
};

const deleteRoute = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM bus_routes WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Route not found' });
    }
    
    res.json({ message: 'Route deleted successfully' });
  } catch (error) {
    console.error('Delete route error:', error);
    res.status(500).json({ error: 'Failed to delete route' });
  }
};

module.exports = { getAllRoutes, getRouteById, createRoute, updateRoute, deleteRoute };