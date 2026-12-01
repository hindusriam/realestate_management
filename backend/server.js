require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

const PORT = process.env.PORT || 5000;


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// =====================================================
// SERVER DEBUG
// =====================================================

console.log("🔥🔥🔥 THIS SERVER.JS IS RUNNING 🔥🔥🔥");


// =====================================================
// ROUTES
// =====================================================

const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const adminRoutes = require('./routes/adminRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');


app.use('/api/auth', authRoutes);

app.use('/api/properties', propertyRoutes);

app.use('/api/admin', adminRoutes);

app.use('/api/favorites', favoriteRoutes);

app.use('/api/enquiries', enquiryRoutes);

app.use('/api/recommendations', recommendationRoutes);


// =====================================================
// TEST PROPERTY API
// =====================================================

app.get('/api/test-property', (req, res) => {

    console.log("🔥🔥🔥 PROPERTY TEST API HIT 🔥🔥🔥");

    res.json({
        message: "Property API is connected correctly"
    });

});


// =====================================================
// HOME
// =====================================================

app.get('/', (req, res) => {

    res.send('VioletEstates API is running...');

});


// =====================================================
// ERROR HANDLER
// =====================================================

app.use((err, req, res, next) => {

    console.error(err.stack);

    res.status(500).json({
        error: 'Internal Server Error'
    });

});


// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {

    console.log(`🔥 VioletEstates server running on port ${PORT} 🔥`);

});