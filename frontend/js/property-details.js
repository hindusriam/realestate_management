// =====================================================
// PROPERTY DETAILS PAGE
// =====================================================

document.addEventListener('DOMContentLoaded', () => {

    const urlParams =
        new URLSearchParams(window.location.search);

    const propertyId =
        urlParams.get('id');

    if (propertyId) {

        loadPropertyDetails(propertyId);

    } else {

        const contentDiv =
            document.getElementById('property-content');

        if (contentDiv) {

            contentDiv.innerHTML = `
                <p style="color: red;">
                    Property ID not provided.
                </p>
            `;

        }

    }

});


// =====================================================
// LOAD PROPERTY DETAILS
// =====================================================

async function loadPropertyDetails(id) {

    const contentDiv =
        document.getElementById('property-content');

    if (!contentDiv) {
        return;
    }

    try {

        contentDiv.innerHTML = `
            <p>Loading property details...</p>
        `;

        const response =
            await apiFetch(`/properties/${id}`);

        if (!response || !response.property) {
            throw new Error(
                'Property details response did not include a property.'
            );
        }

        const prop = response.property;

        console.log(
            'PROPERTY DETAILS:',
            prop
        );


        // =================================================
        // HANDLE IMAGES
        // =================================================

        let images = [];

        try {

            if (Array.isArray(prop.images)) {

                images = prop.images;

            }

            else if (
                typeof prop.images === 'string'
            ) {

                const imageValue =
                    prop.images.trim();


                if (imageValue.startsWith('[')) {

                    images =
                        JSON.parse(imageValue);

                }

                else if (
                    imageValue.startsWith('http')
                ) {

                    images = [
                        imageValue
                    ];

                }

                else if (
                    imageValue.startsWith('/uploads/')
                ) {

                    images = [
                        imageValue
                    ];

                }

                else if (
                    imageValue.startsWith('uploads/')
                ) {

                    images = [
                        '/' + imageValue
                    ];

                }

            }

        }

        catch (error) {

            console.warn(
                'Image parsing error:',
                error
            );

            images = [];

        }


        // =================================================
        // FIX IMAGE URL
        // =================================================

        function getImageUrl(image) {

            if (!image) {

                return 'https://via.placeholder.com/800x400?text=No+Image';

            }

            image =
                String(image).trim();


            // Full URL
            if (
                image.startsWith('http://') ||
                image.startsWith('https://')
            ) {

                return image;

            }


            // /uploads/image.jpg
            if (
                image.startsWith('/uploads/')
            ) {

                return `http://localhost:5000${image}`;

            }


            // uploads/image.jpg
            if (
                image.startsWith('uploads/')
            ) {

                return `http://localhost:5000/${image}`;

            }


            // Just filename
            return `http://localhost:5000/uploads/${image}`;

        }


        const mainImg =
            images.length > 0
                ? getImageUrl(images[0])
                : 'https://via.placeholder.com/800x400?text=No+Image';


        console.log(
            'MAIN IMAGE:',
            mainImg
        );


        // =================================================
        // OWNER VERIFICATION
        // =================================================

        const ownerStatus =
            String(
                prop.owner_status || ''
            ).toUpperCase();


        const badge =
            ownerStatus === 'VERIFIED'
                ? `
                    <span class="badge verified-badge">
                        ✓ Verified Owner
                    </span>
                `
                : '';


        // =================================================
        // MAP
        // =================================================

        let mapHtml = '';

        if (
            prop.latitude &&
            prop.longitude
        ) {

            mapHtml = `
                <div
                    id="property-map-details"
                    style="
                        width: 100%;
                        height: 300px;
                        border-radius: 8px;
                        margin-top: 1rem;
                        z-index: 1;
                    "
                ></div>
            `;

        }


        // =================================================
        // PRICE
        // =================================================

        const price =
            Number(
                prop.price || 0
            ).toLocaleString('en-IN');


        // =================================================
        // DISPLAY PROPERTY
        // =================================================

        contentDiv.innerHTML = `

            <div
                style="
                    display: flex;
                    gap: 2rem;
                    flex-wrap: wrap;
                "
            >

                <!-- =========================================
                     LEFT SIDE
                     ========================================= -->

                <div
                    style="
                        flex: 2;
                        min-width: 300px;
                    "
                >

                    <!-- MAIN PROPERTY IMAGE -->

                    <div
                        style="
                            width: 100%;
                            height: 400px;
                            border-radius: 8px;
                            overflow: hidden;
                            background: #f5f5f5;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        "
                    >

                        <img
                            src="${escapeHtml(mainImg)}"
                            alt="${escapeHtml(
                                prop.title || 'Property'
                            )}"
                            style="
                                width: 100%;
                                height: 100%;
                                object-fit: contain;
                                display: block;
                            "
                            onerror="
                                this.onerror=null;
                                this.src='https://via.placeholder.com/800x400?text=No+Image';
                            "
                        >

                    </div>

                    <!-- DESCRIPTION -->

                    <div
                        style="
                            margin-top: 2rem;
                            background: white;
                            padding: 2rem;
                            border-radius: 8px;
                            box-shadow:
                                0 2px 4px
                                rgba(0,0,0,0.1);
                        "
                    >

                        <h2
                            style="
                                color:
                                    var(--primary-color);
                            "
                        >
                            Description
                        </h2>

                        <p
                            style="
                                margin-top: 1rem;
                                white-space: pre-wrap;
                            "
                        >
                            ${escapeHtml(
                                prop.description ||
                                'No description available.'
                            )}
                        </p>

                    </div>

                </div>


                <!-- =========================================
                     RIGHT SIDE
                     ========================================= -->

                <div
                    style="
                        flex: 1;
                        min-width: 300px;
                    "
                >

                    <div
                        style="
                            background: white;
                            padding: 2rem;
                            border-radius: 8px;
                            box-shadow:
                                0 2px 4px
                                rgba(0,0,0,0.1);
                        "
                    >

                        <span class="badge">

                            ${escapeHtml(
                                prop.property_type ||
                                'Property'
                            )}

                            -

                            ${escapeHtml(
                                prop.sale_rent ||
                                ''
                            )}

                        </span>


                        <h1
                            style="
                                margin: 1rem 0;
                                font-size: 1.8rem;
                                color:
                                    var(--primary-color);
                            "
                        >
                            ${escapeHtml(
                                prop.title ||
                                'Property'
                            )}
                        </h1>


                        <p
                            style="
                                font-size: 2rem;
                                font-weight: bold;
                                margin-bottom: 1rem;
                            "
                        >
                            ₹${price}
                        </p>


                        <!-- PROPERTY INFO -->

                        <div
                            style="
                                border-top:
                                    1px solid
                                    var(--border-color);
                                padding-top: 1rem;
                                margin-top: 1rem;
                            "
                        >

                            <p>
                                <strong>
                                    Location:
                                </strong>

                                ${escapeHtml(
                                    prop.location ||
                                    'N/A'
                                )}
                            </p>

                            <p>
                                <strong>
                                    Address:
                                </strong>

                                ${escapeHtml(
                                    prop.address ||
                                    'N/A'
                                )}
                            </p>

                            <p>
                                <strong>
                                    BHK:
                                </strong>

                                ${escapeHtml(
                                    prop.bhk ||
                                    'N/A'
                                )}
                            </p>

                            <p>
                                <strong>
                                    Area:
                                </strong>

                                ${escapeHtml(
                                    prop.area ||
                                    'N/A'
                                )}
                                sqft
                            </p>

                        </div>


                        <!-- OWNER INFO -->

                        <div
                            style="
                                border-top:
                                    1px solid
                                    var(--border-color);
                                padding-top: 1rem;
                                margin-top: 1rem;
                            "
                        >

                            <h3
                                style="
                                    margin-bottom:
                                        0.5rem;
                                "
                            >
                                Owner Details
                                ${badge}
                            </h3>

                            <p>
                                <strong>
                                    Name:
                                </strong>

                                ${escapeHtml(
                                    prop.owner_name ||
                                    'N/A'
                                )}
                            </p>

                            <p>
                                <strong>
                                    Phone:
                                </strong>

                                ${escapeHtml(
                                    prop.owner_phone ||
                                    'N/A'
                                )}
                            </p>

                        </div>


                        <!-- SEND ENQUIRY -->

                        <button
                            class="btn btn-primary mt-2"
                            style="width: 100%;"
                            onclick="openEnquiryForm(${prop.id})"
                        >
                            Send Enquiry
                        </button>

                    </div>


                    ${mapHtml}

                </div>

            </div>


            <!-- =================================================
                 AI RECOMMENDATIONS
                 ================================================= -->

            <div
                id="ai-recommendations-section"
                style="
                    margin-top: 2rem;
                    background: white;
                    padding: 2rem;
                    border-radius: 10px;
                    box-shadow:
                        0 2px 6px
                        rgba(0,0,0,0.1);
                "
            >

                <h2
                    style="
                        color: var(--primary-color);
                        margin-bottom: 0.5rem;
                    "
                >
                    🤖 AI Recommended Properties
                </h2>

                <p
                    style="
                        color: #666;
                        margin-bottom: 1.5rem;
                    "
                >
                    Properties recommended using
                    content-based similarity.
                </p>

                <div
                    id="ai-recommendations-list"
                    style="
                        display: grid;
                        grid-template-columns:
                            repeat(
                                auto-fit,
                                minmax(220px, 1fr)
                            );
                        gap: 1.5rem;
                    "
                >

                    <p>
                        Finding similar properties...
                    </p>

                </div>

            </div>

        `;

        // =================================================
        // INITIALIZE MAP
        // =================================================

        if (
            prop.latitude &&
            prop.longitude &&
            typeof L !== 'undefined'
        ) {

            const latitude =
                parseFloat(prop.latitude);

            const longitude =
                parseFloat(prop.longitude);


            if (
                !Number.isNaN(latitude) &&
                !Number.isNaN(longitude)
            ) {

                const map =
                    L.map(
                        'property-map-details'
                    ).setView(
                        [
                            latitude,
                            longitude
                        ],
                        15
                    );


                L.tileLayer(
                    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                    {
                        maxZoom: 19,

                        attribution:
                            '&copy; OpenStreetMap contributors'
                    }
                ).addTo(map);


                L.marker([
                    latitude,
                    longitude
                ])
                    .addTo(map)
                    .bindPopup(
                        escapeHtml(
                            prop.title ||
                            'Property Location'
                        )
                    )
                    .openPopup();

            }

        }


        // =================================================
        // LOAD AI RECOMMENDATIONS
        // =================================================

        loadAIRecommendations(id);

    }


    catch (error) {

        console.error(
            'Property Details Error:',
            error
        );


        contentDiv.innerHTML = `
            <div
                style="
                    padding: 2rem;
                    text-align: center;
                "
            >

                <h3 style="color: red;">
                    Error loading property details
                </h3>

                <p>
                    ${escapeHtml(
                        error.message
                    )}
                </p>

            </div>
        `;

    }

}


