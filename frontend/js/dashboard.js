// =====================================================
// VIOLETESTATES - DASHBOARD.JS
// USER + OWNER DASHBOARD
// =====================================================


// =====================================================
// BACKEND URL
// =====================================================

const BACKEND_URL = 'http://localhost:5000';


// =====================================================
// OWNER MAP VARIABLES
// =====================================================

let ownerMap = null;
let ownerMarker = null;


// =====================================================
// PAGE LOAD
// =====================================================

document.addEventListener('DOMContentLoaded', function () {

    console.log("🔥 DASHBOARD JS LOADED 🔥");

    // Common authentication
    checkAuthentication();

    // Common logout
    setupLogout();


    // =================================================
    // OWNER DASHBOARD
    // =================================================

    if (document.getElementById('owner-property-map')) {

        console.log("🏠 OWNER DASHBOARD DETECTED");

        setupOwnerPropertyMap();

        setupPropertyForm();

        loadOwnerInfo();

        loadOwnerProperties();

        loadOwnerEnquiries();

        loadUserFavorites();
    }


    // =================================================
    // USER DASHBOARD
    // =================================================

    if (document.getElementById('enquiries-tbody')) {

        console.log("👤 USER DASHBOARD DETECTED");

        loadUserFavorites();

        loadUserEnquiries();
    }

});


// =====================================================
// CHECK AUTHENTICATION
// =====================================================

function checkAuthentication() {

    const token = localStorage.getItem('token');

    if (!token) {

        alert('Please login first.');

        window.location.href = 'login.html';

        return false;
    }

    console.log("✅ Authentication token found");

    return true;
}


// =====================================================
// LOGOUT
// =====================================================

function setupLogout() {

    const logoutBtn =
        document.getElementById('logout-btn');

    if (!logoutBtn) {
        return;
    }

    logoutBtn.addEventListener('click', function () {

        localStorage.removeItem('token');

        localStorage.removeItem('user');

        window.location.href = 'login.html';

    });
}


// =====================================================
// SHOW / HIDE USER DASHBOARD SECTIONS
// =====================================================

function showSection(sectionId, clickedLink) {

    console.log(
        "🔥 Switching section:",
        sectionId
    );


    const sections =
        document.querySelectorAll(
            '.main-content section'
        );


    sections.forEach(function (section) {

        section.classList.add('hidden');

    });


    const selectedSection =
        document.getElementById(sectionId);


    if (selectedSection) {

        selectedSection.classList.remove('hidden');

    }


    const sidebarLinks =
        document.querySelectorAll(
            '.sidebar a'
        );


    sidebarLinks.forEach(function (link) {

        link.classList.remove('active');

    });


    if (clickedLink) {

        clickedLink.classList.add('active');

    }


    if (sectionId === 'favorites-section') {

        loadUserFavorites();

    }


    if (sectionId === 'enquiries-section') {

        loadUserEnquiries();

    }

}


window.showSection = showSection;


// =====================================================
// IMAGE URL HELPER
// =====================================================

function getImageUrl(image) {

    if (!image) {

        return '';

    }


    image =
        String(image).trim();


    // ---------------------------------------------
    // Full URL
    // ---------------------------------------------

    if (
        image.startsWith('http://') ||
        image.startsWith('https://')
    ) {

        return image;

    }


    // ---------------------------------------------
    // /uploads/image.jpg
    // ---------------------------------------------

    if (
        image.startsWith('/uploads/')
    ) {

        return BACKEND_URL + image;

    }


    // ---------------------------------------------
    // uploads/image.jpg
    // ---------------------------------------------

    if (
        image.startsWith('uploads/')
    ) {

        return BACKEND_URL + '/' + image;

    }


    // ---------------------------------------------
    // Just filename
    // ---------------------------------------------

    return BACKEND_URL + '/uploads/' + image;

}


// =====================================================
// PARSE PROPERTY IMAGES
// =====================================================

