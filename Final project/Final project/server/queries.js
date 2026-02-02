/**
 * Authentication and Client Management Router
 * Routes for registration, authorization and client management
 */
const express = require('express');
const bcrypt = require('bcrypt');
const dbSingleton = require('./dbSingleton.js');

const router = express.Router();
const db = dbSingleton.getConnection();

/**
 * POST /register - Register new user
 * Parameters: username, fullname, phoneNumber, email, userType, password
 * Returns: New user ID or error
 */
router.post('/register', (req, res) => {
    console.log('Registration request received:', req.body);
    const { username, fullName, phoneNumber, email, userType, password } = req.body;


    const missingFields = [];
    if (!username) missingFields.push('username');
    if (!fullName) missingFields.push('fullName');
    if (!phoneNumber) missingFields.push('phoneNumber');
    if (!email) missingFields.push('email');
    if (!userType) missingFields.push('userType');
    if (!password) missingFields.push('password');

    if (missingFields.length > 0) {
        console.log('Missing fields:', missingFields);
        res.status(400).json({ error: 'Missing required fields', fields: missingFields });
        return;
    }

    // Check if user already exists
    const checkQuery = 'SELECT id FROM users WHERE username = ? OR email = ?';
    db.query(checkQuery, [username, email], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.length > 0) {
            res.status(409).json({ error: 'User with this username or email already exists' });
            return;
        }

        // User doesn't exist, proceed with registration
        bcrypt.genSalt(10, (err, salt) => {
            if (err) {
                console.error('Error generating salt:', err);
                res.status(500).json({ error: 'Error generating salt' });
                return;
            }

            // Hashing password with salt
            bcrypt.hash(password, salt, (err, hashedPassword) => {
                if (err) {
                    console.error('Error hashing password:', err);
                    res.status(500).json({ error: 'Error hashing password' });
                    return;
                }

                const query = 'INSERT INTO users (username, fullName, phoneNumber, email, userType, password) VALUES (?, ?, ?, ?, ?, ?)';
                console.log('Executing query with values:', [username, fullName, phoneNumber, email, userType, '***']);

                db.query(query, [username, fullName, phoneNumber, email, userType, hashedPassword], (err, results) => {
                    if (err) {
                        console.error('Database error:', err);
                        res.status(500).json({ error: 'Database error', details: err.message });
                        return;
                    }

                    console.log('User registered successfully with ID:', results.insertId);
                    res.json({ message: 'User registered successfully!', id: results.insertId });
                });
            });
        });
    });
});


/**
 * POST /login - User authentication
 * Parameters: username, password
 * Returns: User data or error
 */
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        res.status(400).json({ error: 'Username and password are required' });
        return;
    }

    const query = 'SELECT * FROM users WHERE username = ?';
    db.query(query, [username], (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.length === 0) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        bcrypt.compare(password, results[0].password, (err, isMatch) => {
            if (err) {
                res.status(500).json({ error: 'Error comparing passwords' });
                return;
            }

            if (isMatch) {
                res.json({
                    message: 'Login successful',
                    user: {
                        id: results[0].id,
                        username: results[0].username,
                        fullname: results[0].fullName,
                        email: results[0].email,
                        userType: results[0].userType
                    }
                });
            } else {
                res.status(401).json({ error: 'Invalid credentials' });
            }
        });
    });
});

/**
 * GET /users - Get list of all users
 * Returns: Array of users without passwords
 */
router.get('/users', (req, res) => {
    const query = 'SELECT id, username, fullName, phoneNumber, email, userType FROM users';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }
        res.json(results);
    });
});

/**
 * GET /users/:id - Get user by ID
 * Parameters: id - User ID
 * Returns: User data or 404
 */
router.get('/users/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT id, username, fullName, phoneNumber, email, userType FROM users WHERE id = ?';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.length === 0) {
            res.status(404).json({ error: 'Client not found' });
            return;
        }

        console.log('Sending user data:', results[0]);
        res.json({ client: results[0] });
    });
});

/**
 * PUT /users/:id - Update client data
 * Parameters: id, username, fullName, phoneNumber, email, userType
 * Returns: Success message or error
 */
router.put('/users/:id', (req, res) => {
    const { id } = req.params;
    const { username, fullName, phoneNumber, email, userType } = req.body;

    const query = 'UPDATE users SET username = ?, fullName = ?, phoneNumber = ?, email = ?, userType = ? WHERE id = ?';

    db.query(query, [username, fullName, phoneNumber, email, userType, id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error', details: err.message });
            return;
        }

        if (results.affectedRows === 0) {
            res.status(404).json({ error: 'Client not found' });
            return;
        }

        res.json({ message: 'Client updated successfully' });
    });
});

/**
 * DELETE /user/:id - Delete user
 * Parameters: id - user ID
 * Returns: Success message or error
 */
router.delete('/users/:id', (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM users WHERE id = ?';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.affectedRows === 0) {
            res.status(404).json({ error: 'Client not found' });
            return;
        }

        res.json({ message: 'Client deleted successfully' });
    });
});

// ========================================
// MEETINGS/VISITS ROUTES
// ========================================