// =====================================================
// LOAD AI RECOMMENDATIONS
// =====================================================

async function loadAIRecommendations(propertyId) {

    const recommendationsContainer =
        document.getElementById(
            'ai-recommendations-list'
        );


    if (!recommendationsContainer) {
        return;
    }


    try {

        console.log(
            'Loading AI recommendations for:',
            propertyId
        );


        const response =
            await apiFetch(
                `/recommendations/property/${propertyId}`
            );


        console.log(
            'AI RECOMMENDATIONS:',
            response
        );


        const recommendations =
            response.recommendations || [];


        // =================================================
        // NO RECOMMENDATIONS
        // =================================================

        if (
            recommendations.length === 0
        ) {

            recommendationsContainer.innerHTML = `
                <p style="color: #666;">
                    No similar properties available yet.
                </p>
            `;

            return;

        }


        // =================================================
        // CREATE RECOMMENDATION CARDS
        // =================================================

        recommendationsContainer.innerHTML =
            recommendations
                .map(property =>
                    createRecommendationCard(
                        property
                    )
                )
                .join('');

    }

    catch (error) {

        console.error(
            'AI Recommendation Error:',
            error
        );


        recommendationsContainer.innerHTML = `
            <p style="color: #777;">
                AI recommendations are currently
                unavailable.
            </p>
        `;

    }

}