function getFirstPropertyImage(imagesValue) {

    if (!imagesValue) {

        return '';

    }


    try {

        // Already an array
        if (Array.isArray(imagesValue)) {

            if (imagesValue.length > 0) {

                return getImageUrl(
                    imagesValue[0]
                );

            }

            return '';

        }


        // String value
        if (
            typeof imagesValue === 'string'
        ) {

            const imageValue =
                imagesValue.trim();


            if (!imageValue) {

                return '';

            }


            // JSON array
            if (
                imageValue.startsWith('[')
            ) {

                const parsed =
                    JSON.parse(imageValue);


                if (
                    Array.isArray(parsed) &&
                    parsed.length > 0
                ) {

                    return getImageUrl(
                        parsed[0]
                    );

                }

                return '';

            }


            // Single image URL/path
            return getImageUrl(
                imageValue
            );

        }

    }

    catch (error) {

        console.warn(
            "⚠️ Image parsing error:",
            error
        );

    }


    return '';

}


// =====================================================
// OWNER INFORMATION
// =====================================================

async function loadOwnerInfo() {

    const ownerInfo =
        document.getElementById('owner-info');

    if (!ownerInfo) {
        return;
    }


    try {

        const user =
            JSON.parse(
                localStorage.getItem('user')
            );


        if (!user) {

            ownerInfo.innerHTML = `
                <p>
                    Owner information not available.
                </p>
            `;

            return;
        }


        ownerInfo.innerHTML = `

            <div style="
                display:grid;
                grid-template-columns:
                    repeat(
                        auto-fit,
                        minmax(200px, 1fr)
                    );
                gap:1rem;
            ">

                <div>
                    <strong>Name</strong>
                    <p>
                        ${escapeHTML(user.name || '-')}
                    </p>
                </div>


                <div>
                    <strong>Email</strong>
                    <p>
                        ${escapeHTML(user.email || '-')}
                    </p>
                </div>


                <div>
                    <strong>Phone</strong>
                    <p>
                        ${escapeHTML(user.phone || '-')}
                    </p>
                </div>


                <div>
                    <strong>Role</strong>
                    <p>
                        ${escapeHTML(user.role || '-')}
                    </p>
                </div>


                <div>
                    <strong>Status</strong>
                    <p>
                        ${escapeHTML(user.status || '-')}
                    </p>
                </div>

            </div>

        `;

    }

    catch (error) {

        console.error(
            "❌ Owner Info Error:",
            error
        );


        ownerInfo.innerHTML = `
            <p style="color:red;">
                Failed to load owner information.
            </p>
        `;

    }

}


// =====================================================
// OWNER PROPERTY MAP
// =====================================================

function setupOwnerPropertyMap() {

    const mapElement =
        document.getElementById(
            'owner-property-map'
        );


    if (!mapElement) {

        console.log(
            "ℹ️ Owner map element not found"
        );

        return;
    }


    if (typeof L === 'undefined') {

        console.error(
            "❌ Leaflet JS is not loaded"
        );


        mapElement.innerHTML = `
            <div style="
                height:100%;
                display:flex;
                align-items:center;
                justify-content:center;
                text-align:center;
                color:red;
                font-weight:600;
                padding:20px;
            ">
                Map failed to load.
                Please check your internet connection.
            </div>
        `;

        return;
    }


    if (ownerMap !== null) {

        console.log(
            "⚠️ Owner map already initialized"
        );

        return;
    }


    console.log(
        "🔥 Initializing Owner Property Map..."
    );


    try {

        ownerMap =
            L.map(
                'owner-property-map'
            ).setView(
                [13.0827, 80.2707],
                11
            );


        L.tileLayer(
            'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                maxZoom: 19,

                attribution:
                    '&copy; OpenStreetMap contributors'
            }
        ).addTo(ownerMap);


        console.log(
            "✅ OpenStreetMap tiles added"
        );


        ownerMap.on(
            'click',
            function (e) {

                const latitude =
                    e.latlng.lat.toFixed(8);


                const longitude =
                    e.latlng.lng.toFixed(8);


                console.log(
                    "📍 Location selected:",
                    latitude,
                    longitude
                );


                const latInput =
                    document.getElementById(
                        'prop-lat'
                    );


                if (latInput) {

                    latInput.value =
                        latitude;

                }


                const lngInput =
                    document.getElementById(
                        'prop-lng'
                    );


                if (lngInput) {

                    lngInput.value =
                        longitude;

                }


                if (ownerMarker) {

                    ownerMap.removeLayer(
                        ownerMarker
                    );

                }


                ownerMarker =
                    L.marker([
                        e.latlng.lat,
                        e.latlng.lng
                    ])
                    .addTo(ownerMap);


                ownerMarker
                    .bindPopup(`
                        <strong>
                            Property Location
                        </strong>
                        <br>
                        Latitude:
                        ${latitude}
                        <br>
                        Longitude:
                        ${longitude}
                    `)
                    .openPopup();

            }
        );


        setTimeout(
            function () {

                if (ownerMap) {

                    ownerMap.invalidateSize();

                }

            },
            500
        );


        console.log(
            "✅ OWNER MAP LOADED SUCCESSFULLY"
        );


    }

    catch (error) {

        console.error(
            "❌ OWNER MAP ERROR:",
            error
        );

    }

}


