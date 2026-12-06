import { ArrowDownLeft, Pencil, Trash2 } from "lucide-react";

import { expenseCategories } from "../presentation.js";

export default function TransactionList({ transactions, editingId, editData, setEditData, setEditingId, handleSave, handleDelete }) {
    if (!transactions.length) {
        return (
            <div className="empty-state">
                <span className="empty-icon"><ArrowDownLeft size={22} aria-hidden="true" /></span>
                <strong>No transactions yet</strong>
                <p>Add an expense from the dashboard to see it here.</p>
            </div>
        );
    }

    return (
        <div className="transaction-list">
            <div className="transaction-row transaction-header" aria-hidden="true">
                <span>Description</span>
                <span>Category</span>
                <span>Date</span>
                <span>Amount</span>
                <span>Actions</span>
            </div>

            {transactions.map(transaction => {
                const editing = editingId === transaction.id;
                return (
                    <div
                        className={`transaction-row${editing ? " editing" : ""}`}
                        key={transaction.id}
                        onBlur={event => {
                            if (editing && !event.currentTarget.contains(event.relatedTarget)) {
                                handleSave(transaction.id);
                            }
                        }}
                    >
                        {editing ? (
                            <input
                                aria-label="Description"
                                value={editData.description}
                                onChange={event => setEditData({ ...editData, description: event.target.value })}
                            />
                        ) : (
                            <span className="transaction-description">{transaction.description}</span>
                        )}

                        {editing ? (
                            <select
                                aria-label="Category"
                                value={editData.category}
                                onChange={event => setEditData({ ...editData, category: event.target.value })}
                            >
                                {expenseCategories.map(category => <option key={category}>{category}</option>)}
                            </select>
                        ) : (
                            <span className="category-tag">{transaction.category}</span>
                        )}

                        <span className="transaction-date">{transaction.date}</span>

                        {editing ? (
                            <input
                                type="number"
                                aria-label="Amount"
                                value={editData.amount}
                                onChange={event => setEditData({ ...editData, amount: event.target.value })}
                            />
                        ) : (
                            <span className="transaction-amount">−₹{transaction.amount.toLocaleString("en-IN")}</span>
                        )}

                        <div className="transaction-actions">
                            <button
                                type="button"
                                className="icon-button"
                                title="Edit expense"
                                aria-label={`Edit ${transaction.description}`}
                                onClick={() => {
                                    setEditData({ ...transaction });
                                    setEditingId(transaction.id);
                                }}
                            >
                                <Pencil size={16} />
                            </button>
                            <button
                                type="button"
                                className="icon-button delete-button"
                                title="Delete expense"
                                aria-label={`Delete ${transaction.description}`}
                                onClick={() => handleDelete(transaction.id)}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