// =====================================================
// CREATE AI RECOMMENDATION CARD
// =====================================================

function createRecommendationCard(property) {

    // =================================================
    // HANDLE IMAGE
    // =================================================

    let image =
        'https://via.placeholder.com/400x250?text=No+Image';


    try {

        if (Array.isArray(property.images)) {

            if (
                property.images.length > 0
            ) {

                image =
                    property.images[0];

            }

        }

        else if (
            typeof property.images === 'string'
        ) {

            const imageValue =
                property.images.trim();


            if (
                imageValue.startsWith('[')
            ) {

                const parsed =
                    JSON.parse(imageValue);

                if (
                    Array.isArray(parsed) &&
                    parsed.length > 0
                ) {

                    image =
                        parsed[0];

                }

            }

            else if (
                imageValue.startsWith('http')
            ) {

                image =
                    imageValue;

            }

            else if (
                imageValue.startsWith('/uploads/')
            ) {

                image =
                    `http://localhost:5000${imageValue}`;

            }

            else if (
                imageValue.startsWith('uploads/')
            ) {

                image =
                    `http://localhost:5000/${imageValue}`;

            }

            else if (imageValue) {

                image =
                    `http://localhost:5000/uploads/${imageValue}`;

            }

        }


        // Fix image URL if needed
        if (
            image &&
            !image.startsWith('http')
        ) {

            if (
                image.startsWith('/uploads/')
            ) {

                image =
                    `http://localhost:5000${image}`;

            }

            else if (
                image.startsWith('uploads/')
            ) {

                image =
                    `http://localhost:5000/${image}`;

            }

            else {

                image =
                    `http://localhost:5000/uploads/${image}`;

            }

        }

    }

    catch (error) {

        console.warn(
            'Recommendation image error:',
            error
        );

    }


    const price =
        Number(
            property.price || 0
        ).toLocaleString('en-IN');


    const score =
        Number(
            property.similarityScore || 0
        ).toFixed(2);


    return `

        <div
            style="
                border: 1px solid #e5e5e5;
                border-radius: 10px;
                overflow: hidden;
                background: white;
                transition: transform 0.2s;
            "
        >

            <!-- RECOMMENDATION IMAGE -->

            <div
                style="
                    width: 100%;
                    height: 180px;
                    background: #f5f5f5;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                "
            >

                <img
                    src="${escapeHtml(image)}"
                    alt="${escapeHtml(
                        property.title ||
                        'Property'
                    )}"
                    style="
                        width: 100%;
                        height: 100%;
                        object-fit: contain;
                        display: block;
                    "
                    onerror="
                        this.onerror=null;
                        this.src='https://via.placeholder.com/400x250?text=No+Image';
                    "
                >

            </div>


            <div
                style="
                    padding: 1rem;
                "
            >

                <div
                    style="
                        display: inline-block;
                        background: #eee;
                        padding: 4px 8px;
                        border-radius: 5px;
                        font-size: 12px;
                        margin-bottom: 8px;
                    "
                >
                    ${escapeHtml(
                        property.property_type ||
                        'Property'
                    )}
                </div>


                <h3
                    style="
                        margin: 5px 0;
                        color: var(--primary-color);
                        font-size: 1.1rem;
                    "
                >
                    ${escapeHtml(
                        property.title ||
                        'Property'
                    )}
                </h3>


                <p
                    style="
                        font-weight: bold;
                        font-size: 1.1rem;
                        margin: 8px 0;
                    "
                >
                    ₹${price}
                </p>


                <p
                    style="
                        font-size: 14px;
                        color: #666;
                        margin: 5px 0;
                    "
                >
                    📍
                    ${escapeHtml(
                        property.location ||
                        'N/A'
                    )}
                </p>


                <p
                    style="
                        font-size: 14px;
                        color: #666;
                        margin: 5px 0;
                    "
                >
                    🛏️
                    ${escapeHtml(
                        property.bhk ||
                        'N/A'
                    )}
                    BHK

                    &nbsp; | &nbsp;

                    📐
                    ${escapeHtml(
                        property.area ||
                        'N/A'
                    )}
                    sqft
                </p>


                <!-- AI MATCH SCORE -->

                <div
                    style="
                        margin-top: 10px;
                        padding: 7px;
                        background: #f3e8ff;
                        color: var(--primary-color);
                        border-radius: 6px;
                        text-align: center;
                        font-weight: bold;
                        font-size: 13px;
                    "
                >
                    🤖 ${score}% Match
                </div>


                <!-- VIEW PROPERTY -->

                <button
                    class="btn btn-primary"
                    style="
                        width: 100%;
                        margin-top: 10px;
                    "
                    onclick="
                        window.location.href =
                        'property-details.html?id=${property.id}'
                    "
                >
                    View Property
                </button>

            </div>

        </div>

    `;

}


