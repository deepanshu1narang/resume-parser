const jwt = require("jsonwebtoken");
const { getTokenFromRequest } = require("../utils/utils");
const TokenBlacklistModel = require("../models/blacklist.model");

async function requireAuthMiddleware(req, res, next) {
  // const authToken = req.headers.authorization;
  // const token = authToken?.startsWith("Bearer ") ? authToken.slice(7) : null;
  //   const token = req.cookies.token;

  const token = getTokenFromRequest(req);
  if (!token)
    return res
      .status(401)
      .json({ message: "Missing token... you are not authenticated!" });

  let user;
  try {
    user = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired" });
    }
    return res.status(401).json({ message: "Invalid token" });
  }

  let isBlackListed;
  try {
    isBlackListed = await TokenBlacklistModel.exists({ token });
    if (isBlackListed)
      return res.status(401).json({ message: "user already signed out" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }

  req.user = user;
  next();
}

module.exports = { requireAuthMiddleware };
