const db = require('../config/db');
const ai = require('../ai/recommendation');

exports.getRecommendationsForProperty = async (req, res) => {
    try {
        const { propertyId } = req.params;

        // Get target property
        const [targetProps] = await db.query('SELECT * FROM properties WHERE id = ?', [propertyId]);
        if (targetProps.length === 0) return res.status(404).json({ error: 'Property not found' });
        
        const targetProperty = targetProps[0];

        // Get all available properties
        const [allProperties] = await db.query('SELECT * FROM properties WHERE status = "AVAILABLE" OR status = "APPROVED"');

        // Get recommendations based on content similarity
        const recommendedProperties = ai.getRecommendations(targetProperty, allProperties);

        res.json({
            message: 'AI-Based Content-Based Property Recommendations',
            recommendations: recommendedProperties
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate recommendations' });
    }
};