// =====================================================
// OWNER PROPERTY FORM
// =====================================================

function setupPropertyForm() {

    const form =
        document.getElementById(
            'add-property-form'
        );


    if (!form) {

        console.log(
            "ℹ️ Property form not found"
        );

        return;
    }


    console.log(
        "🔥 Property form ready"
    );


    const imageInput =
        document.getElementById(
            'property-images'
        );


    const imagePreview =
        document.getElementById(
            'image-preview'
        );


    // =================================================
    // IMAGE PREVIEW
    // =================================================

    if (
        imageInput &&
        imagePreview
    ) {

        imageInput.addEventListener(
            'change',
            function () {

                imagePreview.innerHTML = '';


                const files =
                    Array.from(
                        imageInput.files
                    );


                if (files.length > 10) {

                    alert(
                        'You can upload maximum 10 images.'
                    );

                    imageInput.value = '';

                    return;
                }


                files.forEach(
                    function (file) {

                        if (
                            !file.type.startsWith(
                                'image/'
                            )
                        ) {
                            return;
                        }


                        if (
                            file.size >
                            5 * 1024 * 1024
                        ) {

                            alert(
                                `${file.name} is larger than 5 MB.`
                            );

                            return;
                        }


                        const reader =
                            new FileReader();


                        reader.onload =
                            function (event) {

                                const wrapper =
                                    document.createElement(
                                        'div'
                                    );


                                wrapper.style.width =
                                    '120px';

                                wrapper.style.height =
                                    '90px';

                                wrapper.style.borderRadius =
                                    '8px';

                                wrapper.style.overflow =
                                    'hidden';

                                wrapper.style.border =
                                    '1px solid var(--border-color)';

                                wrapper.style.background =
                                    '#f5f5f5';

                                wrapper.style.display =
                                    'flex';

                                wrapper.style.alignItems =
                                    'center';

                                wrapper.style.justifyContent =
                                    'center';


                                const img =
                                    document.createElement(
                                        'img'
                                    );


                                img.src =
                                    event.target.result;


                                img.style.width =
                                    '100%';

                                img.style.height =
                                    '100%';

                                // FIXED:
                                // Show complete uploaded image
                                img.style.objectFit =
                                    'contain';


                                wrapper.appendChild(
                                    img
                                );


                                imagePreview.appendChild(
                                    wrapper
                                );

                            };


                        reader.readAsDataURL(
                            file
                        );

                    }
                );

            }
        );

    }


    // =================================================
    // SUBMIT PROPERTY
    // =================================================

    form.addEventListener(
        'submit',
        async function (e) {

            e.preventDefault();


            console.log(
                "🔥 PROPERTY FORM SUBMITTED"
            );


            const formData =
                new FormData();


            formData.append(
                'title',
                document
                    .getElementById(
                        'prop-title'
                    )
                    .value
                    .trim()
            );


            formData.append(
                'property_type',
                document
                    .getElementById(
                        'prop-type'
                    )
                    .value
            );


            formData.append(
                'price',
                document
                    .getElementById(
                        'prop-price'
                    )
                    .value
            );


            formData.append(
                'sale_rent',
                document
                    .getElementById(
                        'prop-purpose'
                    )
                    .value
            );


            formData.append(
                'location',
                document
                    .getElementById(
                        'prop-location'
                    )
                    .value
                    .trim()
            );


            formData.append(
                'address',
                document
                    .getElementById(
                        'prop-address'
                    )
                    .value
                    .trim()
            );


            formData.append(
                'area',
                document
                    .getElementById(
                        'prop-area'
                    )
                    .value
            );


            formData.append(
                'bhk',
                document
                    .getElementById(
                        'prop-bhk'
                    )
                    .value || ''
            );


            formData.append(
                'latitude',
                document
                    .getElementById(
                        'prop-lat'
                    )
                    .value || ''
            );


            formData.append(
                'longitude',
                document
                    .getElementById(
                        'prop-lng'
                    )
                    .value || ''
            );


            formData.append(
                'description',
                document
                    .getElementById(
                        'prop-desc'
                    )
                    .value
                    .trim()
            );


            // -----------------------------------------
            // IMAGES
            // -----------------------------------------

            if (
                imageInput &&
                imageInput.files.length > 0
            ) {

                const files =
                    Array.from(
                        imageInput.files
                    );


                files
                    .slice(0, 10)
                    .forEach(
                        function (file) {

                            formData.append(
                                'images',
                                file
                            );

                        }
                    );

            }


            // -----------------------------------------
            // SEND API
            // -----------------------------------------

            try {

                const response =
                    await apiFetch(
                        '/properties',
                        {
                            method: 'POST',
                            body: formData
                        }
                    );


                console.log(
                    "✅ PROPERTY RESPONSE:",
                    response
                );


                alert(
                    'Property added successfully! Waiting for admin approval.'
                );


                form.reset();


                if (imagePreview) {

                    imagePreview.innerHTML =
                        '';

                }


                if (ownerMarker) {

                    ownerMap.removeLayer(
                        ownerMarker
                    );

                    ownerMarker = null;

                }


                loadOwnerProperties();


            }

            catch (error) {

                console.error(
                    "❌ ADD PROPERTY ERROR:",
                    error
                );


                alert(
                    'Failed to add property: ' +
                    error.message
                );

            }

        }
    );

}


