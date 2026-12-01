// =====================================================
// VIOLETESTATES - PROPERTIES JAVASCRIPT
// =====================================================

const PROPERTIES_IMAGE_BASE_URL = "http://localhost:5000";

let allProperties = [];


// =====================================================
// PAGE LOAD
// =====================================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("🔥🔥 VIOLETESTATES PROPERTIES JS LOADED 🔥🔥");

    const queryParams = new URLSearchParams(window.location.search);
    const filterParams = [
        ["location", "filter-location"],
        ["property_type", "filter-type"],
        ["sale_rent", "filter-purpose"],
        ["min_price", "filter-min-price"],
        ["max_price", "filter-max-price"]
    ];

    filterParams.forEach(function ([param, elementId]) {
        const value = queryParams.get(param);
        const input = document.getElementById(elementId);

        if (value !== null && input) {
            input.value = value;
        }
    });

    loadProperties();

    const applyButton =
        document.getElementById("apply-filters");

    if (applyButton) {
        applyButton.addEventListener(
            "click",
            applyFilters
        );
    }

    const clearButton =
        document.getElementById("clear-filters");

    if (clearButton) {
        clearButton.addEventListener(
            "click",
            clearFilters
        );
    }

});


// =====================================================
// LOAD PROPERTIES
// =====================================================

async function loadProperties() {

    console.log("🔥 loadProperties() STARTED");

    const listDiv =
        document.getElementById("properties-list");

    if (!listDiv) {
        console.error("❌ properties-list not found");
        return;
    }

    listDiv.innerHTML = `
        <div style="
            text-align:center;
            padding:40px;
        ">
            <p>Loading properties...</p>
        </div>
    `;

    try {

        // =================================================
        // FILTER PARAMETERS
        // =================================================

        const params = new URLSearchParams();

        const locationInput =
            document.getElementById("filter-location");

        const typeInput =
            document.getElementById("filter-type");

        const minPriceInput =
            document.getElementById("filter-min-price");

        const maxPriceInput =
            document.getElementById("filter-max-price");

        const saleRentInput =
            document.getElementById("filter-purpose");

        if (
            minPriceInput &&
            maxPriceInput &&
            minPriceInput.value !== "" &&
            maxPriceInput.value !== "" &&
            Number(minPriceInput.value) > Number(maxPriceInput.value)
        ) {
            listDiv.innerHTML = `
                <div style="text-align:center;padding:40px;">
                    <p>Minimum price cannot be greater than maximum price.</p>
                </div>
            `;
            return;
        }


        if (
            locationInput &&
            locationInput.value.trim() !== ""
        ) {
            params.append(
                "location",
                locationInput.value.trim()
            );
        }


        if (
            typeInput &&
            typeInput.value !== ""
        ) {
            params.append(
                "property_type",
                typeInput.value
            );
        }


        if (
            minPriceInput &&
            minPriceInput.value !== ""
        ) {
            params.append(
                "min_price",
                minPriceInput.value
            );
        }


        if (
            maxPriceInput &&
            maxPriceInput.value !== ""
        ) {
            params.append(
                "max_price",
                maxPriceInput.value
            );
        }


        if (
            saleRentInput &&
            saleRentInput.value !== ""
        ) {
            params.append(
                "sale_rent",
                saleRentInput.value
            );
        }


        // =================================================
        // API ENDPOINT
        // =================================================

        let endpoint = "/properties/search";

        const queryString = params.toString();

        if (queryString) {
            endpoint += "?" + queryString;
        }

        console.log(
            "📡 API REQUEST:",
            endpoint
        );


        // =================================================
        // API REQUEST
        // =================================================

        const response =
            await apiFetch(endpoint);

        console.log(
            "🏠 API RESPONSE:",
            response
        );


        // =================================================
        // EXTRACT ARRAY
        // =================================================

        let properties = [];

        if (Array.isArray(response)) {

            properties = response;

        }
        else if (
            response &&
            Array.isArray(response.properties)
        ) {

            properties = response.properties;

        }
        else {

            console.error(
                "❌ Invalid properties response:",
                response
            );

            properties = [];

        }


        allProperties = properties;


        console.log(
            "🏠 PROPERTY ARRAY:",
            allProperties
        );

        console.log(
            "🏠 PROPERTY COUNT:",
            allProperties.length
        );


        displayProperties(allProperties);

    }

    catch (error) {

        console.error(
            "❌ Load Properties Error:",
            error
        );

        listDiv.innerHTML = `
            <div style="
                text-align:center;
                padding:40px;
                color:red;
            ">

                <h3>
                    Failed to load properties
                </h3>

                <p>
                    ${escapeHTML(
                        error.message ||
                        "Unknown error"
                    )}
                </p>

            </div>
        `;

    }

}


