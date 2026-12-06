import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/auth/Register.jsx";
import Login from "./pages/auth/Login.jsx";

const Dashboard = lazy(() => import("./pages/dashboard/Dashboard.jsx"));

export default function App() {
    return (
        <BrowserRouter>
            <Suspense fallback={<main role="status" className="app-loading">Loading FinTrack…</main>}>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/" element={<Navigate to="/login" replace />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}
