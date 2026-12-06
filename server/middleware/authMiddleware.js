import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
    if (!process.env.JWT_SECRET) {
        return res.status(503).json({
            message: "Authentication is temporarily unavailable."
        });
    }

    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            message: "Authentication required."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded || decoded.id === undefined || decoded.id === null) {
            return res.status(401).json({
                message: "Invalid or expired session."
            });
        }

        req.user = decoded;
        return next();
    } catch {
        return res.status(401).json({
            message: "Invalid or expired session."
        });
    }
}
