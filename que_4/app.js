const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'erp-secret-key',
    resave: false,
    saveUninitialized: true
}));
app.use(flash());

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employee');

app.use('/', authRoutes);
app.use('/', employeeRoutes);

const port = 8000;
app.listen(port, () => {
    console.log(`App running on http://localhost:${port}`);
});
