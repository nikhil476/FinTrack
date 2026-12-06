import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import expenseRoutes from "./routes/expense.js";

const app = express();
app.set("trust proxy", 1);

const corsOptions = {
    origin: [
        "http://localhost:5173",
        "https://fin-track-abc-f83d.vercel.app",
        "https://fin-track-delta-ivory.vercel.app",
        /^https:\/\/fin-track-[a-z0-9]+-abc-f83d\.vercel\.app$/
    ],
    credentials: true
};

// CORS runs before body parsing so browser preflight requests are answered.
app.use(cors(corsOptions));
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

app.get("/health", (_req, res) => {
    return res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);

const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`FinTrack API listening on port ${port}`);
});
