import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage("");

        if (!email.trim() || !password.trim()) {
            setMessage("All fields are required.");
            return;
        }

        if (!/\S+@\S+\.\S+/.test(email)) {
            setMessage("Please enter a valid email address.");
            return;
        }

        try {
            const response = await fetch(
                "https://fintrack-api-da0c.onrender.com/api/auth/login",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Invalid email or password.");
                return;
            }

            navigate("/dashboard");

        } catch (error) {
            console.error("Login error:", error);
            setMessage("Unable to connect to the server. Please try again.");
        }
    }

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Welcome back</h1>
                <p>Sign in to manage your finances.</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email address</label>
                        <input
                            id="email"
                            type="email"
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            placeholder="you@email.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>

                        <div className="password-wrapper">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                onChange={(e) => setPassword(e.target.value)}
                                value={password}
                                placeholder="Enter your password"
                                required
                            />

                            <span
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "🙈" : "👁"}
                            </span>
                        </div>
                    </div>

                    <button type="submit">Sign in</button>
                </form>

                <p>
                    Don't have an account? <a href="/register">Create one</a>
                </p>

                <p>{message}</p>
            </div>
        </div>
    );
}

export default Login;