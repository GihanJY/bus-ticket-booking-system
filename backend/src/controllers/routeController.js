const pool = require('../config/database');

const getAllRoutes = async (req, res) => {
  try {
    const { origin, destination, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = ' WHERE 1=1';
    const params = [];

    if (origin) {
      params.push(`%${origin}%`);
      whereClause += ` AND origin ILIKE $${params.length}`;
    }

    if (destination) {
      params.push(`%${destination}%`);
      whereClause += ` AND destination ILIKE $${params.length}`;
    }

    // 1. Get total count (Simple query without ORDER BY)
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM bus_routes${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // 2. Get paginated results (Separate query with ORDER BY and LIMIT)
    const dataParams = [...params, parseInt(limit), parseInt(offset)];
    const dataQuery = `SELECT * FROM bus_routes${whereClause} ORDER BY created_at DESC LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`;

    const result = await pool.query(dataQuery, dataParams);

    res.json({
      routes: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get routes error:', error); // Check Cloud Run logs for this!
    res.status(500).json({ error: 'Failed to fetch routes' });
  }
};

const getRoutesByDepartureAndDestination = async (req, res) => {
  try {
    const { from, to } = req.body;
    if (!from || !to) {
      return res.status(400).json({ error: 'Both departure and destination are required' });
    }
    const result = await pool.query(
      'SELECT * FROM bus_routes WHERE origin ILIKE $1 AND destination ILIKE $2',
      [`%${from}%`, `%${to}%`]
    );
    res.json({ routes: result.rows });
  } catch (error) {
    console.error('Get routes by departure and destination error:', error);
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

    if (!origin || !destination || !base_price) {
      return res.status(400).json({ error: 'Origin, destination, and base price are required' });
    }

    if (base_price < 0) {
      return res.status(400).json({ error: 'Base price must be positive' });
    }

    if (distance && distance < 0) {
      return res.status(400).json({ error: 'Distance must be positive' });
    }

    const result = await pool.query(
      'INSERT INTO bus_routes (origin, destination, distance, duration, base_price) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [origin, destination, distance || null, duration || null, base_price]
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

    if (!origin || !destination || !base_price) {
      return res.status(400).json({ error: 'Origin, destination, and base price are required' });
    }

    if (base_price < 0) {
      return res.status(400).json({ error: 'Base price must be positive' });
    }

    if (distance && distance < 0) {
      return res.status(400).json({ error: 'Distance must be positive' });
    }

    const result = await pool.query(
      'UPDATE bus_routes SET origin = $1, destination = $2, distance = $3, duration = $4, base_price = $5 WHERE id = $6 RETURNING *',
      [origin, destination, distance || null, duration || null, base_price, id]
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

    // Check if route has associated schedules
    const schedulesResult = await pool.query(
      'SELECT COUNT(*) FROM bus_schedules WHERE route_id = $1',
      [id]
    );

    const scheduleCount = parseInt(schedulesResult.rows[0].count);

    if (scheduleCount > 0) {
      return res.status(400).json({
        error: 'Cannot delete route with existing schedules',
        scheduleCount
      });
    }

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

module.exports = { getAllRoutes, getRouteById, getRoutesByDepartureAndDestination, createRoute, updateRoute, deleteRoute };