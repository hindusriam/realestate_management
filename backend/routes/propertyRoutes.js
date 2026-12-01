const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const propertyController = require("../controllers/propertyController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

console.log("🔥 PROPERTY ROUTES FILE LOADED 🔥");


// =====================================================
// UPLOAD FOLDER
// =====================================================

const uploadDir = path.join(
    __dirname,
    "../uploads/properties"
);

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, {
        recursive: true
    });
}


// =====================================================
// MULTER STORAGE
// =====================================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, uploadDir);

    },

    filename: (req, file, cb) => {

        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);

    }

});


// =====================================================
// MULTER UPLOAD
// =====================================================

const upload = multer({

    storage: storage,

    limits: {
        files: 10,
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        if (file.mimetype.startsWith("image/")) {

            cb(null, true);

        } else {

            cb(
                new Error("Only image files are allowed.")
            );

        }

    }

});


// =====================================================
// PUBLIC ROUTES
// =====================================================

// SEARCH PROPERTIES
// IMPORTANT: Must come before /:id

router.get(
    "/search",
    propertyController.searchProperties
);


// GET ALL APPROVED PROPERTIES

router.get(
    "/",
    propertyController.getAllProperties
);


// =====================================================
// OWNER ROUTES
// =====================================================

// GET OWNER PROPERTIES
// IMPORTANT: Must come before /:id

router.get(
    "/owner",
    authMiddleware,
    roleMiddleware.requireVerifiedOwner,
    propertyController.getOwnerProperties
);


// =====================================================
// ADMIN ROUTES
// =====================================================

// GET ALL PROPERTIES FOR ADMIN
// IMPORTANT: Must come before /:id

router.get(
    "/admin/all",
    authMiddleware,
    propertyController.getAllPropertiesAdmin
);


// UPDATE PROPERTY STATUS

router.put(
    "/admin/:id/status",
    authMiddleware,
    propertyController.updatePropertyStatus
);


// =====================================================
// PROPERTY BY ID
// =====================================================

router.get(
    "/:id",
    propertyController.getPropertyById
);


// =====================================================
// ADD PROPERTY
// =====================================================

router.post(
    "/",
    authMiddleware,
    roleMiddleware.requireVerifiedOwner,
    upload.array("images", 10),
    propertyController.addProperty
);


// =====================================================
// UPDATE PROPERTY
// =====================================================

router.put(
    "/:id",
    authMiddleware,
    roleMiddleware.requireVerifiedOwner,
    upload.array("images", 10),
    propertyController.updateProperty
);


// =====================================================
// DELETE PROPERTY
// =====================================================

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware.requireVerifiedOwner,
    propertyController.deleteProperty
);


// =====================================================
// DEBUG CHECK
// =====================================================

console.log(
    "getAllProperties:",
    typeof propertyController.getAllProperties
);

console.log(
    "searchProperties:",
    typeof propertyController.searchProperties
);

console.log(
    "getPropertyById:",
    typeof propertyController.getPropertyById
);

console.log(
    "getOwnerProperties:",
    typeof propertyController.getOwnerProperties
);

console.log(
    "addProperty:",
    typeof propertyController.addProperty
);

console.log(
    "updateProperty:",
    typeof propertyController.updateProperty
);

console.log(
    "deleteProperty:",
    typeof propertyController.deleteProperty
);

console.log(
    "getAllPropertiesAdmin:",
    typeof propertyController.getAllPropertiesAdmin
);

console.log(
    "updatePropertyStatus:",
    typeof propertyController.updatePropertyStatus
);


// =====================================================
// EXPORT
// =====================================================

module.exports = router;