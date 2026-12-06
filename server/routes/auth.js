import express from "express";
import {
    registerUser, loginUser, logoutUser, getCurrentUser
} from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", authMiddleware, getCurrentUser);

router.get("/test", authMiddleware, (req, res) => {
    res.json({ message: "You are authenticated!", user: req.user });
});

router.post("/logout", authMiddleware, logoutUser);

export default router;
