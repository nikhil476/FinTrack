import express from "express";
import {
    registerUser,
    loginUser,
    logoutUser
} from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/me", authMiddleware, (req, res) => {
    return res.status(200).json({
        user: req.user
    });
});

router.get("/test", authMiddleware, (req, res) => {
    return res.status(200).json({
        message: "You are authenticated!",
        user: req.user
    });
});

// Logout must remain public so an expired session can still be cleared.
router.post("/logout", logoutUser);

export default router;
