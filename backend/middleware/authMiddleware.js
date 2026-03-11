import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  // console.log("Seller ID:", req.user.id);
  // console.log("Auth Middleware");
  const token = req.header("Authorization");
  console.log("Token:", token);
  if (!token) return res.status(401).json({ message: "Access Denied" });
  try {
    const tokenWithoutBearer = token.replace("Bearer ", "").trim();
    const verified = jwt.verify(tokenWithoutBearer, process.env.JWT_SECRET);
    req.user = verified;
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized: Invalid token payload." });
    }
    next();
  } catch (error) {
    console.log("Error verifying token:", error);
    res.status(401).json({ message: "Invalid Token" });
  }
};

export default authMiddleware;
