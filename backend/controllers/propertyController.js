const db = require("../config/db");

function normalizePropertyImages(images) {
    if (Array.isArray(images)) {
        return images
            .filter(image => typeof image === "string" && image.trim())
            .map(image => image.trim());
    }

    if (typeof images !== "string" || !images.trim()) {
        return [];
    }

    const value = images.trim();

    try {
        const parsed = JSON.parse(value);

        if (Array.isArray(parsed)) {
            return parsed
                .filter(image => typeof image === "string" && image.trim())
                .map(image => image.trim());
        }

        if (typeof parsed === "string" && parsed.trim()) {
            return [parsed.trim()];
        }
    } catch {
        return [value];
    }

    return [];
}


// =====================================================
// ADD PROPERTY
// =====================================================

exports.addProperty = async (req, res) => {
    try {

        const {
            title,
            property_type,
            price,
            location,
            address,
            latitude,
            longitude,
            bhk,
            area,
            description,
            sale_rent
        } = req.body;

        const owner_id = req.user.id;

        if (
            !title ||
            !property_type ||
            !price ||
            !location ||
            !address ||
            !sale_rent
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required property details"
            });
        }


        // =================================================
        // IMAGES
        // =================================================

        let images = [];

        if (req.files && req.files.length > 0) {

            images = req.files.map(file => {
                return `/uploads/properties/${file.filename}`;
            });

        }

        if (images.length === 0) {

            images = [
                "https://via.placeholder.com/600x400?text=Property+Image"
            ];

        }

        const imagesJSON = JSON.stringify(images);


        // =================================================
        // DEFAULT STATUS
        // =================================================

        const status = "PENDING";


        // =================================================
        // INSERT
        // =================================================

        const sql = `
            INSERT INTO properties
            (
                owner_id,
                title,
                property_type,
                price,
                location,
                address,
                latitude,
                longitude,
                bhk,
                area,
                description,
                sale_rent,
                images,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            owner_id,
            title,
            property_type,
            price,
            location,
            address,
            latitude || null,
            longitude || null,
            bhk || null,
            area || null,
            description || null,
            sale_rent,
            imagesJSON,
            status
        ];

        const [result] = await db.query(sql, values);


        return res.status(201).json({
            success: true,
            message: "Property submitted successfully",
            property_id: result.insertId
        });


    } catch (error) {

        console.error("ADD PROPERTY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add property",
            error: error.message
        });

    }
};



// =====================================================
// GET ALL APPROVED PROPERTIES
// =====================================================

exports.getAllProperties = async (req, res) => {
    try {

        const sql = `
            SELECT
                p.*,
                u.name AS owner_name
            FROM properties p
            LEFT JOIN users u
                ON p.owner_id = u.id
            WHERE p.status = 'APPROVED'
            ORDER BY p.created_at DESC
        `;

        const [properties] = await db.query(sql);


        const formattedProperties = properties.map(property => {
            return {
                ...property,
                images: normalizePropertyImages(property.images)
            };

        });


        return res.status(200).json({
            success: true,
            count: formattedProperties.length,
            properties: formattedProperties
        });


    } catch (error) {

        console.error("GET ALL PROPERTIES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch properties",
            error: error.message
        });

    }
};



// =====================================================
// GET PROPERTY BY ID
// =====================================================

exports.getPropertyById = async (req, res) => {
    try {

        const { id } = req.params;


        const sql = `
            SELECT
                p.*,
                u.name AS owner_name,
                u.email AS owner_email,
                u.phone AS owner_phone
            FROM properties p
            LEFT JOIN users u
                ON p.owner_id = u.id
            WHERE p.id = ?
        `;


        const [rows] = await db.query(sql, [id]);


        if (rows.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Property not found"
            });

        }


        const property = rows[0];


        property.images = normalizePropertyImages(property.images);


        return res.status(200).json({
            success: true,
            property
        });


    } catch (error) {

        console.error("GET PROPERTY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch property",
            error: error.message
        });

    }
};



// =====================================================
// GET OWNER PROPERTIES
// =====================================================

exports.getOwnerProperties = async (req, res) => {
    try {

        const owner_id = req.user.id;


        const sql = `
            SELECT *
            FROM properties
            WHERE owner_id = ?
            ORDER BY created_at DESC
        `;


        const [properties] = await db.query(
            sql,
            [owner_id]
        );


        const formattedProperties = properties.map(property => {
            return {
                ...property,
                images: normalizePropertyImages(property.images)
            };

        });


        return res.status(200).json({
            success: true,
            count: formattedProperties.length,
            properties: formattedProperties
        });


    } catch (error) {

        console.error(
            "GET OWNER PROPERTIES ERROR:",
            error
        );


        return res.status(500).json({
            success: false,
            message: "Failed to fetch owner properties",
            error: error.message
        });

    }
};



// =====================================================
// UPDATE PROPERTY
// =====================================================

exports.updateProperty = async (req, res) => {
    try {

        const { id } = req.params;

        const owner_id = req.user.id;


        const {
            title,
            property_type,
            price,
            location,
            address,
            latitude,
            longitude,
            bhk,
            area,
            description,
            sale_rent
        } = req.body;


        // =================================================
        // CHECK OWNERSHIP
        // =================================================

        const [existing] = await db.query(
            `
            SELECT *
            FROM properties
            WHERE id = ?
            AND owner_id = ?
            `,
            [id, owner_id]
        );


        if (existing.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Property not found or you are not the owner"
            });

        }


        // =================================================
        // IMAGES
        // =================================================

        let images = existing[0].images;


        if (req.files && req.files.length > 0) {

            const newImages = req.files.map(file => {
                return `/uploads/properties/${file.filename}`;
            });

            images = JSON.stringify(newImages);

        }


        // =================================================
        // UPDATE
        // =================================================

        const sql = `
            UPDATE properties
            SET
                title = ?,
                property_type = ?,
                price = ?,
                location = ?,
                address = ?,
                latitude = ?,
                longitude = ?,
                bhk = ?,
                area = ?,
                description = ?,
                sale_rent = ?,
                images = ?,
                status = 'PENDING'
            WHERE id = ?
            AND owner_id = ?
        `;


        const values = [
            title,
            property_type,
            price,
            location,
            address,
            latitude || null,
            longitude || null,
            bhk || null,
            area || null,
            description || null,
            sale_rent,
            images,
            id,
            owner_id
        ];


        await db.query(sql, values);


        return res.status(200).json({
            success: true,
            message: "Property updated successfully and sent for admin approval"
        });


    } catch (error) {

        console.error(
            "UPDATE PROPERTY ERROR:",
            error
        );


        return res.status(500).json({
            success: false,
            message: "Failed to update property",
            error: error.message
        });

    }
};



// =====================================================
// DELETE PROPERTY
// =====================================================

exports.deleteProperty = async (req, res) => {
    try {

        const { id } = req.params;

        const owner_id = req.user.id;


        // =================================================
        // CHECK OWNERSHIP
        // =================================================

        const [existing] = await db.query(
            `
            SELECT id
            FROM properties
            WHERE id = ?
            AND owner_id = ?
            `,
            [id, owner_id]
        );


        if (existing.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Property not found or you are not the owner"
            });

        }


        // =================================================
        // DELETE
        // =================================================

        await db.query(
            `
            DELETE FROM properties
            WHERE id = ?
            AND owner_id = ?
            `,
            [id, owner_id]
        );


        return res.status(200).json({
            success: true,
            message: "Property deleted successfully"
        });


    } catch (error) {

        console.error(
            "DELETE PROPERTY ERROR:",
            error
        );


        return res.status(500).json({
            success: false,
            message: "Failed to delete property",
            error: error.message
        });

    }
};



// =====================================================
// SEARCH / FILTER PROPERTIES
// =====================================================

exports.searchProperties = async (req, res) => {
    try {

        const {
            location,
            property_type,
            min_price,
            max_price,
            bhk,
            sale_rent
        } = req.query;


        let sql = `
            SELECT
                p.*,
                u.name AS owner_name
            FROM properties p
            LEFT JOIN users u
                ON p.owner_id = u.id
            WHERE p.status = 'APPROVED'
        `;


        const values = [];


        // LOCATION

        if (location) {

            sql += `
                AND (
                    p.location LIKE ?
                    OR p.address LIKE ?
                )
            `;

            values.push(`%${location}%`);
            values.push(`%${location}%`);

        }


        // PROPERTY TYPE

        if (property_type) {

            sql += `
                AND p.property_type = ?
            `;

            values.push(property_type);

        }


        // MIN PRICE

        if (min_price) {

            sql += `
                AND p.price >= ?
            `;

            values.push(min_price);

        }


        // MAX PRICE

        if (max_price) {

            sql += `
                AND p.price <= ?
            `;

            values.push(max_price);

        }


        // BHK

        if (bhk) {

            sql += `
                AND p.bhk = ?
            `;

            values.push(bhk);

        }


        // SALE / RENT

        if (sale_rent) {

            sql += `
                AND p.sale_rent = ?
            `;

            values.push(sale_rent);

        }


        sql += `
            ORDER BY p.created_at DESC
        `;


        const [properties] = await db.query(
            sql,
            values
        );


        const formattedProperties = properties.map(property => {
            return {
                ...property,
                images: normalizePropertyImages(property.images)
            };

        });


        return res.status(200).json({
            success: true,
            count: formattedProperties.length,
            properties: formattedProperties
        });


    } catch (error) {

        console.error(
            "SEARCH PROPERTY ERROR:",
            error
        );


        return res.status(500).json({
            success: false,
            message: "Failed to search properties",
            error: error.message
        });

    }
};



// =====================================================
// ADMIN - GET ALL PROPERTIES
// =====================================================

exports.getAllPropertiesAdmin = async (req, res) => {
    try {

        const sql = `
            SELECT
                p.*,
                u.name AS owner_name,
                u.email AS owner_email
            FROM properties p
            LEFT JOIN users u
                ON p.owner_id = u.id
            ORDER BY p.created_at DESC
        `;


        const [properties] = await db.query(sql);


        const formattedProperties = properties.map(property => {
            return {
                ...property,
                images: normalizePropertyImages(property.images)
            };

        });


        return res.status(200).json({
            success: true,
            count: formattedProperties.length,
            properties: formattedProperties
        });


    } catch (error) {

        console.error(
            "ADMIN GET PROPERTIES ERROR:",
            error
        );


        return res.status(500).json({
            success: false,
            message: "Failed to fetch properties",
            error: error.message
        });

    }
};



// =====================================================
// ADMIN - UPDATE PROPERTY STATUS
// =====================================================

exports.updatePropertyStatus = async (req, res) => {
    try {

        const { id } = req.params;

        const { status } = req.body;


        const allowedStatuses = [
            "PENDING",
            "APPROVED",
            "REJECTED"
        ];


        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                success: false,
                message: "Invalid property status"
            });

        }


        const [result] = await db.query(
            `
            UPDATE properties
            SET status = ?
            WHERE id = ?
            `,
            [status, id]
        );


        if (result.affectedRows === 0) {

            return res.status(404).json({
                success: false,
                message: "Property not found"
            });

        }


        return res.status(200).json({
            success: true,
            message: `Property status updated to ${status}`
        });


    } catch (error) {

        console.error(
            "UPDATE PROPERTY STATUS ERROR:",
            error
        );


        return res.status(500).json({
            success: false,
            message: "Failed to update property status",
            error: error.message
        });

    }
};