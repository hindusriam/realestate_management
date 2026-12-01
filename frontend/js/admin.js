document.addEventListener('DOMContentLoaded', () => {

    const role = localStorage.getItem('role');
    const userData = localStorage.getItem('user');

    if (!userData || role !== 'ADMIN') {
        window.location.href = 'index.html';
        return;
    }

    let user;

    try {
        user = JSON.parse(userData);
    } catch (error) {
        console.error('Invalid user data:', error);
        window.location.href = 'index.html';
        return;
    }

    const adminName = document.getElementById('admin-name');

    if (adminName) {
        adminName.innerText = user.name;
    }

    loadStats();
    loadVerifications();
    loadProperties();
});


// ==========================================
// ADMIN STATS
// ==========================================

async function loadStats() {

    try {

        const stats = await apiFetch('/admin/dashboard');

        console.log('ADMIN STATS:', stats);

        const usersElement =
            document.getElementById('stat-users');

        const ownersElement =
            document.getElementById('stat-owners');

        const verificationElement =
            document.getElementById('stat-verifications');

        const propertiesElement =
            document.getElementById('stat-properties');

        if (usersElement) {
            usersElement.innerText =
                stats.totalUsers ?? 0;
        }

        if (ownersElement) {
            ownersElement.innerText =
                stats.totalOwners ?? 0;
        }

        if (verificationElement) {
            verificationElement.innerText =
                stats.pendingVerifications ?? 0;
        }

        if (propertiesElement) {
            propertiesElement.innerText =
                stats.pendingProperties ?? 0;
        }

    } catch (error) {

        console.error(
            'Failed to load admin stats:',
            error
        );
    }
}


// ==========================================
// PENDING OWNER VERIFICATIONS
// ==========================================

async function loadVerifications() {

    const tbody =
        document.getElementById('verifications-tbody');

    const section =
        document.getElementById('verifications-section');

    if (!tbody) {
        console.error(
            'verifications-tbody not found'
        );
        return;
    }

    // 🔥 Make section visible
    if (section) {
        section.classList.remove('hidden');
    }

    tbody.innerHTML =
        '<tr><td colspan="4">Loading...</td></tr>';

    try {

        const verifications =
            await apiFetch(
                '/admin/verifications/pending'
            );

        console.log(
            'PENDING VERIFICATIONS:',
            verifications
        );

        tbody.innerHTML = '';

        if (
            !verifications ||
            verifications.length === 0
        ) {

            tbody.innerHTML =
                '<tr>' +
                '<td colspan="4">' +
                'No pending verifications.' +
                '</td>' +
                '</tr>';

            return;
        }

        verifications.forEach(function (v) {

            const tr =
                document.createElement('tr');

            let docLink = 'No Document';

            if (v.id_document) {

                docLink =
                    '<a href="http://localhost:5000/uploads/' +
                    v.id_document +
                    '" target="_blank" ' +
                    'style="color: var(--primary-color);">' +
                    'View Document' +
                    '</a>';
            }

            tr.innerHTML =

                '<td style="padding: 1rem;">' +
                (v.name || '-') +
                '</td>' +

                '<td style="padding: 1rem;">' +
                (v.email || '-') +
                '</td>' +

                '<td style="padding: 1rem;">' +
                docLink +
                '</td>' +

                '<td style="padding: 1rem; text-align:center;">' +

                '<button ' +
                'class="btn btn-outline" ' +
                'onclick="updateVerification(' +
                v.id +
                ', \'VERIFIED\')">' +
                'Approve' +
                '</button> ' +

                '<button ' +
                'class="btn btn-outline" ' +
                'style="border-color:var(--danger); color:var(--danger);" ' +
                'onclick="updateVerification(' +
                v.id +
                ', \'REJECTED\')">' +
                'Reject' +
                '</button>' +

                '</td>';

            tbody.appendChild(tr);
        });

    } catch (error) {

        console.error(
            'Verification Error:',
            error
        );

        tbody.innerHTML =
            '<tr>' +
            '<td colspan="4" style="color:red;">' +
            error.message +
            '</td>' +
            '</tr>';
    }
}


// ==========================================
// UPDATE OWNER VERIFICATION
// ==========================================

async function updateVerification(id, status) {

    if (
        !confirm(
            'Are you sure you want to mark this owner as ' +
            status +
            '?'
        )
    ) {
        return;
    }

    try {

        await apiFetch(
            '/admin/verifications/' +
            id +
            '/status',
            {
                method: 'PUT',

                body: JSON.stringify({
                    status: status,
                    remarks: ''
                })
            }
        );

        alert(
            'Owner verification updated successfully.'
        );

        loadVerifications();
        loadStats();

    } catch (error) {

        console.error(
            'Update Verification Error:',
            error
        );

        alert(error.message);
    }
}


// ==========================================
// PENDING PROPERTIES
// ==========================================

async function loadProperties() {

    const tbody =
        document.getElementById('properties-tbody');

    const section =
        document.getElementById('properties-section');

    if (!tbody) {
        console.error(
            'properties-tbody not found'
        );
        return;
    }

    if (section) {
        section.classList.remove('hidden');
    }

    tbody.innerHTML =
        '<tr><td colspan="4">Loading...</td></tr>';

    try {

        const properties =
            await apiFetch(
                '/admin/properties/pending'
            );

        console.log(
            'PENDING PROPERTIES:',
            properties
        );

        tbody.innerHTML = '';

        if (
            !properties ||
            properties.length === 0
        ) {

            tbody.innerHTML =
                '<tr>' +
                '<td colspan="4">' +
                'No pending properties.' +
                '</td>' +
                '</tr>';

            return;
        }

        properties.forEach(function (property) {

            const row =
                document.createElement('tr');

            row.innerHTML =
                '<td style="padding: 1rem;">' +
                (property.title || '-') +
                '</td>' +

                '<td style="padding: 1rem;">' +
                (property.owner_name || '-') +
                '</td>' +

                '<td style="padding: 1rem;">' +
                (property.property_type || '-') +
                '</td>' +

                '<td style="padding: 1rem; text-align:center;">' +

                '<button ' +
                'class="btn btn-outline" ' +
                'onclick="updateProperty(' +
                property.id +
                ', \'APPROVED\')">' +
                'Approve' +
                '</button> ' +

                '<button ' +
                'class="btn btn-outline" ' +
                'style="border-color:var(--danger); color:var(--danger);" ' +
                'onclick="updateProperty(' +
                property.id +
                ', \'REJECTED\')">' +
                'Reject' +
                '</button>' +

                '</td>';

            tbody.appendChild(row);
        });

    } catch (error) {

        console.error(
            'Property Error:',
            error
        );

        tbody.innerHTML =
            '<tr>' +
            '<td colspan="4" style="color:red;">' +
            error.message +
            '</td>' +
            '</tr>';
    }
}


// ==========================================
// UPDATE PROPERTY STATUS
// ==========================================

async function updateProperty(id, status) {

    if (
        !confirm(
            'Are you sure you want to mark this property as ' +
            status +
            '?'
        )
    ) {
        return;
    }

    try {

        await apiFetch(
            '/admin/properties/' +
            id +
            '/status',
            {
                method: 'PUT',

                body: JSON.stringify({
                    status: status
                })
            }
        );

        alert(
            'Property status updated successfully.'
        );

        loadProperties();
        loadStats();

    } catch (error) {

        console.error(
            'Update Property Error:',
            error
        );

        alert(error.message);
    }
}
