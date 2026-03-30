const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "biteup_secret_key";

const authUser = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "customer") {
      return res.status(403).json({ message: "Access denied" });
    }
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

const authOwner = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "owner") {
      return res.status(403).json({ message: "Access denied: owners only" });
    }
    req.ownerId = decoded.id;
    req.restaurantId = decoded.restaurantId;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Flexible: works for both customer and owner (just attaches decoded data)
const authAny = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.decoded = decoded;
    if (decoded.role === "customer") req.userId = decoded.id;
    if (decoded.role === "owner") {
      req.ownerId = decoded.id;
      req.restaurantId = decoded.restaurantId;
    }
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = { authUser, authOwner, authAny };
