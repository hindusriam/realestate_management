// =====================================================
// AI CONTENT-BASED PROPERTY RECOMMENDATION
// Using Cosine Similarity
// =====================================================


// =====================================================
// COSINE SIMILARITY
// =====================================================

function calculateCosineSimilarity(vecA, vecB) {

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {

        dotProduct += vecA[i] * vecB[i];

        normA += vecA[i] ** 2;

        normB += vecB[i] ** 2;
    }

    if (normA === 0 || normB === 0) {
        return 0;
    }

    return dotProduct /
        (Math.sqrt(normA) * Math.sqrt(normB));
}


// =====================================================
// NORMALIZE TEXT
// =====================================================

function normalizeText(value) {

    return String(value || '')
        .trim()
        .toLowerCase();
}


// =====================================================
// LOCATION SIMILARITY
// =====================================================

function locationMatch(locationA, locationB) {

    const a = normalizeText(locationA);
    const b = normalizeText(locationB);

    if (!a || !b) {
        return 0;
    }

    if (a === b) {
        return 1;
    }

    if (a.includes(b) || b.includes(a)) {
        return 1;
    }

    // Compare individual words
    const wordsA = a.split(/[\s,]+/).filter(Boolean);
    const wordsB = b.split(/[\s,]+/).filter(Boolean);

    const commonWords =
        wordsA.filter(word => wordsB.includes(word));

    if (commonWords.length > 0) {
        return 0.7;
    }

    return 0;
}


// =====================================================
// CONVERT PROPERTY INTO FEATURE VECTOR
// =====================================================

function propertyToVector(property, maxPrice, maxArea) {

    const price =
        parseFloat(property.price) || 0;

    const area =
        parseFloat(property.area) || 0;

    const bhk =
        parseFloat(property.bhk) || 0;


    // Normalize numerical values
    const normalizedPrice =
        maxPrice > 0
            ? price / maxPrice
            : 0;

    const normalizedArea =
        maxArea > 0
            ? area / maxArea
            : 0;

    const normalizedBhk =
        bhk > 0
            ? Math.min(bhk / 10, 1)
            : 0;


    // Property type
    const type =
        normalizeText(property.property_type);

    const isHouse =
        type === 'house' ? 1 : 0;

    const isApartment =
        type === 'apartment' ? 1 : 0;

    const isVilla =
        type === 'villa' ? 1 : 0;

    const isCommercial =
        type === 'commercial' ? 1 : 0;


    // Sale / Rent
    const purpose =
        normalizeText(property.sale_rent);

    const isSale =
        purpose === 'sale' ? 1 : 0;

    const isRent =
        purpose === 'rent' ? 1 : 0;


    return [

        // Numerical
        normalizedPrice,
        normalizedArea,
        normalizedBhk,

        // Property type
        isHouse,
        isApartment,
        isVilla,
        isCommercial,

        // Sale / Rent
        isSale,
        isRent

    ];
}


// =====================================================
// CALCULATE LOCATION SCORE
// =====================================================

function calculateLocationScore(
    targetProperty,
    recommendedProperty
) {

    return locationMatch(
        targetProperty.location,
        recommendedProperty.location
    );
}


// =====================================================
// GET RECOMMENDATIONS
// =====================================================

exports.getRecommendations = (
    targetProperty,
    allProperties
) => {

    if (
        !targetProperty ||
        !Array.isArray(allProperties) ||
        allProperties.length === 0
    ) {
        return [];
    }


    // =================================================
    // FIND MAX PRICE AND AREA
    // =================================================

    let maxPrice = 0;
    let maxArea = 0;


    allProperties.forEach(property => {

        const price =
            parseFloat(property.price) || 0;

        const area =
            parseFloat(property.area) || 0;


        if (price > maxPrice) {
            maxPrice = price;
        }

        if (area > maxArea) {
            maxArea = area;
        }

    });


    // =================================================
    // TARGET VECTOR
    // =================================================

    const targetVector =
        propertyToVector(
            targetProperty,
            maxPrice,
            maxArea
        );


    // =================================================
    // GENERATE RECOMMENDATIONS
    // =================================================

    const recommendations = allProperties

        // Remove current property
        .filter(property =>
            Number(property.id) !==
            Number(targetProperty.id)
        )

        .map(property => {

            const propertyVector =
                propertyToVector(
                    property,
                    maxPrice,
                    maxArea
                );


            // Cosine similarity
            const cosineScore =
                calculateCosineSimilarity(
                    targetVector,
                    propertyVector
                );


            // Location similarity
            const locationScore =
                calculateLocationScore(
                    targetProperty,
                    property
                );


            /*
             * FINAL AI SCORE
             *
             * 80% = property feature similarity
             * 20% = location similarity
             */

            const finalScore =
                (cosineScore * 0.80) +
                (locationScore * 0.20);


            return {

                ...property,

                similarityScore:
                    Number(
                        (finalScore * 100)
                            .toFixed(2)
                    ),

                locationMatch:
                    Number(
                        (locationScore * 100)
                            .toFixed(2)
                    )

            };

        })


        // Highest similarity first
        .sort(
            (a, b) =>
                b.similarityScore -
                a.similarityScore
        );


    // =================================================
    // RETURN TOP 5
    // =================================================

    return recommendations.slice(0, 5);

};