const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.register = async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;
        
        // Check if user exists
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = role === 'OWNER' ? 'OWNER' : 'USER';
        // Simple users are verified by default for simplicity, owners remain pending
        const status = userRole === 'USER' ? 'VERIFIED' : 'PENDING';

        const [result] = await db.query(
            'INSERT INTO users (name, email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, phone, hashedPassword, userRole, status]
        );

        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed' });
    }
};

exports.registerOwner = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        const id_document = req.file ? req.file.filename : null;

        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert User
        const [userResult] = await db.query(
            'INSERT INTO users (name, email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, phone, hashedPassword, 'OWNER', 'PENDING']
        );

        // Insert Verification record
        if (id_document) {
            await db.query(
                'INSERT INTO verifications (user_id, verification_type, id_document, status) VALUES (?, ?, ?, ?)',
                [userResult.insertId, 'OWNER_DOCS', id_document, 'PENDING']
            );
        }

        res.status(201).json({ message: 'Owner registered successfully. Pending verification.', userId: userResult.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = users[0];
        const match = await bcrypt.compare(password, user.password_hash);
        
        if (!match) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, status: user.status }, 
            process.env.JWT_SECRET || 'fallback_secret', 
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Login failed' });
    }
};
