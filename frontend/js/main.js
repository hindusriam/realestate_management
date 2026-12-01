// =====================================================
// VIOLETESTATES - MAIN JAVASCRIPT
// =====================================================

const MAIN_IMAGE_BASE_URL = "http://localhost:5000";

let propertyMap = null;


// =====================================================
// PAGE LOAD
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    console.log(
        "🔥🔥 VIOLETESTATES MAIN JS LOADED 🔥🔥"
    );

    updateNavbar();

    loadFeaturedProperties();

    initializePropertyMap();

});


// =====================================================
// NAVBAR
// =====================================================

function updateNavbar() {

    const token =
        localStorage.getItem("token");

    const role =
        localStorage.getItem("role");


    const loginNav =
        document.getElementById("nav-login");

    const registerNav =
        document.getElementById("nav-register");

    const dashboardNav =
        document.getElementById("nav-dashboard");

    const logoutNav =
        document.getElementById("nav-logout");


    if (!token) {
        return;
    }


    if (loginNav) {
        loginNav.classList.add("hidden");
    }


    if (registerNav) {
        registerNav.classList.add("hidden");
    }


    if (dashboardNav) {

        dashboardNav.classList.remove("hidden");


        const dashLink =
            dashboardNav.querySelector("a");


        if (dashLink) {

            const userRole =
                String(role || "").toUpperCase();


            if (userRole === "ADMIN") {

                dashLink.href =
                    "admin-dashboard.html";

            }

            else if (userRole === "OWNER") {

                dashLink.href =
                    "owner-dashboard.html";

            }

            else {

                dashLink.href =
                    "user-dashboard.html";

            }

        }

    }


    if (logoutNav) {

        logoutNav.classList.remove("hidden");


        const logoutBtn =
            document.getElementById("logout-btn");


        if (logoutBtn) {

            logoutBtn.onclick = () => {

                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("user");

                window.location.href =
                    "index.html";

            };

        }

    }

}


// =====================================================
// SEARCH PROPERTIES
// =====================================================

function searchProperties() {

    const location =
        document.getElementById(
            "search-location"
        )?.value.trim() || "";


    const type =
        document.getElementById(
            "search-type"
        )?.value || "";


    const purpose =
        document.getElementById(
            "search-purpose"
        )?.value || "";


    const params =
        new URLSearchParams();


    if (location) {

        params.append(
            "location",
            location
        );

    }


    // Backend expects property_type
    if (type) {

        params.append(
            "property_type",
            type
        );

    }


    if (purpose) {

        params.append(
            "sale_rent",
            purpose
        );

    }


    const query =
        params.toString();


    if (query) {

        window.location.href =
            `properties.html?${query}`;

    }

    else {

        window.location.href =
            "properties.html";

    }

}


// =====================================================
// PARSE PROPERTY IMAGES
// =====================================================

function parseMainPropertyImages(images) {

    if (!images) {
        return [];
    }


    if (Array.isArray(images)) {

        return images
            .filter(Boolean)
            .map(image =>
                String(image).trim()
            );

    }


    if (typeof images === "string") {

        let trimmed =
            images.trim();


        if (!trimmed) {
            return [];
        }


        try {

            const parsed =
                JSON.parse(trimmed);


            if (Array.isArray(parsed)) {

                return parsed
                    .filter(Boolean)
                    .map(image =>
                        String(image).trim()
                    );

            }


            if (
                typeof parsed === "string" &&
                parsed.trim() !== ""
            ) {

                return [
                    parsed.trim()
                ];

            }

        }

        catch (error) {

            // Not JSON
            // Continue below

        }


        return [trimmed];

    }


    return [];

}


// =====================================================
// GET IMAGE URL
// =====================================================

