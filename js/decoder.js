import {
    CIN_PATTERN,
    LISTING_STATUS,
    STATE_CODES,
    COMPANY_TYPES
} from "./constants.js";

export function decodeCIN(cin) {
    const value = String(cin ?? "").trim().toUpperCase();

    if (!CIN_PATTERN.test(value)) {
        throw new TypeError(
            "decodeCIN expects a structurally valid CIN."
        );
    }

    const listingCode = value[0];
    const industryCode = value.slice(1, 6);
    const stateCode = value.slice(6, 8);
    const incorporationYear = Number(value.slice(8, 12));
    const companyTypeCode = value.slice(12, 15);
    const rocRegistrationNumber = value.slice(15, 21);

    const state = STATE_CODES[stateCode] ?? null;
    const companyType = COMPANY_TYPES[companyTypeCode] ?? null;

    const mappingWarnings = [];

    if (!state) {
        mappingWarnings.push(
            `State/ROC reference "${stateCode}" is not available in this checker's reference map.`
        );
    }

    if (!companyType) {
        mappingWarnings.push(
            `Classification "${companyTypeCode}" is not available in this checker's reference map.`
        );
    }

    return {
        identifierType: "Company",

        listingCode,
        listingStatus: LISTING_STATUS[listingCode],

        industryCode,

        stateCode,
        state,

        incorporationYear,

        companyTypeCode,
        companyType,

        rocRegistrationNumber,

        mappingWarnings
    };
}