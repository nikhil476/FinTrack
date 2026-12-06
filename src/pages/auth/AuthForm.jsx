import { useState } from "react";
import { ArrowLeft, ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "../../components/Brand.jsx";
import "./Auth.css";

function PasswordField({ id, label, autoComplete, minLength, describedBy }) {
    const [visible, setVisible] = useState(false);
    const VisibilityIcon = visible ? EyeOff : Eye;

    return (
        <div className="form-group">
            <label htmlFor={id}>{label}</label>
            <div className="password-field">
                <input
                    id={id}
                    name={id}
                    type={visible ? "text" : "password"}
                    autoComplete={autoComplete}
                    minLength={minLength}
                    aria-describedby={describedBy}
                    placeholder={id === "confirmPassword" ? "Re-enter your password" : "Enter your password"}
                    required
                />
                <button
                    type="button"
                    className="password-toggle"
                    aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                    aria-controls={id}
                    onClick={() => setVisible(value => !value)}
                >
                    <VisibilityIcon size={18} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

export default function AuthForm({ registering = false }) {
    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        if (pending) return;

        setError("");
        const { name, email, password, confirmPassword } = Object.fromEntries(
            new FormData(event.currentTarget)
        );

        if (registering && !name.trim()) {
            setError("Enter your name.");
            return;
        }
        if (registering && password !== confirmPassword) {
            setError("Your passwords don’t match.");
            return;
        }
        if (registering && (new TextEncoder().encode(password).length > 72 || !password.trim())) {
            setError("Use at least 8 characters and at most 72 bytes for your password.");
            return;
        }

        setPending(true);
        try {
            const response = await fetch(`/api/auth/${registering ? "register" : "login"}`, {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name?.trim(), email: email.trim(), password })
            });
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                setError(data?.message || "Authentication is temporarily unavailable. Please try again.");
                return;
            }

            const session = await fetch("/api/auth/me", { credentials: "same-origin" });
            if (session.status === 401) {
                setError(registering
                    ? "Your account was created. Allow cookies for this site, then sign in."
                    : "We couldn’t start your session. Allow cookies for this site and try again.");
                return;
            }
            if (!session.ok) {
                setError("We couldn’t verify your session. Please try signing in again.");
                return;
            }

            navigate("/dashboard", { replace: true });
        } catch {
            setError("Unable to reach FinTrack. Check your connection and try again.");
        } finally {
            setPending(false);
        }
    }

    return (
        <main className="auth-shell">
            <section className="auth-story" aria-label="About FinTrack">
                <Brand />
                <div className="auth-story-copy">
                    <h2>Make every<br />rupee count.</h2>
                    <p>See where your money goes with a clear view of your expenses and spending habits.</p>
                </div>
                <img className="auth-art" src="/fintrack-glass.webp" alt="" />
                <div className="auth-story-footer"><LockKeyhole size={15} aria-hidden="true" /> Personal expense tracker</div>
            </section>

            <section className="auth-panel" aria-labelledby="auth-title">
                <div className="auth-mobile-brand"><Brand /></div>
                <div className="auth-content">
                    {registering && <Link to="/login" className="auth-back"><ArrowLeft size={16} /> Back to sign in</Link>}
                    <header>
                        <h1 id="auth-title">{registering ? "Create your account" : "Welcome back"}</h1>
                        <p>{registering ? "Start tracking your expenses with FinTrack." : "Sign in to open your FinTrack dashboard."}</p>
                    </header>

                    <form onSubmit={handleSubmit} aria-busy={pending}>
                        <fieldset disabled={pending}>
                            {registering && (
                                <div className="form-group">
                                    <label htmlFor="name">Full name</label>
                                    <input id="name" name="name" autoComplete="name" placeholder="Your name" maxLength={100} required />
                                </div>
                            )}
                            <div className="form-group">
                                <label htmlFor="email">Email address</label>
                                <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
                            </div>
                            <PasswordField
                                id="password"
                                label="Password"
                                autoComplete={registering ? "new-password" : "current-password"}
                                minLength={registering ? 8 : undefined}
                                describedBy={registering ? "password-hint" : undefined}
                            />
                            {registering && (
                                <>
                                    <p className="field-hint" id="password-hint">Use at least 8 characters.</p>
                                    <PasswordField id="confirmPassword" label="Confirm password" autoComplete="new-password" />
                                </>
                            )}
                            {error && <div className="auth-error" role="alert"><CircleAlert size={17} /> <span>{error}</span></div>}
                            <button className="primary-button auth-submit" type="submit">
                                {pending
                                    ? <><LoaderCircle size={17} className="spinner" /> {registering ? "Creating account…" : "Signing in…"}</>
                                    : <>{registering ? "Create account" : "Sign in"} <ArrowRight size={18} /></>}
                            </button>
                        </fieldset>
                    </form>
                    <p className="auth-switch">
                        {registering ? "Already have an account?" : "New to FinTrack?"}{" "}
                        <Link to={registering ? "/login" : "/register"}>{registering ? "Sign in" : "Create an account"}</Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