// =====================================================
// OPEN ENQUIRY FORM
// =====================================================

function openEnquiryForm(propertyId) {

    const token =
        localStorage.getItem('token');


    if (!token) {

        alert(
            'Please login to send an enquiry.'
        );


        window.location.href =
            'login.html';


        return;

    }


    const oldModal =
        document.getElementById(
            'enquiry-modal'
        );


    if (oldModal) {
        oldModal.remove();
    }


    const modal =
        document.createElement('div');


    modal.id =
        'enquiry-modal';


    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
        box-sizing: border-box;
    `;


    modal.innerHTML = `

        <div
            style="
                background: white;
                width: 100%;
                max-width: 500px;
                padding: 2rem;
                border-radius: 12px;
                box-shadow:
                    0 10px 30px
                    rgba(0,0,0,0.3);
            "
        >

            <h2
                style="
                    color: var(--primary-color);
                    margin-bottom: 1rem;
                "
            >
                Send Enquiry
            </h2>


            <p
                style="
                    margin-bottom: 1rem;
                    color: #666;
                "
            >
                Interested in this property?
                Send a message to the owner.
            </p>


            <textarea
                id="enquiry-message"
                rows="6"
                placeholder="Example: Hi, I am interested in this property. I would like to know more details."
                style="
                    width: 100%;
                    padding: 12px;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    resize: vertical;
                    box-sizing: border-box;
                    font-family: inherit;
                    margin-bottom: 1rem;
                "
            ></textarea>


            <div
                style="
                    display: flex;
                    gap: 10px;
                    justify-content: flex-end;
                "
            >

                <button
                    type="button"
                    class="btn btn-outline"
                    onclick="closeEnquiryForm()"
                >
                    Cancel
                </button>


                <button
                    type="button"
                    class="btn btn-primary"
                    id="submit-enquiry-btn"
                    onclick="submitEnquiry(${propertyId})"
                >
                    Submit Enquiry
                </button>

            </div>


            <p
                id="enquiry-message-status"
                style="
                    margin-top: 1rem;
                    display: none;
                "
            ></p>

        </div>

    `;


    document.body.appendChild(modal);

}


// =====================================================
// CLOSE ENQUIRY FORM
// =====================================================

function closeEnquiryForm() {

    const modal =
        document.getElementById(
            'enquiry-modal'
        );


    if (modal) {
        modal.remove();
    }

}


// =====================================================
// SUBMIT ENQUIRY
// =====================================================

async function submitEnquiry(propertyId) {

    const messageInput =
        document.getElementById(
            'enquiry-message'
        );


    const submitButton =
        document.getElementById(
            'submit-enquiry-btn'
        );


    const statusDiv =
        document.getElementById(
            'enquiry-message-status'
        );


    if (!messageInput) {
        return;
    }


    const message =
        messageInput.value.trim();


    if (!message) {

        statusDiv.style.display =
            'block';

        statusDiv.style.color =
            'red';

        statusDiv.textContent =
            'Please enter a message.';

        return;

    }


    try {

        submitButton.disabled =
            true;

        submitButton.textContent =
            'Submitting...';


        const response =
            await apiFetch(
                '/enquiries',
                {
                    method: 'POST',

                    body: JSON.stringify({

                        property_id:
                            propertyId,

                        message:
                            message

                    })

                }
            );


        console.log(
            'ENQUIRY RESPONSE:',
            response
        );


        statusDiv.style.display =
            'block';

        statusDiv.style.color =
            'green';

        statusDiv.textContent =
            '✓ Enquiry submitted successfully!';


        submitButton.textContent =
            'Submitted';


        setTimeout(() => {

            closeEnquiryForm();

        }, 1500);

    }

    catch (error) {

        console.error(
            'Enquiry Error:',
            error
        );


        statusDiv.style.display =
            'block';

        statusDiv.style.color =
            'red';

        statusDiv.textContent =
            error.message ||
            'Failed to submit enquiry.';


        submitButton.disabled =
            false;

        submitButton.textContent =
            'Submit Enquiry';

    }

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHtml(value) {

    const div =
        document.createElement('div');


    div.textContent =
        value ?? '';


    return div.innerHTML;

}