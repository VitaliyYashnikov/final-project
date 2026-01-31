/**
 * Backend Server for Final Project
 * Developer: Vitaliy Yashnikov
 * Date: January 2026
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRouter from './hashPassword.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3002;

// Enable CORS for frontend
app.use(cors({
    origin: '*',
    credentials: true
}));

// Middleware for parsing JSON
app.use(express.json());

// Serve static files from public folder
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));

/**
 * Middleware for logging all incoming requests
 */
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`, req.body);
    next();
});

// Connect authentication router
app.use('/auth', authRouter);

console.log('Auth router mounted at /auth');

/**
 * Start server on port 3002
 */
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});

