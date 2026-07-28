const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Render login page
// @route   GET /auth/login
exports.getLogin = (req, res) => {
  if (req.cookies.token) return res.redirect('/');
  res.render('login', { error: null });
};

// @desc    Render register page
// @route   GET /auth/register
exports.getRegister = (req, res) => {
  if (req.cookies.token) return res.redirect('/');
  res.render('register', { error: null });
};

// @desc    Register a new user
// @route   POST /auth/register
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.render('register', { error: 'Kullanıcı adı veya e-posta zaten kullanımda.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user (first user is admin)
    const count = await User.countDocuments();
    const role = count === 0 ? 'admin' : 'user';

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role
    });

    const token = generateToken(user._id);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    res.redirect('/');
  } catch (error) {
    res.render('register', { error: 'Bir hata oluştu. Lütfen tekrar deneyin.' });
  }
};

// @desc    Login user
// @route   POST /auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.render('login', { error: 'Geçersiz e-posta veya şifre.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render('login', { error: 'Geçersiz e-posta veya şifre.' });
    }

    const token = generateToken(user._id);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    
    // Redirect admin to dashboard, user to home
    if(user.role === 'admin'){
      res.redirect('/admin/dashboard');
    } else {
      res.redirect('/');
    }
  } catch (error) {
    res.render('login', { error: 'Bir hata oluştu.' });
  }
};

// @desc    Logout user
// @route   GET /auth/logout
exports.logout = (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.redirect('/');
};
