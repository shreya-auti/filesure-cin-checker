export const CIN_LENGTH = 21;

export const CIN_PATTERN =
    /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;

export const LLPIN_PATTERN = /^[A-Z]{3}-?[0-9]{4}$/;

export const CURRENT_YEAR = new Date().getFullYear();

export const MIN_REASONABLE_INCORPORATION_YEAR = 1850;

export const LISTING_STATUS = Object.freeze({
    L: "Listed marker encoded in CIN",
    U: "Unlisted marker encoded in CIN"
});

// Practical reference map, not an exhaustive official MCA list.
export const STATE_CODES = Object.freeze({
    AN: "Andaman and Nicobar Islands",
    AP: "Andhra Pradesh (historical code)",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CH: "Chandigarh",
    CG: "Chhattisgarh",
    DD: "Daman and Diu",
    DL: "Delhi",
    DN: "Dadra and Nagar Haveli",
    GA: "Goa",
    GJ: "Gujarat",
    HR: "Haryana",
    HP: "Himachal Pradesh",
    JK: "Jammu and Kashmir",
    JH: "Jharkhand",
    KA: "Karnataka",
    KL: "Kerala",
    LD: "Lakshadweep",
    MP: "Madhya Pradesh",
    MH: "Maharashtra",
    MN: "Manipur",
    ML: "Meghalaya",
    MZ: "Mizoram",
    NL: "Nagaland",
    OD: "Odisha",
    OR: "Odisha (legacy code)",
    PB: "Punjab",
    PY: "Puducherry",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TG: "Telangana",
    TS: "Telangana (alternate reference code; verify individually)",
    TN: "Tamil Nadu",
    TR: "Tripura",
    UP: "Uttar Pradesh",
    UK: "Uttarakhand",
    UA: "Uttarakhand (legacy code)",
    WB: "West Bengal"
});

// Codes documented in MoSPI's CIN reference material.
// OPC is included as supplementary reference information.
export const COMPANY_TYPES = Object.freeze({
    GOI: "Union Government company",
    SGC: "State Government company",
    PLC: "Public limited Indian non-government company",
    PTC: "Private limited Indian non-government company",
    FLC: "Public limited foreign company incorporated in India",
    FTC: "Private limited foreign company incorporated in India",
    ULL: "Unlimited liability public company",
    ULT: "Unlimited liability private company",
    GAP: "Guarantee and association public company",
    GAT: "Guarantee and association private company",
    NPL: "Section 25 company (historical classification)",
    OPC: "One Person Company (supplementary reference)"
});