exports.authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                error: 'Access denied. Not authenticated.'
            });
        }

        const userRole = String(req.user.role).toUpperCase();

        const allowed = allowedRoles.map(role =>
            String(role).toUpperCase()
        );

        if (!allowed.includes(userRole)) {
            return res.status(403).json({
                error: 'Access denied. Insufficient permissions.'
            });
        }

        next();
    };
};


exports.requireVerifiedOwner = (req, res, next) => {

    if (!req.user) {
        return res.status(401).json({
            error: 'Access denied. Not authenticated.'
        });
    }

    const role = String(req.user.role).toUpperCase();
    const status = String(req.user.status).toUpperCase();

    // Owner or Admin only
    if (role !== 'OWNER' && role !== 'ADMIN') {
        return res.status(403).json({
            error: 'Access denied. Only owners can perform this action.'
        });
    }

    // Admin bypasses verification
    if (role === 'ADMIN') {
        return next();
    }

    // Owner must be verified
    if (status !== 'VERIFIED') {
        return res.status(403).json({
            error: 'Access denied. Your owner account is not verified yet.'
        });
    }

    next();
};