/**
 * GET /meetings - Get all meetings
 * Returns: Array of meetings with client and worker info
 */
router.get('/meetings', (req, res) => {
    const query = `
        SELECT * FROM meetings
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }
        res.json(results);
    });
});

/**
 * GET /meetings/:id - Get meeting by ID
 * Parameters: id - Meeting ID
 * Returns: Meeting data or 404
 */
router.get('/meetings/:id', (req, res) => {
    const { id } = req.params;
    const query = `
        SELECT m.*, 
               c.username as clientName, c.fullName as clientFullName,
               w.username as workerName, w.fullName as workerFullName
        FROM meetings m
        LEFT JOIN users c ON m.clientId = c.id
        LEFT JOIN users w ON m.workerId = w.id
        WHERE m.meetingId = ?
    `;

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.length === 0) {
            res.status(404).json({ error: 'Meeting not found' });
            return;
        }

        res.json({ meeting: results[0] });
    });
});

/**
 * POST /meetings - Create new meeting
 * Parameters: clientId, workerId, meetingDate, startTime, endTime, status, serviceId
 * Returns: New meeting ID or error
 */
router.post('/meetings', (req, res) => {
    const { clientId, workerId, meetingDate, startTime, endTime, status, serviceId } = req.body;

    if (!clientId || !workerId || !meetingDate || !startTime || !endTime) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    const query = `
        INSERT INTO meetings (clientId, workerId, meetingDate, startTime, endTime, status, serviceId) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(query, [clientId, workerId, meetingDate, startTime, endTime, status || 'planned', serviceId || null], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error', details: err.message });
            return;
        }

        res.json({ message: 'Meeting created successfully', id: results.insertId });
    });
});

/**
 * PUT /meetings/:id - Update meeting
 * Parameters: id, clientId, workerId, meetingDate, startTime, endTime, status, serviceId
 * Returns: Success message or error
 */
router.put('/meetings/:id', (req, res) => {
    const { id } = req.params;
    const { clientId, workerId, meetingDate, startTime, endTime, status, serviceId } = req.body;

    const query = `
        UPDATE meetings 
        SET clientId = ?, workerId = ?, meetingDate = ?, startTime = ?, endTime = ?, status = ?, serviceId = ? 
        WHERE meetingId = ?
    `;

    db.query(query, [clientId, workerId, meetingDate, startTime, endTime, status, serviceId, id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error', details: err.message });
            return;
        }

        if (results.affectedRows === 0) {
            res.status(404).json({ error: 'Meeting not found' });
            return;
        }

        res.json({ message: 'Meeting updated successfully' });
    });
});

/**
 * DELETE /meetings/:id - Delete meeting
 * Parameters: id - Meeting ID
 * Returns: Success message or error
 */
router.delete('/meetings/:id', (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM meetings WHERE meetingId = ?';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.affectedRows === 0) {
            res.status(404).json({ error: 'Meeting not found' });
            return;
        }

        res.json({ message: 'Meeting deleted successfully' });
    });
});

// ========================================
// SERVICES ROUTES
// ========================================

/**
 * GET /services - Get all services
 * Returns: Array of services
 */
router.get('/services', (req, res) => {
    const query = 'SELECT * FROM services ORDER BY serviceName';

    db.query(query, (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }
        res.json(results);
    });
});

/**
 * GET /services/:id - Get service by ID
 * Parameters: id - Service ID
 * Returns: Service data or 404
 */
router.get('/services/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM services WHERE serviceId = ?';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.length === 0) {
            res.status(404).json({ error: 'Service not found' });
            return;
        }

        res.json({ service: results[0] });
    });
});

/**
 * POST /services - Create new service
 * Parameters: serviceName, duration, price
 * Returns: New service ID or error
 */
router.post('/services', (req, res) => {
    const { serviceName, duration, price } = req.body;

    if (!serviceName || !duration || !price) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    const query = 'INSERT INTO services (serviceName, duration, price) VALUES (?, ?, ?)';

    db.query(query, [serviceName, duration, price], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error', details: err.message });
            return;
        }

        res.json({ message: 'Service created successfully', id: results.insertId });
    });
});

/**
 * PUT /services/:id - Update service
 * Parameters: id, serviceName, duration, price
 * Returns: Success message or error
 */
router.put('/services/:id', (req, res) => {
    const { id } = req.params;
    const { serviceName, duration, price } = req.body;

    const query = 'UPDATE services SET serviceName = ?, duration = ?, price = ? WHERE serviceId = ?';

    db.query(query, [serviceName, duration, price, id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error', details: err.message });
            return;
        }

        if (results.affectedRows === 0) {
            res.status(404).json({ error: 'Service not found' });
            return;
        }

        res.json({ message: 'Service updated successfully' });
    });
});

/**
 * DELETE /services/:id - Delete service
 * Parameters: id - Service ID
 * Returns: Success message or error
 */
router.delete('/services/:id', (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM services WHERE serviceId = ?';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            res.status(500).json({ error: 'Database error' });
            return;
        }

        if (results.affectedRows === 0) {
            res.status(404).json({ error: 'Service not found' });
            return;
        }

        res.json({ message: 'Service deleted successfully' });
    });
});

module.exports = router;