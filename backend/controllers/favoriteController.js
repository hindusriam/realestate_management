const db = require('../config/db');

exports.addFavorite = async (req, res) => {
    try {
        const { property_id } = req.body;
        const user_id = req.user.id;

        // Check if property exists
        const [property] = await db.query('SELECT id FROM properties WHERE id = ?', [property_id]);
        if (property.length === 0) {
            return res.status(404).json({ error: 'Property not found' });
        }

        // Add favorite (duplicate will be handled by UNIQUE constraint or IGNORE)
        await db.query('INSERT IGNORE INTO favorites (user_id, property_id) VALUES (?, ?)', [user_id, property_id]);

        res.status(201).json({ message: 'Added to favorites' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to add favorite' });
    }
};

exports.getFavorites = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [favorites] = await db.query(
            `SELECT f.id as favorite_id, p.* 
             FROM favorites f 
             JOIN properties p ON f.property_id = p.id 
             WHERE f.user_id = ?`,
            [user_id]
        );

        res.json(favorites);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch favorites' });
    }
};

exports.removeFavorite = async (req, res) => {
    try {
        const { id } = req.params; // this is the favorite_id
        const user_id = req.user.id;

        await db.query('DELETE FROM favorites WHERE id = ? AND user_id = ?', [id, user_id]);
        res.json({ message: 'Removed from favorites' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to remove favorite' });
    }
};
