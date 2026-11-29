import db from "../db/db.js";

const allowedCategories = [
    "🍔 Food",
    "🚕 Transport",
    "🛍️ Shopping",
    "💡 Bills"
];

function validateExpense({ category, description, amount, date }) {
    const numericAmount = Number(amount);

    if (!category || !allowedCategories.includes(category)) {
        return "Please select a valid category.";
    }

    if (
        typeof description !== "string" ||
        description.trim().length < 2 ||
        description.trim().length > 100
    ) {
        return "Description must be between 2 and 100 characters.";
    }

    if (
        amount === undefined ||
        amount === null ||
        amount === "" ||
        !Number.isFinite(numericAmount) ||
        numericAmount <= 0 ||
        numericAmount > 10000000
    ) {
        return "Please enter a valid amount.";
    }

    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return "Please provide a valid date.";
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return "Please provide a valid date.";
    }

    return null;
}

export async function getExpenses(req, res) {
    try {
        const result = await db.query(
            "SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC",
            [req.user.id]
        );

        return res.status(200).json({
            expenses: result.rows
        });

    } catch (err) {
        console.log(err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}

export async function createExpense(req, res) {
    const { category, description, amount, date } = req.body;

    const validationError = validateExpense({
        category,
        description,
        amount,
        date
    });

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    try {
        const result = await db.query(
            `INSERT INTO expenses (user_id, category, description, amount, date)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                req.user.id,
                category,
                description.trim(),
                Number(amount),
                date
            ]
        );

        return res.status(201).json({
            message: "Expense added successfully",
            expense: result.rows[0]
        });

    } catch (err) {
        console.log(err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}

export async function updateExpense(req, res) {
    const { category, description, amount, date } = req.body;
    const { id } = req.params;

    const validationError = validateExpense({
        category,
        description,
        amount,
        date
    });

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    try {
        const result = await db.query(
            `UPDATE expenses
             SET category = $1, description = $2, amount = $3, date = $4
             WHERE id = $5 AND user_id = $6
             RETURNING *`,
            [
                category,
                description.trim(),
                Number(amount),
                date,
                id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Expense not found."
            });
        }

        return res.status(200).json({
            message: "Expense updated successfully.",
            expense: result.rows[0]
        });

    } catch (err) {
        console.log(err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}

export async function deleteExpense(req, res) {
    const { id } = req.params;

    try {
        const result = await db.query(
            `DELETE FROM expenses
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Expense Not Found"
            });
        }

        return res.status(200).json({
            message: "Expense is deleted successfully.",
            expense: result.rows[0]
        });

    } catch (err) {
        console.log(err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}