function getMainImageUrl(image) {

    if (!image) {
        return "";
    }


    image =
        String(image)
            .trim()
            .replace(/^["']|["']$/g, "");


    if (!image) {
        return "";
    }


    // COMPLETE URL

    if (
        image.startsWith("http://") ||
        image.startsWith("https://")
    ) {

        return image;

    }


    // /uploads/properties/image.jpg

    if (
        image.startsWith(
            "/uploads/properties/"
        )
    ) {

        return (
            MAIN_IMAGE_BASE_URL +
            image
        );

    }


    // uploads/properties/image.jpg

    if (
        image.startsWith(
            "uploads/properties/"
        )
    ) {

        return (
            MAIN_IMAGE_BASE_URL +
            "/" +
            image
        );

    }


    // /uploads/image.jpg

    if (
        image.startsWith("/uploads/")
    ) {

        return (
            MAIN_IMAGE_BASE_URL +
            image
        );

    }


    // uploads/image.jpg

    if (
        image.startsWith("uploads/")
    ) {

        return (
            MAIN_IMAGE_BASE_URL +
            "/" +
            image
        );

    }


    // Other absolute path

    if (
        image.startsWith("/")
    ) {

        return (
            MAIN_IMAGE_BASE_URL +
            image
        );

    }


    // Filename only

    return (
        MAIN_IMAGE_BASE_URL +
        "/uploads/properties/" +
        image
    );

}


// =====================================================
// GET PROPERTY IMAGE
// =====================================================

function getPropertyImage(property) {

    try {

        const images =
            parseMainPropertyImages(
                property?.images
            );


        if (images.length === 0) {

            console.log(
                "🏠 PROPERTY IMAGE: No image available for property",
                property?.id
            );

            return "";

        }


        const image =
            getMainImageUrl(
                images[0]
            );


        if (!image) {

            return "";

        }


        console.log(
            "🏠 PROPERTY IMAGE:",
            image
        );


        return image;

    }

    catch (error) {

        console.error(
            "❌ Property image error:",
            error
        );

        return "";

    }

}


// =====================================================
// NORMALIZE API PROPERTY RESPONSE
// =====================================================

function extractProperties(response) {

    console.log(
        "🔍 NORMALIZING PROPERTY RESPONSE:",
        response
    );


    if (Array.isArray(response)) {

        return response;

    }


    if (
        response &&
        Array.isArray(response.properties)
    ) {

        return response.properties;

    }


    console.error(
        "❌ Invalid property API response:",
        response
    );


    return [];

}


// =====================================================
// LOAD FEATURED PROPERTIES
// =====================================================

async function loadFeaturedProperties() {

    const container =
        document.getElementById(
            "featured-properties"
        );


    if (!container) {

        console.log(
            "ℹ️ Featured properties section not found."
        );

        return;

    }


    try {

        container.innerHTML = `
            <p>
                Loading properties...
            </p>
        `;


        const response =
            await apiFetch(
                "/properties"
            );


        console.log(
            "🔥 FEATURED PROPERTIES RESPONSE:",
            response
        );


        const properties =
            extractProperties(
                response
            );


        console.log(
            "🔥 FEATURED PROPERTY ARRAY:",
            properties
        );


        console.log(
            "🔥 FEATURED PROPERTY COUNT:",
            properties.length
        );


        if (properties.length === 0) {

            container.innerHTML = `

                <div class="empty-state">

                    <h3>
                        No properties available
                    </h3>

                    <p>
                        Approved properties will appear here.
                    </p>

                </div>

            `;

            return;

        }


        // Show first 6

        const featured =
            properties.slice(
                0,
                6
            );


        container.innerHTML =
            featured
                .map(
                    property =>
                        createPropertyCard(
                            property
                        )
                )
                .join("");


    }

    catch (error) {

        console.error(
            "❌ Featured Properties Error:",
            error
        );


        container.innerHTML = `

            <div class="empty-state">

                <h3>
                    Unable to load properties
                </h3>

                <p>
                    Please try again later.
                </p>

            </div>

        `;

    }

}


// =====================================================
// CREATE PROPERTY CARD
// =====================================================

function createPropertyCard(property) {

    const image =
        getPropertyImage(
            property
        );


    let imageHTML =
        "";


    if (image) {

        imageHTML = `

            <img
                src="${escapeHtml(image)}"

                alt="${escapeHtml(
                    property.title ||
                    "Property"
                )}"

                class="property-image"

                style="
                    width:100%;
                    height:250px;
                    object-fit:cover;
                    display:block;
                    background:#f5f5f5;
                    border-radius:10px 10px 0 0;
                "

                onerror="
                    console.error(
                        '❌ Homepage image failed:',
                        this.src
                    );

                    this.style.display='none';

                    if (this.nextElementSibling) {
                        this.nextElementSibling.style.display='flex';
                    }
                "
            >


            <div
                class="property-no-image"

                style="
                    display:none;
                    width:100%;
                    height:250px;
                    align-items:center;
                    justify-content:center;
                    background:#f3f4f6;
                    color:#777;
                    font-weight:600;
                    border-radius:10px 10px 0 0;
                "
            >

                No Image Available

            </div>

        `;

    }

    else {

        imageHTML = `

            <div
                class="property-no-image"

                style="
                    width:100%;
                    height:250px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    background:#f3f4f6;
                    color:#777;
                    font-weight:600;
                    border-radius:10px 10px 0 0;
                "
            >

                No Image Available

            </div>

        `;

    }


    const price =
        Number(
            property.price || 0
        ).toLocaleString(
            "en-IN"
        );


    const purpose =
        property.sale_rent || "";


    return `

        <div class="property-card">

            <div class="property-image-container">

                ${imageHTML}

            </div>


            <div class="property-card-content">

                <h3>

                    ${escapeHtml(
                        property.title ||
                        "Untitled Property"
                    )}

                </h3>


                <p class="property-location">

                    📍

                    ${escapeHtml(
                        property.location ||
                        "Location not available"
                    )}

                </p>


                <p class="property-type">

                    ${escapeHtml(
                        property.property_type ||
                        "Property"
                    )}

                    ${
                        purpose
                            ? ` • ${escapeHtml(
                                purpose
                            )}`
                            : ""
                    }

                </p>


                ${
                    property.bhk
                        ? `
                            <p>
                                🛏
                                ${escapeHtml(
                                    property.bhk
                                )}
                                BHK
                            </p>
                          `
                        : ""
                }


                ${
                    property.area
                        ? `
                            <p>
                                📐
                                ${escapeHtml(
                                    property.area
                                )}
                                sq.ft
                            </p>
                          `
                        : ""
                }


                <h3 class="property-price">

                    ₹${price}

                </h3>


                <button
                    class="btn btn-primary"
                    onclick="viewProperty(${property.id})"
                >

                    View Details

                </button>


            </div>

        </div>

    `;

}


// =====================================================
// VIEW PROPERTY
// =====================================================

function viewProperty(propertyId) {

    window.location.href =
        `property-details.html?id=${propertyId}`;

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHtml(value) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value ?? "";


    return div.innerHTML;

}


// =====================================================
// LEAFLET MAP
// =====================================================

async function initializePropertyMap() {

    const mapElement =
        document.getElementById(
            "property-map"
        );


    if (!mapElement) {

        console.log(
            "ℹ️ Property map container not found."
        );

        return;

    }


    if (
        typeof L === "undefined"
    ) {

        console.error(
            "❌ Leaflet library is not loaded."
        );

        return;

    }


    // =================================================
    // PREVENT DUPLICATE MAP INITIALIZATION
    // =================================================

    if (propertyMap) {

        console.log(
            "ℹ️ Property map already initialized."
        );

        return;

    }


    if (mapElement._leaflet_id) {

        console.log(
            "ℹ️ Leaflet map already exists."
        );

        return;

    }


    try {

        propertyMap =
            L.map(
                mapElement
            )
            .setView(
                [
                    11.0168,
                    76.9558
                ],
                10
            );


        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution:
                    "&copy; OpenStreetMap contributors"
            }
        )
        .addTo(
            propertyMap
        );


        console.log(
            "🗺️ PROPERTY MAP INITIALIZED"
        );

    }

    catch (error) {

        console.error(
            "❌ MAP INITIALIZATION ERROR:",
            error
        );

        propertyMap = null;

        return;

    }


    // =================================================
    // LOAD PROPERTY MARKERS
    // =================================================

    try {

        const response =
            await apiFetch(
                "/properties"
            );


        console.log(
            "🔥 MAP PROPERTIES RESPONSE:",
            response
        );


        const properties =
            extractProperties(
                response
            );


        console.log(
            "🔥 MAP PROPERTY ARRAY:",
            properties
        );


        let validMarkers =
            0;


        properties.forEach(
            property => {

                const latitude =
                    parseFloat(
                        property.latitude
                    );


                const longitude =
                    parseFloat(
                        property.longitude
                    );


                if (
                    Number.isNaN(latitude) ||
                    Number.isNaN(longitude)
                ) {

                    return;

                }


                validMarkers++;


                const marker =
                    L.marker(
                        [
                            latitude,
                            longitude
                        ]
                    )
                    .addTo(
                        propertyMap
                    );


                const propertyImage =
                    getPropertyImage(
                        property
                    );


                let popupImage =
                    "";


                if (propertyImage) {

                    popupImage = `

                        <img
                            src="${escapeHtml(
                                propertyImage
                            )}"

                            alt="${escapeHtml(
                                property.title ||
                                "Property"
                            )}"

                            style="
                                width:180px;
                                height:100px;
                                object-fit:cover;
                                background:#f5f5f5;
                                border-radius:8px;
                                margin-bottom:8px;
                                display:block;
                            "

                            onerror="
                                this.style.display='none';
                            "
                        >

                    `;

                }


                marker.bindPopup(`

                    <div
                        style="
                            min-width:180px;
                            max-width:220px;
                        "
                    >

                        ${popupImage}


                        <b>

                            ${escapeHtml(
                                property.title ||
                                "Property"
                            )}

                        </b>


                        <br><br>


                        📍

                        ${escapeHtml(
                            property.location ||
                            ""
                        )}


                        <br><br>


                        ₹${Number(
                            property.price || 0
                        ).toLocaleString(
                            "en-IN"
                        )}


                        <br><br>


                        <button
                            class="btn btn-primary"
                            onclick="viewProperty(${property.id})"
                        >

                            View Property

                        </button>

                    </div>

                `);

            }
        );


        console.log(
            "🔥 VALID PROPERTY MARKERS:",
            validMarkers
        );


    }

    catch (error) {

        console.error(
            "❌ Map Properties Error:",
            error
        );

    }

}