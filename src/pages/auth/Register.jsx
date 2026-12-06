import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../api.js";
import "./Register.css";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();

        if (isSubmitting) return;

        setMessage("");

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedName || !normalizedEmail || !password) {
            setMessage("All fields are required.");
            return;
        }

        if (normalizedName.length < 2 || normalizedName.length > 80) {
            setMessage("Name must be between 2 and 80 characters.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setMessage("Please enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            setMessage("Password must be at least 8 characters.");
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setMessage("Password must not exceed 72 bytes.");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: normalizedName,
                    email: normalizedEmail,
                    password
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setMessage(data.message || "Registration failed. Please try again.");
                return;
            }

            navigate("/dashboard", { replace: true });
        } catch (error) {
            console.error("Registration error:", error);
            setMessage("Unable to connect to the server. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="register-page">
            <div className="register-card">
                <h1>Register</h1>
                <p>Track where you spent.</p>

                <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
                    <div className="form-group">
                        <label htmlFor="name">Name</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Your name"
                            autoComplete="name"
                            minLength={2}
                            maxLength={80}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="you@email.com"
                            autoComplete="email"
                            autoCapitalize="none"
                            spellCheck="false"
                            maxLength={254}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>

                        <div className="password-wrapper">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Create a password"
                                autoComplete="new-password"
                                minLength={8}
                                maxLength={72}
                                required
                            />

                            <button
                                className="password-toggle"
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                aria-pressed={showPassword}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <p>
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>

                <h5 role="alert" aria-live="polite">{message}</h5>
            </div>
        </div>
    );
}

export default Register;