// =====================================================
// LOAD OWNER PROPERTIES
// =====================================================

async function loadOwnerProperties() {

    const list =
        document.getElementById(
            'my-properties-list'
        );


    if (!list) {
        return;
    }


    try {

        console.log(
            "🔥 Loading owner properties..."
        );


        const response =
            await apiFetch(
                '/properties/owner'
            );

        if (!response || !Array.isArray(response.properties)) {
            throw new Error(
                'Owner properties response did not include a properties list.'
            );
        }

        const properties = response.properties;


        console.log(
            "OWNER PROPERTIES:",
            properties
        );


        list.innerHTML = '';


        if (
            !properties ||
            properties.length === 0
        ) {

            list.innerHTML = `
                <p>
                    No properties added yet.
                </p>
            `;

            return;
        }


        properties.forEach(
            function (property) {

                const card =
                    document.createElement(
                        'div'
                    );


                card.className =
                    'property-card';


                // =================================================
                // IMAGE
                // =================================================

                const imageUrl =
                    getFirstPropertyImage(
                        property.images
                    );


                console.log(
                    "🏠 Property Image:",
                    property.title,
                    imageUrl
                );


                const imageHTML =
                    imageUrl
                        ? `
                            <div
                                style="
                                    width:100%;
                                    height:220px;
                                    background:#f5f5f5;
                                    display:flex;
                                    align-items:center;
                                    justify-content:center;
                                    overflow:hidden;
                                    border-radius:
                                        10px 10px 0 0;
                                "
                            >

                                <img
                                    src="${escapeHTML(imageUrl)}"
                                    alt="Property Image"
                                    style="
                                        width:100%;
                                        height:100%;
                                        object-fit:contain;
                                        display:block;
                                    "
                                    onerror="
                                        this.onerror=null;
                                        this.parentElement.innerHTML=
                                        '<div style=\\'
                                            display:flex;
                                            align-items:center;
                                            justify-content:center;
                                            width:100%;
                                            height:100%;
                                            color:#777;
                                        \\'>No Image</div>';
                                    "
                                >

                            </div>
                          `
                        : `
                            <div
                                style="
                                    height:220px;
                                    display:flex;
                                    align-items:center;
                                    justify-content:center;
                                    background:#f3f3f3;
                                    border-radius:
                                        10px 10px 0 0;
                                    color:#777;
                                "
                            >
                                No Image
                            </div>
                          `;


                // =================================================
                // CARD
                // =================================================

                card.innerHTML = `

                    ${imageHTML}

                    <div
                        class="property-info"
                        style="padding:1rem;"
                    >

                        <h3>
                            ${escapeHTML(
                                property.title || '-'
                            )}
                        </h3>


                        <p>
                            <strong>Type:</strong>
                            ${escapeHTML(
                                property.property_type || '-'
                            )}
                        </p>


                        <p>
                            <strong>Price:</strong>
                            ₹${formatPrice(
                                property.price
                            )}
                        </p>


                        <p>
                            <strong>Location:</strong>
                            ${escapeHTML(
                                property.location || '-'
                            )}
                        </p>


                        <p>
                            <strong>Purpose:</strong>
                            ${escapeHTML(
                                property.sale_rent || '-'
                            )}
                        </p>


                        <p>
                            <strong>Area:</strong>
                            ${escapeHTML(
                                property.area || '-'
                            )}
                            sq.ft
                        </p>


                        <p>
                            <strong>BHK:</strong>
                            ${property.bhk || '-'}
                        </p>


                        <p>
                            <strong>Status:</strong>
                            <span style="
                                font-weight:bold;
                            ">
                                ${escapeHTML(
                                    property.status || '-'
                                )}
                            </span>
                        </p>


                        <div style="
                            margin-top:1rem;
                            display:flex;
                            gap:0.5rem;
                            flex-wrap:wrap;
                        ">

                            <a
                                href="property-details.html?id=${property.id}"
                                class="btn btn-outline"
                            >
                                View
                            </a>

                        </div>

                    </div>

                `;


                list.appendChild(card);

            }
        );


    }

    catch (error) {

        console.error(
            "❌ Owner Properties Error:",
            error
        );


        list.innerHTML = `
            <p style="color:red;">
                ${escapeHTML(error.message)}
            </p>
        `;

    }

}


