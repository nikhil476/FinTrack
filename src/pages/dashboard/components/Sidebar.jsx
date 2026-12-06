import { ChartNoAxesCombined, LayoutDashboard, List, LogOut, Menu, X } from "lucide-react";
import Brand from "../../../components/Brand.jsx";

const pages = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "transactions", label: "Transactions", icon: List },
    { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined }
];

export default function Sidebar({ activePage, onPageChange, menuOpen, setMenuOpen, user, onLogout, signingOut, logoutError }) {
    const MenuIcon = menuOpen ? X : Menu;

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Brand />
                <button
                    className="mobile-menu-btn icon-button"
                    type="button"
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                    aria-controls="dashboard-navigation"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <MenuIcon size={22} />
                </button>
            </div>
            <div className={`sidebar-body${menuOpen ? " sidebar-open" : ""}`} id="dashboard-navigation">
                <nav aria-label="Dashboard navigation">
                    {pages.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            aria-current={activePage === id ? "page" : undefined}
                            onClick={() => onPageChange(id)}
                        >
                            <Icon size={19} aria-hidden="true" /> {label}
                        </button>
                    ))}
                </nav>
                <div className="sidebar-account">
                    <div className="account-details">
                        <div className="account-avatar" aria-hidden="true">{user.name?.trim().slice(0, 1).toUpperCase() || "F"}</div>
                        <div className="account-identity">
                            <strong>{user.name || "Your account"}</strong>
                            {user.email && <small title={user.email}>{user.email}</small>}
                        </div>
                    </div>
                    <button type="button" className="logout-button" disabled={signingOut} onClick={onLogout}>
                        <LogOut size={17} aria-hidden="true" /> {signingOut ? "Signing out…" : "Sign out"}
                    </button>
                    {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
                </div>
            </div>
        </aside>
    );
}
