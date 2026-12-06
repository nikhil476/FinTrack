import { formatExpenseDate } from "../../../dateUtils.js";
import "./Transactions.css";

function Transactions({
    transactions,
    editingId,
    savingId,
    editData,
    setEditData,
    setEditingId,
    handleSave,
    handleDelete
}) {

    return (
        <div className="transaction-container">
            <div className="transaction-card">
                <h1>All Transactions</h1>
                <p>See where your money goes.</p>

                {transactions.length === 0 ? (
                    <p>No transactions yet. Add your first expense!</p>
                ) : (
                    [...transactions]
                        .sort((a, b) => Number(b.id) - Number(a.id))
                        .map((transaction) => (

                            <div
                                className={`transaction-row ${editingId === transaction.id ? "editing" : ""}`}
                                key={transaction.id}
>
                                {editingId === transaction.id ? (
                                    <select
                                        value={editData.category}
                                        onChange={(e) =>
                                            setEditData({
                                                ...editData,
                                                category: e.target.value
                                            })
                                        }
                                    >
                                        <option value="🍔 Food">🍔 Food</option>
                                        <option value="🚕 Transport">🚕 Transport</option>
                                        <option value="🛍️ Shopping">🛍️ Shopping</option>
                                        <option value="💡 Bills">💡 Bills</option>
                                    </select>
                                ) : (
                                    <span data-label="Category">{transaction.category}</span>
                                )}

                                {editingId === transaction.id ? (
                                    <input
                                        value={editData.description}
                                        minLength={2}
                                        maxLength={100}
                                        aria-label="Edit description"
                                        onChange={(e) =>
                                            setEditData({
                                                ...editData,
                                                description: e.target.value
                                            })
                                        }
                                    />
                                ) : (
                                    <span data-label="Description">{transaction.description}</span>
                                )}

                                <span data-label="Date">{formatExpenseDate(transaction.date)}</span>

                                {editingId === transaction.id ? (
                                    <input
                                        type="number"
                                        min="0.01"
                                        max="10000000"
                                        step="0.01"
                                        aria-label="Edit amount"
                                        value={editData.amount}
                                        onChange={(e) =>
                                            setEditData({
                                                ...editData,
                                                amount: e.target.value
                                            })
                                        }
                                    />
                                ) : (
                                    <span data-label="Amount">- ₹{transaction.amount}</span>
                                )}

                                <div className="transaction-actions">
                                    {editingId === transaction.id ? (
                                        <>
                                            <button
                                                type="button"
                                                className="transaction-save-btn"
                                                onClick={() => handleSave(transaction.id)}
                                                disabled={savingId === transaction.id}
                                            >
                                                {savingId === transaction.id ? "Saving..." : "Save"}
                                            </button>
                                            <button
                                                type="button"
                                                className="transaction-cancel-btn"
                                                onClick={() => {
                                                    setEditingId(null);
                                                    setEditData({});
                                                }}
                                                disabled={savingId === transaction.id}
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                aria-label="Edit transaction"
                                                onClick={() => {
                                                    setEditData({ ...transaction });
                                                    setEditingId(transaction.id);
                                                }}
                                                data-label="Actions"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                type="button"
                                                aria-label="Delete transaction"
                                                data-label="Actions"
                                                onClick={() => handleDelete(transaction.id)}
                                            >
                                                🗑️
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )))}
            </div>
        </div>
    );
}

export default Transactions;