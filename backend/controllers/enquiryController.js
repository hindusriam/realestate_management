const db = require('../config/db');

exports.submitEnquiry = async (req, res) => {
    try {
        const { property_id, message } = req.body;
        const user_id = req.user.id;

        const [property] = await db.query('SELECT id FROM properties WHERE id = ?', [property_id]);
        if (property.length === 0) return res.status(404).json({ error: 'Property not found' });

        await db.query(
            'INSERT INTO enquiries (user_id, property_id, message) VALUES (?, ?, ?)',
            [user_id, property_id, message]
        );

        res.status(201).json({ message: 'Enquiry submitted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to submit enquiry' });
    }
};

exports.getEnquiries = async (req, res) => {
    try {
        const user = req.user;
        let query = '';
        let params = [];

        if (user.role === 'USER') {
            // User sees their own sent enquiries
            query = `
                SELECT e.*, p.title as property_title 
                FROM enquiries e 
                JOIN properties p ON e.property_id = p.id 
                WHERE e.user_id = ?
                ORDER BY e.created_at DESC
            `;
            params = [user.id];
        } else if (user.role === 'OWNER') {
            // Owner sees enquiries for their properties
            query = `
                SELECT e.*, p.title as property_title, u.name as enquirer_name, u.email as enquirer_email, u.phone as enquirer_phone
                FROM enquiries e 
                JOIN properties p ON e.property_id = p.id 
                JOIN users u ON e.user_id = u.id
                WHERE p.owner_id = ?
                ORDER BY e.created_at DESC
            `;
            params = [user.id];
        } else if (user.role === 'ADMIN') {
            // Admin sees all
            query = `
                SELECT e.*, p.title as property_title, u.name as enquirer_name, u.email as enquirer_email
                FROM enquiries e 
                JOIN properties p ON e.property_id = p.id 
                JOIN users u ON e.user_id = u.id
                ORDER BY e.created_at DESC
            `;
        }

        const [enquiries] = await db.query(query, params);
        res.json(enquiries);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch enquiries' });
    }
};

exports.updateEnquiryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const user = req.user;

        if (user.role !== 'OWNER' && user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        // Verify ownership if owner
        if (user.role === 'OWNER') {
            const [check] = await db.query(
                `SELECT e.id FROM enquiries e JOIN properties p ON e.property_id = p.id WHERE e.id = ? AND p.owner_id = ?`,
                [id, user.id]
            );
            if (check.length === 0) return res.status(403).json({ error: 'Unauthorized to update this enquiry' });
        }

        await db.query('UPDATE enquiries SET status = ? WHERE id = ?', [status, id]);
        res.json({ message: 'Enquiry updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update enquiry' });
    }
};
