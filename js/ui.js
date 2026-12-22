
const input = document.querySelector("#identifier-input");
const resultList = document.querySelector("#result-list");
const resultsSection = document.querySelector("#results-section");
const noResults = document.querySelector("#no-results-message");
const formMessage = document.querySelector("#form-message");

const totalCount = document.querySelector("#total-count");
const validCount = document.querySelector("#valid-count");
const invalidCount = document.querySelector("#invalid-count");

function createElement(tag, className, text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = String(text);
    }

    return element;
}

function createDetail(label, value) {
    const wrapper = createElement("div", "result-detail");

    const term = createElement("dt", "result-detail-label", label);
    const description = createElement(
        "dd",
        "result-detail-value",
        value ?? "Not available"
    );

    wrapper.append(term, description);

    return wrapper;
}

function createMessageList(title, messages, className, listClass) {
    if (!Array.isArray(messages) || messages.length === 0) {
        return null;
    }

    const section = createElement("div", className);
    const heading = createElement("h4", "", title);
    const list = createElement("ul", listClass);

    messages.forEach(message => {
        list.append(createElement("li", "", message));
    });

    section.append(heading, list);

    return section;
}

function createResultCard(result, index, duplicateInfo) {
    const card = createElement(
        "article",
        `result-card ${result.isValid ? "is-valid" : "is-invalid"}`
    );

    const header = createElement("div", "result-card-header");

    const identifier = createElement(
        "h3",
        "result-identifier",
        result.input
    );

    const status = createElement(
        "span",
        `result-status ${
            result.isValid
                ? "result-status-valid"
                : "result-status-invalid"
        }`,
        result.isValid ? "Valid format" : "Invalid format"
    );

    header.append(identifier, status);
    card.append(header);

    const type = createElement(
        "p",
        "result-type",
        result.type === "CIN"
            ? "Company Identification Number (CIN)"
            : result.type === "LLPIN"
                ? "Limited Liability Partnership Identification Number (LLPIN)"
                : "Unknown identifier"
    );

    card.append(type);

    if (duplicateInfo && duplicateInfo.total > 1) {
        const duplicateNotice = createElement(
            "p",
            "duplicate-notice",
            `Duplicate entry — occurrence ${duplicateInfo.occurrence} of ${duplicateInfo.total}.`
        );

        card.append(duplicateNotice);
    }

    if (result.decoded) {
        const details = createElement("dl", "result-details");
        const decoded = result.decoded;

        if (result.type === "CIN") {
            details.append(
                createDetail("Identifier type", "Company"),
                createDetail("Listing marker", decoded.listingStatus),
                createDetail("Industry code", decoded.industryCode),
                createDetail(
                    "State / ROC code",
                    decoded.state
                        ? `${decoded.state} (${decoded.stateCode})`
                        : decoded.stateCode
                ),
                createDetail(
                    "Incorporation year",
                    decoded.incorporationYear
                ),
                createDetail(
                    "Company classification",
                    decoded.companyType
                        ? `${decoded.companyType} (${decoded.companyTypeCode})`
                        : decoded.companyTypeCode
                ),
                createDetail(
                    "ROC registration number",
                    decoded.rocRegistrationNumber
                )
            );
        } else if (result.type === "LLPIN") {
            details.append(
                createDetail(
                    "Identifier type",
                    "Limited Liability Partnership"
                ),
                createDetail("Series", decoded.series),
                createDetail("Serial number", decoded.serialNumber)
            );
        }

        card.append(details);

        if (decoded.note) {
            const note = createElement(
                "p",
                "result-disclaimer",
                decoded.note
            );

            card.append(note);
        }
    }

    const errors = createMessageList(
        "Validation errors",
        result.errors,
        "result-messages",
        "result-error-list"
    );

    if (errors) {
        card.append(errors);
    }

    const warnings = createMessageList(
        "Warnings",
        result.warnings,
        "result-warnings",
        "result-warning-list"
    );

    if (warnings) {
        card.append(warnings);
    }

    const disclaimer = createElement(
        "p",
        "result-disclaimer",
        "This result checks identifier structure and format only. It does not verify MCA registration, current legal status, or live listing status."
    );

    card.append(disclaimer);

    return card;
}