// =====================================================
// LOAD OWNER ENQUIRIES
// =====================================================

async function loadOwnerEnquiries() {

    const tbody =
        document.getElementById(
            'owner-enquiries-tbody'
        );


    if (!tbody) {
        return;
    }


    try {

        console.log(
            "🔥 Loading owner enquiries..."
        );


        const enquiries =
            await apiFetch(
                '/enquiries'
            );


        console.log(
            "OWNER ENQUIRIES:",
            enquiries
        );


        tbody.innerHTML = '';


        if (
            !enquiries ||
            enquiries.length === 0
        ) {

            tbody.innerHTML = `
                <tr>
                    <td
                        colspan="6"
                        style="
                            text-align:center;
                            padding:2rem;
                        "
                    >
                        No enquiries found.
                    </td>
                </tr>
            `;

            return;
        }


        enquiries.forEach(
            function (enquiry) {

                const row =
                    document.createElement(
                        'tr'
                    );


                const currentStatus =
                    String(
                        enquiry.status ||
                        'PENDING'
                    ).toUpperCase();


                let statusColor =
                    '#f59e0b';


                if (
                    currentStatus ===
                    'VIEWED'
                ) {

                    statusColor =
                        '#3b82f6';

                }


                if (
                    currentStatus ===
                    'RESPONDED'
                ) {

                    statusColor =
                        '#8b5cf6';

                }


                if (
                    currentStatus ===
                    'CLOSED'
                ) {

                    statusColor =
                        '#22c55e';

                }


                row.innerHTML = `

                    <td>
                        ${escapeHTML(
                            enquiry.property_title ||
                            enquiry.title ||
                            '-'
                        )}
                    </td>


                    <td>
                        ${escapeHTML(
                            enquiry.enquirer_name ||
                            enquiry.user_name ||
                            enquiry.name ||
                            '-'
                        )}
                    </td>


                    <td>
                        ${escapeHTML(
                            enquiry.enquirer_email ||
                            enquiry.user_email ||
                            enquiry.email ||
                            '-'
                        )}
                    </td>


                    <td>
                        ${escapeHTML(
                            enquiry.message ||
                            '-'
                        )}
                    </td>


                    <td>

                        <span
                            style="
                                display:inline-block;
                                padding:6px 12px;
                                border-radius:20px;
                                color:white;
                                background:${statusColor};
                                font-size:13px;
                                font-weight:600;
                            "
                        >
                            ${escapeHTML(
                                currentStatus
                            )}
                        </span>

                    </td>


                    <td>

                        <select
                            onchange="
                                updateEnquiryStatus(
                                    ${enquiry.id},
                                    this.value
                                )
                            "
                            style="
                                padding:8px 10px;
                                border:1px solid #ddd;
                                border-radius:6px;
                                cursor:pointer;
                                background:white;
                            "
                        >

                            <option
                                value="PENDING"
                                ${
                                    currentStatus ===
                                    'PENDING'
                                        ? 'selected'
                                        : ''
                                }
                            >
                                Pending
                            </option>


                            <option
                                value="VIEWED"
                                ${
                                    currentStatus ===
                                    'VIEWED'
                                        ? 'selected'
                                        : ''
                                }
                            >
                                Viewed
                            </option>


                            <option
                                value="RESPONDED"
                                ${
                                    currentStatus ===
                                    'RESPONDED'
                                        ? 'selected'
                                        : ''
                                }
                            >
                                Responded
                            </option>


                            <option
                                value="CLOSED"
                                ${
                                    currentStatus ===
                                    'CLOSED'
                                        ? 'selected'
                                        : ''
                                }
                            >
                                Closed
                            </option>

                        </select>

                    </td>

                `;


                tbody.appendChild(row);

            }
        );


    }

    catch (error) {

        console.error(
            "❌ Owner Enquiries Error:",
            error
        );


        tbody.innerHTML = `
            <tr>
                <td
                    colspan="6"
                    style="
                        text-align:center;
                        color:red;
                        padding:2rem;
                    "
                >
                    ${escapeHTML(
                        error.message
                    )}
                </td>
            </tr>
        `;

    }

}


