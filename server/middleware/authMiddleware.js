import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
    if (!process.env.JWT_SECRET) {
        return res.status(503).json({ message: "Authentication is temporarily unavailable." });
    }

    try {
        const token = req.cookies.token;
        const session = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });

        if (session.id == null) {
            return res.status(401).json({ message: "Please sign in to continue." });
        }

        req.user = session;
    } catch {
        return res.status(401).json({ message: "Please sign in to continue." });
    }

    next();
}