// =====================================================
// PARSE PROPERTY IMAGES
// =====================================================

function parsePropertyImages(images) {

    if (!images) {
        return [];
    }


    // Already array
    if (Array.isArray(images)) {

        return images
            .filter(Boolean)
            .map(function (image) {
                return String(image).trim();
            });

    }


    // String
    if (typeof images === "string") {

        let value = images.trim();

        if (!value) {
            return [];
        }


        // Remove accidental surrounding quotes
        value = value.replace(/^"+|"+$/g, "");


        // Try JSON parsing
        try {

            const parsed = JSON.parse(value);

            if (Array.isArray(parsed)) {

                return parsed
                    .filter(Boolean)
                    .map(function (image) {
                        return String(image).trim();
                    });

            }


            if (
                typeof parsed === "string" &&
                parsed.trim() !== ""
            ) {

                return [parsed.trim()];

            }

        }
        catch (error) {

            // Not JSON.
            // Continue as normal path.

        }


        // Handle comma-separated paths
        if (value.includes(",")) {

            return value
                .split(",")
                .map(function (image) {
                    return image
                        .trim()
                        .replace(/^["']|["']$/g, "");
                })
                .filter(Boolean);

        }


        return [value];

    }


    return [];

}


// =====================================================
// CREATE IMAGE URL
// =====================================================

function getPropertiesImageUrl(image) {

    if (!image) {
        return "";
    }


    image = String(image).trim();


    if (!image) {
        return "";
    }


    // Remove quotes
    image = image.replace(
        /^["']|["']$/g,
        ""
    );


    // =================================================
    // FULL URL
    // =================================================

    if (
        image.startsWith("http://") ||
        image.startsWith("https://")
    ) {

        return image;

    }


    // =================================================
    // /uploads/properties/filename.jpg
    // =================================================

    if (
        image.startsWith("/uploads/properties/")
    ) {

        return (
            PROPERTIES_IMAGE_BASE_URL +
            image
        );

    }


    // =================================================
    // uploads/properties/filename.jpg
    // =================================================

    if (
        image.startsWith("uploads/properties/")
    ) {

        return (
            PROPERTIES_IMAGE_BASE_URL +
            "/" +
            image
        );

    }


    // =================================================
    // /uploads/filename.jpg
    // =================================================

    if (
        image.startsWith("/uploads/")
    ) {

        return (
            PROPERTIES_IMAGE_BASE_URL +
            image
        );

    }


    // =================================================
    // uploads/filename.jpg
    // =================================================

    if (
        image.startsWith("uploads/")
    ) {

        return (
            PROPERTIES_IMAGE_BASE_URL +
            "/" +
            image
        );

    }


    // =================================================
    // /filename.jpg
    // =================================================

    if (
        image.startsWith("/")
    ) {

        return (
            PROPERTIES_IMAGE_BASE_URL +
            image
        );

    }


    // =================================================
    // ONLY FILENAME
    // =================================================

    return (
        PROPERTIES_IMAGE_BASE_URL +
        "/uploads/properties/" +
        image
    );

}


// =====================================================
// GET PROPERTY IMAGE
// =====================================================

function getPropertyImage(property) {

    try {

        console.log(
            "🖼️ RAW IMAGE DATA:",
            property.images
        );


        const images =
            parsePropertyImages(
                property.images
            );


        console.log(
            "🖼️ PARSED IMAGES:",
            images
        );


        if (
            images.length === 0
        ) {

            console.warn(
                "⚠️ No image found for property:",
                property.id
            );

            return "";

        }


        const imageUrl =
            getPropertiesImageUrl(
                images[0]
            );


        console.log(
            "🖼️ FINAL IMAGE URL:",
            imageUrl
        );


        return imageUrl;

    }

    catch (error) {

        console.error(
            "❌ Image processing error:",
            error
        );

        return "";

    }

}


// =====================================================
// DISPLAY PROPERTIES
// =====================================================

function displayProperties(properties) {

    console.log(
        "🎨 displayProperties() called:",
        properties
    );


    const listDiv =
        document.getElementById(
            "properties-list"
        );


    if (!listDiv) {

        console.error(
            "❌ properties-list not found"
        );

        return;

    }


    if (!Array.isArray(properties)) {

        console.error(
            "❌ Properties is not an array:",
            properties
        );

        properties = [];

    }


    listDiv.innerHTML = "";


    // =================================================
    // NO PROPERTIES
    // =================================================

    if (properties.length === 0) {

        listDiv.innerHTML = `
            <div style="
                text-align:center;
                padding:50px 20px;
            ">

                <h3>
                    No Properties Found
                </h3>

                <p>
                    Try changing your search filters.
                </p>

            </div>
        `;

        return;

    }


    // =================================================
    // CREATE PROPERTY CARDS
    // =================================================

    properties.forEach(function (property) {

        console.log(
            "🏠 Creating card:",
            property
        );


        const card =
            document.createElement("div");


        card.className =
            "property-card";


        // =================================================
        // IMAGE
        // =================================================

        const imageUrl =
            getPropertyImage(property);


        let imageHTML = "";


        if (imageUrl) {

            imageHTML = `
                <img
                    src="${escapeHTML(imageUrl)}"
                    alt="${escapeHTML(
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
                    onerror="handleImageError(this)"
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


        // =================================================
        // CARD
        // =================================================

        card.innerHTML = `
            <div class="property-image-container">

                ${imageHTML}

            </div>


            <div class="property-info">

                <h3>
                    ${escapeHTML(
                        property.title ||
                        "Untitled Property"
                    )}
                </h3>


                <p>
                    <strong>
                        ₹${formatPrice(
                            property.price
                        )}
                    </strong>
                </p>


                <p>
                    📍
                    ${escapeHTML(
                        property.location ||
                        "Location not available"
                    )}
                </p>


                <p>
                    🏠
                    ${escapeHTML(
                        property.property_type ||
                        "Property"
                    )}
                </p>


                <p>
                    ${
                        property.bhk
                            ? property.bhk + " BHK"
                            : ""
                    }

                    ${
                        property.area
                            ? " • " +
                              property.area +
                              " sq.ft"
                            : ""
                    }
                </p>


                <p>
                    ${
                        property.sale_rent
                            ? escapeHTML(
                                property.sale_rent
                            )
                            : ""
                    }
                </p>


                <div style="
                    display:flex;
                    gap:10px;
                    flex-wrap:wrap;
                    margin-top:15px;
                ">

                    <a
                        href="property-details.html?id=${encodeURIComponent(
                            property.id
                        )}"
                        class="btn btn-outline"
                    >
                        View Details
                    </a>


                    <button
                        type="button"
                        class="btn favorite-btn"
                    >
                        ♡ Add to Favorite
                    </button>

                </div>

            </div>
        `;


        // =================================================
        // FAVORITE BUTTON
        // =================================================

        const favoriteButton =
            card.querySelector(
                ".favorite-btn"
            );


        if (favoriteButton) {

            favoriteButton.addEventListener(
                "click",
                function () {

                    addToFavorite(
                        property.id,
                        favoriteButton
                    );

                }
            );

        }


        // =================================================
        // ADD CARD
        // =================================================

        listDiv.appendChild(card);

    });

}


// =====================================================
// IMAGE ERROR HANDLER
// =====================================================

function handleImageError(imageElement) {

    console.error(
        "❌ IMAGE FAILED TO LOAD:",
        imageElement.src
    );


    imageElement.style.display =
        "none";


    const fallback =
        imageElement.nextElementSibling;


    if (fallback) {

        fallback.style.display =
            "flex";

    }

}


// =====================================================
// ADD TO FAVORITE
// =====================================================

async function addToFavorite(
    propertyId,
    button
) {

    console.log(
        "❤️ Adding favorite:",
        propertyId
    );


    const token =
        localStorage.getItem("token");


    if (!token) {

        alert(
            "Please login to add properties to favorites."
        );


        window.location.href =
            "login.html";


        return;

    }


    try {

        button.disabled =
            true;

        button.innerText =
            "Adding...";


        await apiFetch(
            "/favorites",
            {
                method: "POST",

                body: JSON.stringify({
                    property_id:
                        propertyId
                })
            }
        );


        button.innerText =
            "♥ Added";


        alert(
            "Property added to favorites ❤️"
        );

    }

    catch (error) {

        console.error(
            "❌ Favorite Error:",
            error
        );


        button.disabled =
            false;


        button.innerText =
            "♡ Add to Favorite";


        alert(
            error.message ||
            "Failed to add property to favorites."
        );

    }

}


// =====================================================
// FORMAT PRICE
// =====================================================

function formatPrice(price) {

    if (
        price === null ||
        price === undefined ||
        price === ""
    ) {

        return "-";

    }


    const number =
        Number(price);


    if (Number.isNaN(number)) {

        return String(price);

    }


    return number.toLocaleString(
        "en-IN"
    );

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


// =====================================================
// APPLY FILTERS
// =====================================================

function applyFilters() {

    console.log(
        "🔎 APPLY FILTERS"
    );


    loadProperties();

}


// =====================================================
// CLEAR FILTERS
// =====================================================

function clearFilters() {

    console.log(
        "🧹 CLEAR FILTERS"
    );


    const filterIds = [
        "filter-location",
        "filter-type",
        "filter-min-price",
        "filter-max-price",
        "filter-purpose"
    ];


    filterIds.forEach(function (id) {

        const element =
            document.getElementById(id);


        if (element) {

            element.value = "";

        }

    });


    loadProperties();

}