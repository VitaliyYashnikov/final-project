/**
 * Backend Server for Final Project
 * Developer: Vitaliy Yashnikov
 * Date: January 2026
 */

const express = require('express');
const session = require('express-session');
const path = require('path');
const authRouter = require('./queries.js');
const logger = require('./logger.js');

const app = express();
const port = 3000;

// Use logger to record all requests to file
app.use(logger);

// Middleware for parsing JSON
app.use(express.json());

// Session middleware
app.use(session({
    secret: 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Middleware to protect pages (except login.html)
app.use((req, res, next) => {
    const publicPages = ['/login.html', '/style.css', '/login.js'];
    const isAuthRoute = req.path.startsWith('/auth/');

    if (publicPages.includes(req.path) || isAuthRoute) {
        return next();
    }

    if (!req.session.user) {
        return res.redirect('/login.html');
    }

    next();
});

// Serve static files from public folder
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));

// Connect authentication router
app.use('/auth', authRouter);

console.log('Auth router mounted at /auth');

/**
 * Start server on port 3002
 */
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});

