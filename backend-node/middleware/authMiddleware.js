const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
  const token = req.header("Authorization");
  if (!token) return res.status(401).json({ message: "Access Denied" });

  try {
    const bearerToken = token.split(" ")[1];
    const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET || 'supersecretkey_change_in_production');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ message: "Invalid Token" });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: "Access Denied. Admins only." });
  }
};

module.exports = { authenticate, adminOnly };
