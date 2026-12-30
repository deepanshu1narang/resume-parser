const express = require('express');
const cors = require('cors');
const connectToDB = require('./connection/connection');
const path = require('path');

const app = express();

// require all the routes here
const authRouter = require('./routes/auth.routes');
const loggerMiddleware = require('./middlewares/logger.middleware');
const cookieParser = require('cookie-parser');

// cors
const corsOptions = {
  origin: '*', // Only allow this domain (* means all )
//   origin: "http://localhost:5173", // explicit origin, not "*"
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"], // Allowed HTTP actions
  allowedHeaders: ["Content-Type", "Authorization"], // Allowed custom headers
};

// monge db connection
connectToDB(process.env.MONGODB_URI);

// middlewares
app.use(express.json({ extended: false })); // parses JSON request bodies (e.g. Postman/fetch with Content-Type: application/json) into req.body
app.use(cors(corsOptions));
app.use(loggerMiddleware(path.join(__dirname, '..', 'logs', 'logs.txt')));
app.use(cookieParser());

// routes
app.use("/api/auth", authRouter);

module.exports = app;