function updateSummary(results) {
    if (!Array.isArray(results)) return;

    const total = results.length;
    const valid = results.filter(result => result.isValid).length;
    const invalid = total - valid;

    if (totalCount) {
        totalCount.textContent = String(total);
    }

    if (validCount) {
        validCount.textContent = String(valid);
    }

    if (invalidCount) {
        invalidCount.textContent = String(invalid);
    }
}

export function renderResults(results, filter = "all", search = "") {
    if (!resultList) return;

    resultList.replaceChildren();

    const query = search.trim().toUpperCase();

    const duplicateCounts = new Map();
    const duplicateOccurrences = new Map();

    const resultItems = results.map((result, index) => {
        const key = result.input.trim().toUpperCase();

        const occurrence =
            (duplicateOccurrences.get(key) ?? 0) + 1;

        duplicateOccurrences.set(key, occurrence);

        duplicateCounts.set(
            key,
            (duplicateCounts.get(key) ?? 0) + 1
        );

        return {
            result,
            index,
            key,
            occurrence
        };
    });

    const filteredResults = resultItems.filter(({ result }) => {
        const matchesFilter =
            filter === "all" ||
            (filter === "valid" && result.isValid) ||
            (filter === "invalid" && !result.isValid);

        const matchesSearch =
            !query ||
            result.input.toUpperCase().includes(query);

        return matchesFilter && matchesSearch;
    });

    filteredResults.forEach(({ result, index, key, occurrence }) => {
        const duplicateInfo = {
            total: duplicateCounts.get(key) ?? 1,
            occurrence
        };

        // An ordered list must contain list items as direct children.
        const listItem = document.createElement("li");

        listItem.append(
            createResultCard(result, index, duplicateInfo)
        );

        resultList.append(listItem);
    });

    if (noResults) {
        noResults.hidden = filteredResults.length !== 0;
    }

    if (resultsSection) {
        resultsSection.hidden = false;
    }

    updateSummary(results);
}

export function showMessage(message, type = "info") {
    if (!formMessage) return;

    formMessage.textContent = message;

    formMessage.className = `form-message message-${type}`;
}

export function clearMessage() {
    if (!formMessage) return;

    formMessage.textContent = "";
    formMessage.className = "form-message";
}

export function updateInputCount(count) {
    const countElement = document.querySelector("#input-count");

    if (!countElement) return;

    countElement.textContent =
        `${count} identifier${count === 1 ? "" : "s"} entered`;
}

export function hideResults() {
    if (resultsSection) {
        resultsSection.hidden = true;
    }

    if (resultList) {
        resultList.replaceChildren();
    }

    if (noResults) {
        noResults.hidden = true;
    }

    updateSummary([]);
}

export function getResultExportRows(results) {
    if (!Array.isArray(results)) return [];

    const duplicateCounts = new Map();
    const duplicateOccurrences = new Map();

    results.forEach(result => {
        const key = result.input.trim().toUpperCase();

        duplicateCounts.set(
            key,
            (duplicateCounts.get(key) ?? 0) + 1
        );
    });

    return results.map(result => {
        const key = result.input.trim().toUpperCase();

        const occurrence =
            (duplicateOccurrences.get(key) ?? 0) + 1;

        duplicateOccurrences.set(key, occurrence);

        const decoded = result.decoded ?? {};

        return {
            identifier: result.input,
            identifierType: result.type,
            formatStatus: result.isValid
                ? "Valid format"
                : "Invalid format",
            errors: (result.errors ?? []).join("; "),
            warnings: (result.warnings ?? []).join("; "),
            listingMarker: decoded.listingStatus ?? "",
            industryCode: decoded.industryCode ?? "",
            stateCode: decoded.stateCode ?? "",
            state: decoded.state ?? "",
            incorporationYear: decoded.incorporationYear ?? "",
            companyTypeCode: decoded.companyTypeCode ?? "",
            companyType: decoded.companyType ?? "",
            rocRegistrationNumber:
                decoded.rocRegistrationNumber ?? "",
            llpSeries: decoded.series ?? "",
            llpSerialNumber: decoded.serialNumber ?? "",
            isDuplicate: (duplicateCounts.get(key) ?? 1) > 1,
            duplicateOccurrence: occurrence,
            duplicateTotal: duplicateCounts.get(key) ?? 1,
            validationLevel: result.validationLevel ?? "STRUCTURAL_ONLY"
        };
    });
}
