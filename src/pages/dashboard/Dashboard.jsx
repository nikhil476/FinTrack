import { useCallback, useEffect, useState } from "react";
import {
    ArrowRight, CalendarDays, CircleX, LoaderCircle, Plus, ReceiptText, Wallet
} from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import "./Dashboard.css";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
} from "recharts";
import Transactions from "./transactions/Transactions";
import Analytics from "./analytics/Analytics";

import Brand from "../../components/Brand.jsx";
import Sidebar from "./components/Sidebar.jsx";
import TransactionList from "./components/TransactionList.jsx";
import CustomShape from "./components/customShape.jsx";
import { categoryColors, expenseCategories } from "./presentation.js";

function Dashboard() {
    const [activePage, setActivePage] = useState("dashboard");

    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [sessionError, setSessionError] = useState("");
    const [sessionAttempt, setSessionAttempt] = useState(0);
    const [signingOut, setSigningOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [expenseData, setExpenseData] = useState({
        amount: "",
        category: "",
        description: ""
    });

    const [transactions, setTransactions] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({});
    const [expensesLoading, setExpensesLoading] = useState(true);
    const [expensesError, setExpensesError] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();

    const fetchExpenses = useCallback(async (signal) => {
        setExpensesLoading(true);
        setExpensesError("");

        try {
            const response = await fetch(
                "/api/expenses",
                {
                    credentials: "same-origin", signal
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setTransactions(
                data.expenses.map(expense => ({
                    ...expense,
                    amount: Number(expense.amount),
                    date: new Date(expense.date).toLocaleDateString("en-US", {
                        timeZone: "UTC",
                        month: "short",
                        day: "numeric",
                        year: "numeric"
                    })
                }))
            );

        } catch (err) {
            if (err.name === "AbortError") return;
            setExpensesError("Unable to load expenses. Please try again.");
        } finally {
            if (!signal?.aborted) setExpensesLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function verifySession() {
            try {
                const response = await fetch("/api/auth/me", { signal: controller.signal });
                if (response.status === 401) return;
                if (!response.ok) throw new Error("Session unavailable");

                const session = await response.json();
                setUser(session.user);
                await fetchExpenses(controller.signal);
            } catch (error) {
                if (error.name !== "AbortError") {
                    setSessionError("We couldn’t check your session. Please try again.");
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        verifySession();
        return () => controller.abort();
    }, [fetchExpenses, sessionAttempt]);

    if (loading || sessionError) {
        return (
            <main className="session-page">
                <div className="surface session-card">
                    <Brand />
                    {loading ? (
                        <p role="status"><LoaderCircle size={18} className="spinner" /> Checking your session…</p>
                    ) : (
                        <>
                            <p role="alert">{sessionError}</p>
                            <button className="primary-button" onClick={() => {
                                setLoading(true);
                                setSessionError("");
                                setSessionAttempt(attempt => attempt + 1);
                            }}>Try again</button>
                        </>
                    )}
                </div>
            </main>
        );
    }

    if (!user) return <Navigate to="/login" replace />;

    async function handleLogout() {
        setSigningOut(true);
        setLogoutError("");
        try {
            const response = await fetch("/api/auth/logout", { method: "POST" });
            if (!response.ok && response.status !== 401) throw new Error("Sign-out failed");

            navigate("/login", { replace: true });
        } catch {
            setLogoutError("Unable to sign out. Please try again.");
        } finally {
            setSigningOut(false);
        }
    }

    const handleDelete = async (id) => {
        try {
            const response = await fetch(
                `/api/expenses/${id}`,
                {
                    method: "DELETE",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setTransactions(prevTransactions =>
                prevTransactions.filter(
                    transaction => transaction.id !== id
                )
            );

        } catch (err) {
            console.log("Error deleting expense:", err);
        }
    };

    const handleSave = async (id) => {
        try {
            const response = await fetch(
                `/api/expenses/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({
                        ...editData,
                        amount: Number(editData.amount)
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setTransactions(prevTransactions =>
                prevTransactions.map(transaction =>
                    transaction.id === id
                        ? {
                            ...data.expense,
                            amount: Number(data.expense.amount),
                            date: new Date(data.expense.date).toLocaleDateString(
                                "en-US",
                                {
                                    timeZone: "UTC",
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric"
                                }
                            )
                        }
                        : transaction
                )
            );

            setEditingId(null);
            setEditData({});

        } catch (err) {
            console.log("Error updating expense:", err);
        }
    };

    const handleCloseModal = () => {
        setExpenseData({
            amount: "",
            category: "",
            description: ""
        });

        setIsModalOpen(false);
    };

    const handleAddExpense = async (e) => {
        e.preventDefault();

        if (
            !expenseData.amount ||
            !expenseData.category ||
            !expenseData.description.trim()
        ) {
            alert("Please fill in all fields.");
            return;
        }

        if (
            Number(expenseData.amount) <= 0 ||
            !Number.isFinite(Number(expenseData.amount))
        ) {
            alert("Please enter a valid amount greater than zero.");
            return;
        }

        if (Number(expenseData.amount) > 10000000) {
            alert("Amount cannot exceed ₹1 crore.");
            return;
        }

        try {
            const response = await fetch(
                "/api/expenses",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({
                        ...expenseData,
                        amount: Number(expenseData.amount),
                        date: new Date().toISOString().split("T")[0]
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setTransactions(prev => [
                ...prev,
                {
                    ...data.expense,
                    amount: Number(data.expense.amount),
                    date: new Date(data.expense.date).toLocaleDateString(
                        "en-US",
                        {
                            timeZone: "UTC",
                            month: "short",
                            day: "numeric",
                            year: "numeric"
                        }
                    )
                }
            ]);

            setExpenseData({
                amount: "",
                category: "",
                description: ""
            });

            setIsModalOpen(false);

        } catch (err) {
            console.log("Error adding expense:", err);
        }
    };

    const totalSpent = transactions.reduce(
        (total, transaction) =>
            total + Number(transaction.amount),
        0
    );

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlySpent = transactions.reduce((total, transaction) => {
        const date = new Date(transaction.date);

        if (
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
        ) {
            return total + Number(transaction.amount);
        }

        return total;
    }, 0);

    const transactionCount = transactions.filter(transaction => {
        const date = new Date(transaction.date);

        return (
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
        );
    }).length;

    const spendingData = Array.from({ length: 6 }, (_, index) => {
        const date = new Date();

        date.setDate(1);
        date.setMonth(date.getMonth() - (5 - index));

        const month = date.toLocaleString("en-US", {
            month: "short"
        });

        const year = date.getFullYear();
        const monthIndex = date.getMonth();

        const amount = transactions.reduce((total, transaction) => {
            const expenseDate = new Date(transaction.date);

            if (
                expenseDate.getFullYear() === year &&
                expenseDate.getMonth() === monthIndex
            ) {
                return total + Number(transaction.amount);
            }

            return total;
        }, 0);

        return {
            month,
            amount
        };
    });

    const categoryData = Object.values(
        transactions.reduce((acc, transaction) => {
            const category = transaction.category;

            acc[category] = acc[category] || {
                category,
                amount: 0
            };

            acc[category].amount += Number(transaction.amount);

            return acc;
        }, {})
    );

    const expenseActions = { editingId, editData, setEditData, setEditingId, handleSave, handleDelete };
    const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date());
    const recentTransactions = [...transactions].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 3);

    function changePage(page) {
        setActivePage(page);
        setMenuOpen(false);
    }

    return (
        <div className="dashboard">
            <Sidebar
                activePage={activePage}
                onPageChange={changePage}
                menuOpen={menuOpen}
                setMenuOpen={setMenuOpen}
                user={user}
                onLogout={handleLogout}
                signingOut={signingOut}
                logoutError={logoutError}
            />
            <main className="main-content">
                {activePage === "dashboard" && (
                    <section>
                        <header className="page-header">
                            <div>
                                <h1>Dashboard</h1>
                                <p>Your spending at a glance.</p>
                            </div>
                            <button className="primary-button" onClick={() => setIsModalOpen(true)}>
                                <Plus size={18} /> Add expense
                            </button>
                        </header>

                        <div className="summary-cards">
                            <article className="summary-card summary-feature">
                                <div className="summary-label"><span className="metric-icon"><Wallet size={18} /></span> Total spent</div>
                                <strong>₹{totalSpent.toLocaleString("en-IN")}</strong>
                                <small>All recorded expenses</small>
                            </article>
                            <article className="summary-card surface">
                                <div className="summary-label"><span className="metric-icon"><CalendarDays size={18} /></span> This month</div>
                                <strong>₹{monthlySpent.toLocaleString("en-IN")}</strong>
                                <small>{monthLabel}</small>
                            </article>
                            <article className="summary-card surface">
                                <div className="summary-label"><span className="metric-icon"><ReceiptText size={18} /></span> Transactions this month</div>
                                <strong>{transactionCount}</strong>
                                <small>{monthLabel}</small>
                            </article>
                        </div>

                        <div className="charts">
                            <article className="surface chart-card">
                                <div className="section-header">
                                    <div><h2>Spending trends</h2><p>Last 6 months</p></div>
                                </div>
                                <div className="dashboard-chart-container">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={spendingData} margin={{ top: 9, right: 12, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="spending-fill" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#6bbb94" stopOpacity={0.38} />
                                                    <stop offset="100%" stopColor="#6bbb94" stopOpacity={0.05} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid vertical={false} stroke="#e2e9e3" strokeDasharray="4 4" />
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} />
                                            <YAxis axisLine={false} tickLine={false} width={58} tickFormatter={value => `₹${new Intl.NumberFormat("en-IN", { notation: "compact" }).format(value)}`} />
                                            <Tooltip formatter={value => [`₹${Number(value).toLocaleString("en-IN")}`, "Spent"]} />
                                            <Area type="monotone" dataKey="amount" isAnimationActive={false} stroke="#267a60" strokeWidth={3} fill="url(#spending-fill)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </article>

                            <article className="surface chart-card category-card">
                                <div className="section-header"><div><h2>Category breakdown</h2><p>All recorded expenses</p></div></div>
                                {categoryData.length > 0 ? (
                                    <>
                                        <div className="category-chart">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie data={categoryData} dataKey="amount" nameKey="category" innerRadius="64%" outerRadius="94%" paddingAngle={4} stroke="none" shape={CustomShape} isAnimationActive={false} />
                                                    <Tooltip formatter={value => `₹${Number(value).toLocaleString("en-IN")}`} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <ul className="custom-legend">
                                            {categoryData.map(({ category, amount }, index) => (
                                                <li key={category}>
                                                    <span style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />
                                                    {category}
                                                    <strong>{(amount / totalSpent * 100).toFixed(0)}%</strong>
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                ) : (
                                    <div className="category-empty"><div className="empty-ring" /><p>No category data yet</p></div>
                                )}
                            </article>
                        </div>

                        <article className="surface ledger">
                            <div className="section-header">
                                <h2>Recent transactions</h2>
                                <button className="text-button" onClick={() => changePage("transactions")}>View all <ArrowRight size={16} /></button>
                            </div>
                            {expensesLoading && <p className="section-status" role="status">Loading expenses…</p>}
                            {expensesError && (
                                <div className="section-status">
                                    <p role="alert">{expensesError}</p>
                                    <button className="secondary-button" onClick={() => fetchExpenses()}>Retry</button>
                                </div>
                            )}
                            {!expensesLoading && !expensesError && <TransactionList transactions={recentTransactions} {...expenseActions} />}
                        </article>
                    </section>
                )}

                {activePage === "transactions" && (
                    <Transactions transactions={transactions} loading={expensesLoading} error={expensesError} onRetry={() => fetchExpenses()} {...expenseActions} />
                )}

                {activePage === "analytics" && <Analytics transactions={transactions} />}
            </main>

            {isModalOpen && (
                <div className="expense-modal">
                    <form className="expense-modal-content surface" onSubmit={handleAddExpense} role="dialog" aria-modal="true" aria-labelledby="expense-title">
                        <div className="modal-heading">
                            <h2 id="expense-title">Add expense</h2>
                            <button type="button" className="icon-button" aria-label="Close expense form" onClick={handleCloseModal}><CircleX size={22} /></button>
                        </div>
                        <div className="form-group">
                            <label htmlFor="expense-amount">Amount (₹)</label>
                            <input id="expense-amount" type="number" placeholder="0.00" value={expenseData.amount} required min="0.01" max="10000000" step="0.01"
                                onChange={event => setExpenseData({ ...expenseData, amount: event.target.value })} />
                        </div>
                        <div className="form-group">
                            <label htmlFor="expense-category">Category</label>
                            <select id="expense-category" value={expenseData.category} required onChange={event => setExpenseData({ ...expenseData, category: event.target.value })}>
                                <option value="">Select a category</option>
                                {expenseCategories.map(category => <option key={category}>{category}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="expense-description">Description</label>
                            <input id="expense-description" type="text" placeholder="e.g. Groceries" value={expenseData.description} required minLength={2} maxLength={100}
                                onChange={event => setExpenseData({ ...expenseData, description: event.target.value })} />
                        </div>
                        <div className="modal-actions">
                            <button type="button" className="secondary-button" onClick={handleCloseModal}>Cancel</button>
                            <button type="submit" className="primary-button">Save expense</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
