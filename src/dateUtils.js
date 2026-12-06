export function toDateInputValue(value) {
    if (value === null || value === undefined || value === "") {
        return "";
    }

    if (typeof value === "string") {
        return value.slice(0, 10);
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toISOString().slice(0, 10);
}

export function parseLocalDate(value) {
    const dateValue = toDateInputValue(value);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        return new Date(Number.NaN);
    }

    const [year, month, day] = dateValue.split("-").map(Number);
    return new Date(year, month - 1, day);
}

export function formatExpenseDate(value) {
    const date = parseLocalDate(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

export function getLocalDateInputValue(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}
