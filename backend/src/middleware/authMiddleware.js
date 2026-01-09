const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  try {
    // Read token from HTTP-only cookie (primary method)
    let token = req.cookies.auth_token;
    
    // Fallback to Authorization header if cookie not present
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

module.exports = { authenticate };