// =====================================================
// UPDATE ENQUIRY STATUS
// =====================================================

async function updateEnquiryStatus(
    enquiryId,
    newStatus
) {

    try {

        console.log(
            "🔥 Updating enquiry status:",
            enquiryId,
            newStatus
        );


        await apiFetch(
            `/enquiries/${enquiryId}/status`,
            {
                method: 'PUT',

                body: JSON.stringify({
                    status: newStatus
                })
            }
        );


        console.log(
            "✅ Enquiry status updated successfully"
        );


        await loadOwnerEnquiries();


    }

    catch (error) {

        console.error(
            "❌ Update Enquiry Status Error:",
            error
        );


        alert(
            'Failed to update enquiry status: ' +
            error.message
        );


        loadOwnerEnquiries();

    }

}


window.updateEnquiryStatus =
    updateEnquiryStatus;


// =====================================================
// LOAD USER FAVORITES
// =====================================================

async function loadUserFavorites() {

    const list =
        document.getElementById(
            'favorites-list'
        );


    if (!list) {
        return;
    }


    try {

        console.log(
            "🔥 Loading user favorites..."
        );


        const favorites =
            await apiFetch(
                '/favorites'
            );


        console.log(
            "USER FAVORITES:",
            favorites
        );


        list.innerHTML = '';


        if (
            !favorites ||
            favorites.length === 0
        ) {

            list.innerHTML = `
                <div style="
                    grid-column:1 / -1;
                    text-align:center;
                    padding:2rem;
                ">

                    <h3>
                        No Favorites Yet
                    </h3>

                    <p>
                        You haven't added any
                        properties to your favorites.
                    </p>

                    <a
                        href="properties.html"
                        class="btn"
                        style="margin-top:1rem;"
                    >
                        Browse Properties
                    </a>

                </div>
            `;

            return;
        }


        favorites.forEach(
            function (property) {

                const card =
                    document.createElement(
                        'div'
                    );


                card.className =
                    'property-card';


                // =================================================
                // FAVORITE IMAGE
                // =================================================

                const imageUrl =
                    getFirstPropertyImage(
                        property.images
                    );


                console.log(
                    "❤️ Favorite Image:",
                    property.title,
                    imageUrl
                );


                const imageHTML =
                    imageUrl
                        ? `
                            <div
                                style="
                                    width:100%;
                                    height:220px;
                                    background:#f5f5f5;
                                    display:flex;
                                    align-items:center;
                                    justify-content:center;
                                    overflow:hidden;
                                    border-radius:
                                        10px 10px 0 0;
                                "
                            >

                                <img
                                    src="${escapeHTML(imageUrl)}"
                                    alt="Property Image"
                                    style="
                                        width:100%;
                                        height:100%;
                                        object-fit:contain;
                                        display:block;
                                    "
                                    onerror="
                                        this.onerror=null;
                                        this.parentElement.innerHTML=
                                        '<div style=\\'
                                            display:flex;
                                            align-items:center;
                                            justify-content:center;
                                            width:100%;
                                            height:100%;
                                            color:#777;
                                        \\'>No Image</div>';
                                    "
                                >

                            </div>
                          `
                        : `
                            <div style="
                                height:220px;
                                display:flex;
                                align-items:center;
                                justify-content:center;
                                background:#f3f3f3;
                                border-radius:
                                    10px 10px 0 0;
                                color:#777;
                            ">
                                No Image
                            </div>
                          `;


                card.innerHTML = `

                    ${imageHTML}

                    <div
                        class="property-info"
                        style="padding:1rem;"
                    >

                        <h3>
                            ${escapeHTML(
                                property.title || '-'
                            )}
                        </h3>


                        <p>
                            ₹${formatPrice(
                                property.price
                            )}
                        </p>


                        <p>
                            ${escapeHTML(
                                property.location || '-'
                            )}
                        </p>


                        <div style="
                            margin-top:1rem;
                            display:flex;
                            gap:0.5rem;
                            flex-wrap:wrap;
                        ">

                            <a
                                href="property-details.html?id=${property.id}"
                                class="btn btn-outline"
                            >
                                View
                            </a>


                            <button
                                onclick="
                                    removeFavorite(
                                        ${property.favorite_id}
                                    )
                                "
                                class="btn"
                                style="
                                    background:var(--danger);
                                    color:white;
                                    border:none;
                                "
                            >
                                Remove
                            </button>

                        </div>

                    </div>

                `;


                list.appendChild(card);

            }
        );


    }

    catch (error) {

        console.error(
            "❌ Favorites Error:",
            error
        );


        list.innerHTML = `
            <p style="color:red;">
                Failed to load favorites.
            </p>
        `;

    }

}


