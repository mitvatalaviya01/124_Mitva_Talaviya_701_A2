// Load environment variables
require('dotenv').config();
// --- Legacy API routes for leave (for compatibility with old frontend) ---
const jwt = require('jsonwebtoken');
const Leave = require('./models/Leave');
const Employee = require('./models/Employee');
const JWT_SECRET = process.env.JWT_SECRET;

function legacyAuth(req, res, next) {
  const token = req.cookies.token || req.headers['authorization'];
  if (!token) return res.status(401).json({ msg: 'Not authenticated' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(401).json({ msg: 'Not authenticated' });
    req.user = user;
    next();
  });
}
// Serve /login for employee login compatibility
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');

const adminRoutes = require('./routes/adminRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const leaveRoutes = require('./routes/leaveRoutes');

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cookieParser());

// Static file serving
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/js', express.static(path.join(__dirname, 'public/js')));
app.use('/html', express.static(path.join(__dirname, 'public/html')));

// EJS setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/erp_adminDB')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Mount routes
app.use('/admin', adminRoutes);
app.use('/employee', employeeRoutes);
app.use('/leave', leaveRoutes);

// Serve HTML pages directly
app.get('/admin_login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/html/admin_login.html'));
});
app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/html/login.html'));
});
app.get('/leave.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/html/leave.html'));
});
app.get('/profile.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/html/profile.html'));
});

// Serve /admin_panel.html as EJS view for compatibility with frontend redirect
app.get('/admin_panel.html', (req, res) => {
  res.render('admin_panel');
});

// Default route
app.get('/', (req, res) => {
  res.redirect('/login.html');
});

// Serve /login for employee login compatibility
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/html/login.html'));
});

// POST /api/leave - apply for leave (with error logging)
app.post('/api/leave', legacyAuth, async (req, res) => {
  try {
    const { date, reason } = req.body;
    if (!date || !reason) {
      return res.status(400).json({ msg: 'Date and reason are required' });
    }
    const leave = new Leave({ emp: req.user.id, date, reason, grant: 'no' });
    await leave.save();
    res.json({ msg: 'Leave applied' });
  } catch (err) {
    console.error('Leave apply error:', err);
    res.status(500).json({ msg: 'Error applying for leave', error: err.message });
  }
});

// GET /api/leaves - list leaves for employee (with error logging)
app.get('/api/leaves', legacyAuth, async (req, res) => {
  try {
    const leaves = await Leave.find({ emp: req.user.id });
    res.json(leaves);
  } catch (err) {
    console.error('Leave list error:', err);
    res.status(500).json({ msg: 'Error fetching leaves', error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
