import TransactionList from "../components/TransactionList.jsx";

export default function Transactions({ transactions, loading, error, onRetry, ...actions }) {
    const sorted = [...transactions].sort((a, b) => Number(b.id) - Number(a.id));

    return (
        <section>
            <header className="page-header">
                <div>
                    <h1>Transactions</h1>
                    <p>Review and manage your recorded expenses.</p>
                </div>
            </header>
            <div className="surface ledger">
                <div className="section-header">
                    <h2>All transactions</h2>
                    <span className="muted">{transactions.length} recorded</span>
                </div>
                {loading && <p className="section-status" role="status">Loading expenses…</p>}
                {error && <div className="section-status"><p role="alert">{error}</p><button className="secondary-button" onClick={onRetry}>Retry</button></div>}
                {!loading && !error && <TransactionList transactions={sorted} {...actions} />}
            </div>
        </section>
    );
}