// =====================================================
// REMOVE FAVORITE
// =====================================================

async function removeFavorite(
    favoriteId
) {

    if (
        !confirm(
            'Remove this property from favorites?'
        )
    ) {

        return;
    }


    try {

        await apiFetch(
            `/favorites/${favoriteId}`,
            {
                method: 'DELETE'
            }
        );


        alert(
            'Property removed from favorites.'
        );


        loadUserFavorites();


    }

    catch (error) {

        console.error(
            "❌ Remove Favorite Error:",
            error
        );


        alert(
            'Failed to remove favorite: ' +
            error.message
        );

    }

}


window.removeFavorite =
    removeFavorite;


// =====================================================
// LOAD USER ENQUIRIES
// =====================================================

async function loadUserEnquiries() {

    const tbody =
        document.getElementById(
            'enquiries-tbody'
        );


    if (!tbody) {
        return;
    }


    try {

        console.log(
            "🔥 Loading user enquiries..."
        );


        const enquiries =
            await apiFetch(
                '/enquiries'
            );


        console.log(
            "USER ENQUIRIES:",
            enquiries
        );


        tbody.innerHTML = '';


        if (
            !enquiries ||
            enquiries.length === 0
        ) {

            tbody.innerHTML = `
                <tr>

                    <td
                        colspan="3"
                        style="
                            text-align:center;
                            padding:2rem;
                        "
                    >
                        No enquiries found.
                    </td>

                </tr>
            `;

            return;
        }


        enquiries.forEach(
            function (enquiry) {

                const row =
                    document.createElement(
                        'tr'
                    );


                const currentStatus =
                    String(
                        enquiry.status ||
                        'PENDING'
                    ).toUpperCase();


                let statusColor =
                    '#f59e0b';


                if (
                    currentStatus ===
                    'VIEWED'
                ) {

                    statusColor =
                        '#3b82f6';

                }


                if (
                    currentStatus ===
                    'RESPONDED'
                ) {

                    statusColor =
                        '#8b5cf6';

                }


                if (
                    currentStatus ===
                    'CLOSED'
                ) {

                    statusColor =
                        '#22c55e';

                }


                row.innerHTML = `

                    <td style="padding:1rem;">
                        ${escapeHTML(
                            enquiry.property_title ||
                            enquiry.title ||
                            '-'
                        )}
                    </td>


                    <td style="padding:1rem;">
                        ${escapeHTML(
                            enquiry.message ||
                            '-'
                        )}
                    </td>


                    <td style="padding:1rem;">

                        <span
                            style="
                                display:inline-block;
                                padding:6px 12px;
                                border-radius:20px;
                                color:white;
                                background:${statusColor};
                                font-size:13px;
                                font-weight:600;
                            "
                        >
                            ${escapeHTML(
                                currentStatus
                            )}
                        </span>

                    </td>

                `;


                tbody.appendChild(row);

            }
        );


    }

    catch (error) {

        console.error(
            "❌ User Enquiries Error:",
            error
        );


        tbody.innerHTML = `
            <tr>

                <td
                    colspan="3"
                    style="
                        text-align:center;
                        color:red;
                        padding:2rem;
                    "
                >
                    Failed to load enquiries.
                </td>

            </tr>
        `;

    }

}


// =====================================================
// FORMAT PRICE
// =====================================================

function formatPrice(price) {

    if (
        price === null ||
        price === undefined ||
        price === ''
    ) {

        return '-';
    }


    const number =
        Number(price);


    if (Number.isNaN(number)) {

        return price;
    }


    return number.toLocaleString(
        'en-IN'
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

        return '';
    }


    return String(value)

        .replace(
            /&/g,
            '&amp;'
        )

        .replace(
            /</g,
            '&lt;'
        )

        .replace(
            />/g,
            '&gt;'
        )

        .replace(
            /"/g,
            '&quot;'
        )

        .replace(
            /'/g,
            '&#039;'
        );

}