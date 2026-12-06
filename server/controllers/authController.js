import bcrypt from "bcrypt";
import db from "../db/db.js";
import jwt from "jsonwebtoken";

const sessionDuration = 24 * 60 * 60 * 1000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

function startSession(res, user, status) {
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
        algorithm: "HS256",
        expiresIn: "24h"
    });

    res.cookie("token", token, { ...cookieOptions, maxAge: sessionDuration });
    return res.status(status).json({ user });
}

function readEmail(value) {
    if (typeof value !== "string") return null;

    const email = value.trim();
    return email.length <= 254 && emailPattern.test(email) ? email : null;
}

function authError(res, error) {
    console.error("Authentication request failed:", error.code || error.name);
    return res.status(500).json({
        message: "Authentication is temporarily unavailable. Please try again."
    });
}

export async function registerUser(req, res) {
    const { name, email, password } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = readEmail(email)?.toLowerCase();

    if (!cleanName || cleanName.length > 100) {
        return res.status(400).json({ message: "Enter a name of up to 100 characters." });
    }

    if (!cleanEmail) {
        return res.status(400).json({ message: "Enter a valid email address." });
    }

    if (typeof password !== "string" || password.trim().length === 0 ||
        password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
            message: "Use at least 8 characters and at most 72 bytes for your password."
        });
    }

    let client;
    try {
        if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing");

        const passwordHash = await bcrypt.hash(password, 10);
        client = await db.connect();
        await client.query("BEGIN");

        // Serialize registrations for this email, including legacy mixed-case addresses.
        await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [cleanEmail]);
        const { rows } = await client.query(
            `INSERT INTO users (name, email, password_hash)
             SELECT $1, $2::text, $3
             WHERE NOT EXISTS (SELECT 1 FROM users WHERE lower(email) = $2)
             RETURNING id, name, email`,
            [cleanName, cleanEmail, passwordHash]
        );
        await client.query("COMMIT");

        if (!rows.length) {
            return res.status(409).json({ message: "This email is already registered. Sign in to continue." });
        }

        return startSession(res, rows[0], 201);
    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                client.release(rollbackError);
                client = null;
            }
        }

        if (error.code === "23505") {
            return res.status(409).json({ message: "This email is already registered. Sign in to continue." });
        }

        return authError(res, error);
    } finally {
        client?.release();
    }
}

export async function loginUser(req, res) {
    const { email, password } = req.body || {};
    const cleanEmail = readEmail(email);

    if (!cleanEmail || typeof password !== "string" || !password) {
        return res.status(400).json({ message: "Enter a valid email address and your password." });
    }

    try {
        const { rows } = await db.query(
            `SELECT id, name, email, password_hash
             FROM users WHERE lower(email) = lower($1)
             ORDER BY (email = $1) DESC LIMIT 2`,
            [cleanEmail]
        );

        const user = rows.length === 1 || rows[0]?.email === cleanEmail ? rows[0] : null;
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        return startSession(res, { id: user.id, name: user.name, email: user.email }, 200);
    } catch (error) {
        return authError(res, error);
    }
}

export async function getCurrentUser(req, res) {
    try {
        const { rows } = await db.query(
            "SELECT id, name, email FROM users WHERE id = $1",
            [req.user.id]
        );

        if (!rows.length) {
            res.clearCookie("token", cookieOptions);
            return res.status(401).json({ message: "Please sign in again." });
        }

        return res.json({ user: rows[0] });
    } catch (error) {
        return authError(res, error);
    }
}

export function logoutUser(_req, res) {
    res.clearCookie("token", cookieOptions);
    return res.status(204).end();
}
