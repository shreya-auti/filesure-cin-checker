import {
    CIN_LENGTH,
    CIN_PATTERN,
    LLPIN_PATTERN,
    CURRENT_YEAR,
    MIN_REASONABLE_INCORPORATION_YEAR
} from "./constants.js";

import { decodeCIN } from "./decoder.js";

function containsNonAscii(value) {
    const normalized = String(value ?? "")
        .replace(/[\u2012\u2013\u2014\u2212]/g, "-");

    return /[^\x00-\x7F]/.test(normalized);
}

function normalizeInput(value) {
    let input = String(value ?? "").trim();

    // Normalize common pasted dash characters.
    input = input.replace(/[\u2012\u2013\u2014\u2212]/g, "-");

    // Remove an optional identifier label.
    input = input.replace(/^(?:CIN|LLPIN)\s*:\s*/i, "");
    input = input.trim().toUpperCase();
    // Accept a space as a separator in an LLPIN.
    input = input.replace(
        /^([A-Z]{3})\s+([0-9]{4})$/,
        "$1-$2"
    );
    return input;
}

function hasInvisibleCharacters(value) {
    return /[\u200B-\u200D\uFEFF]/.test(value);
}

function isLLPINCandidate(input) {
    return (
        LLPIN_PATTERN.test(input) ||
        /^[A-Z]{3}[- ]?[0-9]{0,4}$/.test(input)
    );
}

export function identifyIdentifier(value) {
    const raw = String(value ?? "").trim();

    if (containsNonAscii(raw)) {
        return "UNKNOWN";
    }

    const input = normalizeInput(raw);

    // Important: check LLPIN before the L/U CIN prefix.
    if (LLPIN_PATTERN.test(input)) {
        return "LLPIN";
    }

    if (
        input.length === CIN_LENGTH ||
        /^[LU]/.test(input)
    ) {
        return "CIN";
    }

    if (isLLPINCandidate(input)) {
        return "LLPIN";
    }

    return "UNKNOWN";
}

export function validateCIN(value, options = {}) {
    const settings = options ?? {};
    const raw = String(value ?? "").trim();

    const errors = [];
    const warnings = [];

    if (containsNonAscii(raw)) {
        return {
            input: raw,
            type: "CIN",
            isValid: false,
            errors: [
                "The identifier contains non-ASCII or unsupported characters. Check for copied symbols or unusual characters."
            ],
            warnings,
            decoded: null,
            validationLevel: "STRUCTURAL_ONLY"
        };
    }

    if (hasInvisibleCharacters(raw)) {
        return {
            input: raw,
            type: "CIN",
            isValid: false,
            errors: [
                "The identifier contains an invisible character. Remove hidden formatting characters and try again."
            ],
            warnings,
            decoded: null,
            validationLevel: "STRUCTURAL_ONLY"
        };
    }

    const input = normalizeInput(raw);
    const yearNow = Number.isInteger(settings.currentYear)
        ? settings.currentYear
        : CURRENT_YEAR;

    if (input.length !== CIN_LENGTH) {
        errors.push(
            `CIN must contain exactly ${CIN_LENGTH} characters. Received ${input.length}.`
        );
    } else {
        if (!/^[LU]$/.test(input[0])) {
            errors.push("The first character must be L or U.");
        }

        if (!/^[0-9]{5}$/.test(input.slice(1, 6))) {
            errors.push(
                "Characters 2–6 must contain a five-digit industry code."
            );
        }

        if (!/^[A-Z]{2}$/.test(input.slice(6, 8))) {
            errors.push(
                "Characters 7–8 must contain a two-letter state/ROC code."
            );
        }

        const yearPart = input.slice(8, 12);

        if (!/^[0-9]{4}$/.test(yearPart)) {
            errors.push(
                "Characters 9–12 must contain a four-digit incorporation year."
            );
        } else {
            const year = Number(yearPart);

            if (year === 0) {
                errors.push("The incorporation year cannot be 0000.");
            } else if (year > yearNow) {
                errors.push(
                    `The incorporation year cannot be later than ${yearNow}.`
                );
            } else if (year < MIN_REASONABLE_INCORPORATION_YEAR) {
                warnings.push(
                    "The incorporation year is unusually old. Check the identifier against MCA records."
                );
            }
        }

        if (!/^[A-Z]{3}$/.test(input.slice(12, 15))) {
            errors.push(
                "Characters 13–15 must contain a three-letter classification code."
            );
        }

        if (!/^[0-9]{6}$/.test(input.slice(15, 21))) {
            errors.push(
                "Characters 16–21 must contain a six-digit ROC registration number."
            );
        }
    }

    const isValid = errors.length === 0;
    const decoded = isValid ? decodeCIN(input) : null;

    if (decoded) {
        warnings.push(...decoded.mappingWarnings);
    }

    return {
        input,
        type: "CIN",
        isValid,
        errors,
        warnings,
        decoded,
        validationLevel: "STRUCTURAL_ONLY"
    };
}

export function validateLLPIN(value) {
    const raw = String(value ?? "").trim();

    if (containsNonAscii(raw) || hasInvisibleCharacters(raw)) {
        return {
            input: raw,
            type: "LLPIN",
            isValid: false,
            errors: [
                "The LLPIN contains unsupported or invisible characters."
            ],
            warnings: [],
            decoded: null,
            validationLevel: "STRUCTURAL_ONLY"
        };
    }

    const input = normalizeInput(raw);
    const isValid = LLPIN_PATTERN.test(input);

    const errors = isValid
        ? []
        : [
            "LLPIN must contain three letters followed by four digits. Example: AAA-1234. The hyphen is optional in this checker."
        ];

    return {
        input,
        type: "LLPIN",
        isValid,
        errors,
        warnings: [],
        decoded: isValid
            ? {
                identifierType: "Limited Liability Partnership",
                series: input.slice(0, 3),
                serialNumber: input.slice(-4),
                note:
                    "The LLPIN does not encode state, incorporation year, or company classification."
            }
            : null,
        validationLevel: "STRUCTURAL_ONLY"
    };
}

export function validateIdentifier(value, options = {}) {
    const raw = String(value ?? "").trim();

    if (containsNonAscii(raw) || hasInvisibleCharacters(raw)) {
        return {
            input: raw,
            type: "UNKNOWN",
            isValid: false,
            errors: [
                "The identifier contains unsupported or invisible characters. Remove them and try again."
            ],
            warnings: [],
            decoded: null,
            validationLevel: "STRUCTURAL_ONLY"
        };
    }

    const input = normalizeInput(raw);
    const type = identifyIdentifier(input);

    if (type === "CIN") {
        return validateCIN(input, options);
    }

    if (type === "LLPIN") {
        return validateLLPIN(input);
    }

    return {
        input,
        type: "UNKNOWN",
        isValid: false,
        errors: [
            "Unable to identify this input as a CIN or LLPIN. Check the identifier format."
        ],
        warnings: [],
        decoded: null,
        validationLevel: "STRUCTURAL_ONLY"
    };
}

export function validateIdentifiers(multilineText, options = {}) {
    return String(multilineText ?? "")
        .split(/[\r\n,;]+/)
        .map(line => line.trim())
        .filter(Boolean)
        .map(identifier => validateIdentifier(identifier, options));
}