
import {
    validateIdentifiers
} from "./validator.js";

import {
    showMessage,
    clearMessage,
    updateInputCount,
    renderResults,
    hideResults,
    getResultExportRows
} from "./ui.js";

// HTML elements
const input = document.querySelector("#identifier-input");
const form = document.querySelector("#checker-form");

const exampleButton = document.querySelector("#load-example-button");
const clearInputButton = document.querySelector("#clear-input-button");
const copyButton = document.querySelector("#copy-results-button");
const downloadButton = document.querySelector("#download-csv-button");
const clearResultsButton = document.querySelector("#clear-results-button");

const searchInput = document.querySelector("#result-search");
const filterButtons = document.querySelectorAll("[data-filter]");

const yearElement = document.querySelector("#current-year");

const MAX_IDENTIFIERS = 500;

let results = [];
let activeFilter = "all";
let searchQuery = "";

function getIdentifiersFromInput() {
    if (!input) return [];

    return input.value
        .split(/[\r\n,;]+/)
        .map(value => value.trim())
        .filter(Boolean);
}

function refreshResults() {
    renderResults(results, activeFilter, searchQuery);
}

function resetFilters() {
    activeFilter = "all";
    searchQuery = "";

    if (searchInput) {
        searchInput.value = "";
    }

    filterButtons.forEach(button => {
        const isActive = button.dataset.filter === "all";

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}

function validateInput() {
    clearMessage();

    if (!input) return;

    const identifiers = getIdentifiersFromInput();

    if (identifiers.length === 0) {
        showMessage(
            "Enter at least one CIN or LLPIN before validating.",
            "error"
        );
        input.focus();
        return;
    }

    if (identifiers.length > MAX_IDENTIFIERS) {
        showMessage(
            `You can validate a maximum of ${MAX_IDENTIFIERS} identifiers at once. You entered ${identifiers.length}.`,
            "error"
        );
        return;
    }

    results = validateIdentifiers(input.value);

    resetFilters();
    refreshResults();

    showMessage(
        `Validation complete. ${results.length} identifier${results.length === 1 ? "" : "s"} processed.`,
        "success"
    );
}

function loadExample() {
    if (!input) return;

    input.value = [
        "L17110MH1973PLC019786",
        "AAA-1234",
        "INVALID123",
        "U72200TG2015PTC123456"
    ].join("\n");

    updateInputCount(getIdentifiersFromInput().length);
    clearMessage();
    input.focus();
}

function clearInput() {
    if (!input) return;

    input.value = "";
    updateInputCount(0);
    clearMessage();
    input.focus();
}

function clearResults() {
    results = [];

    resetFilters();

    hideResults();
    clearMessage();
}

function escapeCSV(value) {
    let text = String(value ?? "");

    // Reduce spreadsheet formula-injection risk.
    if (/^[\s]*[=+\-@]/.test(text)) {
        text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
}

function createCSV(rows) {
    if (rows.length === 0) return "";

    const headers = Object.keys(rows[0]);

    const lines = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row =>
            headers
                .map(header => escapeCSV(row[header]))
                .join(",")
        )
    ];

    return lines.join("\r\n");
}

async function copyResults() {
    if (results.length === 0) {
        showMessage("There are no results to copy.", "error");
        return;
    }

    const rows = getResultExportRows(results);
    const csv = createCSV(rows);

    try {
        if (!navigator.clipboard?.writeText) {
            throw new Error("Clipboard API unavailable");
        }

        await navigator.clipboard.writeText(csv);

        showMessage(
            "Results copied to clipboard in CSV format.",
            "success"
        );
    } catch {
        showMessage(
            "Clipboard access was unavailable. Try downloading the CSV instead.",
            "error"
        );
    }
}

function downloadCSV() {
    if (results.length === 0) {
        showMessage("There are no results to download.", "error");
        return;
    }

    const rows = getResultExportRows(results);
    const csv = createCSV(rows);

    const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "filesure-validation-results.csv";

    document.body.append(link);
    link.click();
    link.remove();

    // Give the browser time to start the download before releasing the URL.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    showMessage("CSV download started.", "success");
}

function handleFilter(event) {
    activeFilter = event.currentTarget.dataset.filter ?? "all";

    filterButtons.forEach(button => {
        const isActive = button.dataset.filter === activeFilter;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    refreshResults();
}

function handleSearch() {
    searchQuery = searchInput?.value ?? "";
    refreshResults();
}

function initialize() {
    if (!input) {
        console.error(
            "FileSure: #identifier-input was not found in the HTML."
        );
        return;
    }

    if (yearElement) {
        yearElement.textContent = String(new Date().getFullYear());
    }

    updateInputCount(getIdentifiersFromInput().length);

    input.addEventListener("input", () => {
        updateInputCount(getIdentifiersFromInput().length);
        clearMessage();
    });

    // Input actions
    exampleButton?.addEventListener("click", loadExample);
    clearInputButton?.addEventListener("click", clearInput);

    // Result actions
    copyButton?.addEventListener("click", copyResults);
    downloadButton?.addEventListener("click", downloadCSV);
    clearResultsButton?.addEventListener("click", clearResults);

    // Filters
    filterButtons.forEach(button => {
        button.addEventListener("click", handleFilter);
    });

    // Search
    searchInput?.addEventListener("input", handleSearch);

    // Form submission
    if (form) {
        form.addEventListener("submit", event => {
            event.preventDefault();
            validateInput();
        });
    } else {
        console.error(
            "FileSure: #checker-form was not found in the HTML."
        );
    }
}

initialize();
