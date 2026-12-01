const db = require('../config/db');

// ==========================================
// DASHBOARD STATS
// ==========================================
exports.getDashboardStats = async (req, res) => {
    try {

        // Total Users
        const [[{ totalUsers }]] = await db.query(
            `SELECT COUNT(*) AS totalUsers
             FROM users
             WHERE UPPER(role) = 'USER'`
        );

        // Total Owners
        const [[{ totalOwners }]] = await db.query(
            `SELECT COUNT(*) AS totalOwners
             FROM users
             WHERE UPPER(role) = 'OWNER'`
        );

        // Verified Owners
        const [[{ verifiedOwners }]] = await db.query(
            `SELECT COUNT(*) AS verifiedOwners
             FROM users
             WHERE UPPER(role) = 'OWNER'
             AND UPPER(status) = 'VERIFIED'`
        );

        // Total Properties
        const [[{ totalProperties }]] = await db.query(
            `SELECT COUNT(*) AS totalProperties
             FROM properties`
        );

        // Pending Properties
        const [[{ pendingProperties }]] = await db.query(
            `SELECT COUNT(*) AS pendingProperties
             FROM properties
             WHERE UPPER(status) = 'PENDING'`
        );

        // Pending Verifications
        const [[{ pendingVerifications }]] = await db.query(
            `SELECT COUNT(*) AS pendingVerifications
             FROM verifications
             WHERE UPPER(status) IN ('PENDING', 'UNDER_REVIEW')`
        );

        // Send dashboard statistics
        res.json({
            totalUsers: Number(totalUsers),
            totalOwners: Number(totalOwners),
            verifiedOwners: Number(verifiedOwners),
            totalProperties: Number(totalProperties),
            pendingProperties: Number(pendingProperties),
            pendingVerifications: Number(pendingVerifications)
        });

    } catch (error) {

        console.error('Dashboard Stats Error:', error);

        res.status(500).json({
            error: 'Failed to fetch dashboard stats'
        });
    }
};


// ==========================================
// GET PENDING VERIFICATIONS
// ==========================================
exports.getPendingVerifications = async (req, res) => {
    try {

        const [verifications] = await db.query(
            `SELECT 
                v.*,
                u.name,
                u.email,
                u.phone
             FROM verifications v
             JOIN users u ON v.user_id = u.id
             WHERE UPPER(v.status) IN ('PENDING', 'UNDER_REVIEW')
             ORDER BY v.id DESC`
        );

        res.json(verifications);

    } catch (error) {

        console.error(
            'Pending Verifications Error:',
            error
        );

        res.status(500).json({
            error: 'Failed to fetch verifications'
        });
    }
};


// ==========================================
// UPDATE VERIFICATION STATUS
// ==========================================
exports.updateVerificationStatus = async (req, res) => {
    try {

        const { id } = req.params;
        const { status, remarks } = req.body;

        const admin_id = req.user.id;

        // Update verification record
        await db.query(
            `UPDATE verifications
             SET status = ?,
                 remarks = ?,
                 admin_id = ?
             WHERE id = ?`,
            [
                status,
                remarks,
                admin_id,
                id
            ]
        );

        // If verification is approved,
        // update the user's status as VERIFIED
        if (String(status).toUpperCase() === 'VERIFIED') {

            const [[verification]] = await db.query(
                `SELECT user_id
                 FROM verifications
                 WHERE id = ?`,
                [id]
            );

            if (verification) {

                await db.query(
                    `UPDATE users
                     SET status = 'VERIFIED'
                     WHERE id = ?`,
                    [verification.user_id]
                );
            }
        }

        // If verification is rejected,
        // update user's status as REJECTED
        if (String(status).toUpperCase() === 'REJECTED') {

            const [[verification]] = await db.query(
                `SELECT user_id
                 FROM verifications
                 WHERE id = ?`,
                [id]
            );

            if (verification) {

                await db.query(
                    `UPDATE users
                     SET status = 'REJECTED'
                     WHERE id = ?`,
                    [verification.user_id]
                );
            }
        }

        res.json({
            message: `Verification ${status} successfully`
        });

    } catch (error) {

        console.error(
            'Update Verification Error:',
            error
        );

        res.status(500).json({
            error: 'Failed to update verification'
        });
    }
};


// ==========================================
// GET PENDING PROPERTIES
// ==========================================
exports.getPendingProperties = async (req, res) => {
    try {

        const [properties] = await db.query(
            `SELECT 
                p.*,
                u.name AS owner_name
             FROM properties p
             JOIN users u ON p.owner_id = u.id
             WHERE UPPER(p.status) = 'PENDING'
             ORDER BY p.id DESC`
        );

        res.json(properties);

    } catch (error) {

        console.error(
            'Pending Properties Error:',
            error
        );

        res.status(500).json({
            error: 'Failed to fetch pending properties'
        });
    }
};


// ==========================================
// UPDATE PROPERTY STATUS
// ==========================================
exports.updatePropertyStatus = async (req, res) => {
    try {

        const { id } = req.params;
        const { status } = req.body;

        await db.query(
            `UPDATE properties
             SET status = ?
             WHERE id = ?`,
            [
                status,
                id
            ]
        );

        res.json({
            message: `Property ${status} successfully`
        });

    } catch (error) {

        console.error(
            'Update Property Error:',
            error
        );

        res.status(500).json({
            error: 'Failed to update property status'
        });
    }
};