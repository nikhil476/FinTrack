import bcrypt from "bcrypt";
import db from "../db/db.js";
import jwt from "jsonwebtoken";

const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;

function getCookieOptions(req) {
    // Render terminates HTTPS before forwarding requests to the Node process.
    const forwardedProtocol = req.get("x-forwarded-proto")?.split(",")[0].trim();
    const isHttps = req.secure || forwardedProtocol === "https";

    return {
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? "none" : "lax",
        path: "/"
    };
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createAuthToken(userId) {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
    );
}

function setAuthCookie(req, res, token) {
    res.cookie("token", token, {
        ...getCookieOptions(req),
        maxAge: TOKEN_LIFETIME_MS
    });
}

export async function registerUser(req, res) {
    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!process.env.JWT_SECRET) {
        return res.status(503).json({
            message: "Authentication is temporarily unavailable. Please try again later."
        });
    }

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email, and password are required."
        });
    }

    if (name.length < 2 || name.length > 80) {
        return res.status(400).json({
            message: "Name must be between 2 and 80 characters."
        });
    }

    if (email.length > 254 || !isValidEmail(email)) {
        return res.status(400).json({
            message: "Please provide a valid email address."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters."
        });
    }

    // bcrypt only processes the first 72 bytes of a password.
    if (Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
            message: "Password must not exceed 72 bytes."
        });
    }

    try {
        const existingUser = await db.query(
            "SELECT 1 FROM users WHERE LOWER(email) = $1 LIMIT 1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const result = await db.query(
            "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
            [name, email, passwordHash]
        );

        const user = result.rows[0];
        const token = createAuthToken(user.id);

        setAuthCookie(req, res, token);

        return res.status(201).json({
            message: "Successfully registered.",
            user
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Registration failed:", error);

        return res.status(500).json({
            message: "Unable to create your account right now. Please try again."
        });
    }
}

export async function loginUser(req, res) {
    const body = req.body || {};
    const email = typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!process.env.JWT_SECRET) {
        return res.status(503).json({
            message: "Authentication is temporarily unavailable. Please try again later."
        });
    }

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required."
        });
    }

    if (email.length > 254 || !isValidEmail(email)) {
        return res.status(400).json({
            message: "Please provide a valid email address."
        });
    }

    try {
        const result = await db.query(
            "SELECT id, name, email, password_hash FROM users WHERE LOWER(email) = $1",
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = result.rows[0];
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = createAuthToken(user.id);
        setAuthCookie(req, res, token);

        return res.status(200).json({
            message: "Login successful.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Login failed:", error);

        return res.status(500).json({
            message: "Unable to sign in right now. Please try again."
        });
    }
}

export function logoutUser(req, res) {
    res.clearCookie("token", getCookieOptions(req));

    return res.status(200).json({
        message: "Logout successful."
    });
}
