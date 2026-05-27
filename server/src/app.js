require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');

const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');
const ApiError = require('./utils/ApiError');

const app = express();

// --------------- Security Middleware ---------------
app.use(helmet());

// --------------- CORS ---------------
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// --------------- Request Logging ---------------
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// --------------- Body Parsers ---------------
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// --------------- Cookie Parser ---------------
app.use(cookieParser());

// --------------- Data Sanitization ---------------
app.use(mongoSanitize());

// --------------- HTTP Parameter Pollution Protection ---------------
app.use(hpp());

// --------------- Rate Limiting ---------------
app.use(generalLimiter);

// --------------- Mount Routes ---------------
app.use('/api', routes);

// --------------- 404 Handler ---------------
app.all('*', (req, res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
});

// --------------- Global Error Handler ---------------
app.use(errorHandler);

module.exports = app;
