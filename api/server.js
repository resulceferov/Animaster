const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('../config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// View engine setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Cookie parser
app.use(cookieParser());

// Static folder
app.use(express.static(path.join(__dirname, '../public')));

// Set global variable for Settings and User
app.use(async (req, res, next) => {
  try {
    const Settings = require('../models/Settings');
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.locals.settings = settings;
    
    // We will set res.locals.user in auth middleware
    next();
  } catch (error) {
    next(error);
  }
});

// Routes
app.use('/', require('../routes/index'));
app.use('/auth', require('../routes/auth'));
app.use('/admin', require('../routes/admin'));
app.use('/api', require('../routes/api'));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { message: 'Sunucu Hatası (500)', error: process.env.NODE_ENV === 'development' ? err : {} });
});

// For local development (Vercel uses this file directly as serverless function)
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));
}

module.exports = app;
