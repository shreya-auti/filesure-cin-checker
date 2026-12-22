import test from "node:test";
import assert from "node:assert/strict";

import {
    validateCIN,
    validateLLPIN,
    validateIdentifier,
    validateIdentifiers
} from "../js/validator.js";

import {
    decodeCIN
} from "../js/decoder.js";


// =======================================================
// CIN TESTS
// =======================================================

test("accepts a structurally valid CIN", () => {

    const result = validateCIN(
        "L17110MH1973PLC019786",
        { currentYear: 2026 }
    );

    assert.equal(result.isValid, true);

    assert.equal(result.type, "CIN");

    assert.equal(result.decoded.state, "Maharashtra");

    assert.equal(result.decoded.incorporationYear, 1973);

});


test("rejects a CIN with incorrect length", () => {

    const result = validateCIN("L17110MH1973PLC01978");

    assert.equal(result.isValid, false);

    assert.ok(result.errors.length > 0);

});


test("rejects an invalid listing marker", () => {

    const result = validateCIN(
        "X17110MH1973PLC019786"
    );

    assert.equal(result.isValid, false);

});


test("rejects a non-numeric industry code", () => {

    const result = validateCIN(
        "L17A10MH1973PLC019786"
    );

    assert.equal(result.isValid, false);

});


test("rejects a future incorporation year", () => {

    const result = validateCIN(
        "L17110MH2099PLC019786",
        { currentYear: 2026 }
    );

    assert.equal(result.isValid, false);

});


test("unknown state mapping does not invalidate structure", () => {

    const result = validateCIN(
        "L17110ZZ1973PLC019786",
        { currentYear: 2026 }
    );

    assert.equal(result.isValid, true);

    assert.equal(result.decoded.state, null);

    assert.equal(result.decoded.mappingWarnings.length, 1);

});


test("unknown classification mapping does not invalidate structure", () => {

    const result = validateCIN(
        "L17110MH1973XYZ019786",
        { currentYear: 2026 }
    );

    assert.equal(result.isValid, true);

    assert.equal(result.decoded.companyType, null);

});


// =======================================================
// LLPIN TESTS
// =======================================================

test("accepts a hyphenated LLPIN example", () => {

    const result = validateLLPIN("AAA-1234");

    assert.equal(result.isValid, true);

    assert.equal(result.type, "LLPIN");

});


test("accepts the compact LLPIN pattern", () => {

    const result = validateLLPIN("AAA1234");

    assert.equal(result.isValid, true);

});


test("rejects an incorrectly structured LLPIN", () => {

    const result = validateLLPIN("AA-1234");

    assert.equal(result.isValid, false);

});


// =======================================================
// GENERAL VALIDATION TESTS
// =======================================================

test("identifies an unknown input", () => {

    const result = validateIdentifier("HELLO");

    assert.equal(result.type, "UNKNOWN");

    assert.equal(result.isValid, false);

});


test("preserves duplicate identifiers in batch validation", () => {

    const results = validateIdentifiers(
        "AAA-1234\n\nAAA-1234"
    );

    assert.equal(results.length, 2);

    assert.equal(results[0].input, results[1].input);

});


test("ignores blank lines in batch validation", () => {

    const results = validateIdentifiers(
        "\nAAA-1234\n\n"
    );

    assert.equal(results.length, 1);

});


test("decoder rejects malformed CIN input", () => {

    assert.throws(
        () => decodeCIN("NOT-A-CIN"),
        TypeError
    );

});
test("identifies an LLPIN beginning with L correctly", () => {
    const result = validateIdentifier("LAA-1234");

    assert.equal(result.type, "LLPIN");
    assert.equal(result.isValid, true);
});

test("identifies an LLPIN beginning with U correctly", () => {
    const result = validateIdentifier("UAA-1234");

    assert.equal(result.type, "LLPIN");
    assert.equal(result.isValid, true);
});

test("accepts lowercase compact LLPIN", () => {
    const result = validateIdentifier("aaa1234");

    assert.equal(result.type, "LLPIN");
    assert.equal(result.isValid, true);
});

test("accepts LLPIN with a space separator", () => {
    const result = validateIdentifier("AAA 1234");

    assert.equal(result.isValid, true);
});

test("accepts LLPIN with an en dash", () => {
    const result = validateIdentifier("AAA–1234");

    assert.equal(result.isValid, true);
});

test("accepts a CIN label prefix", () => {
    const result = validateIdentifier(
        "CIN: L17110MH1973PLC019786"
    );

    assert.equal(result.type, "CIN");
    assert.equal(result.isValid, true);
});

test("accepts an LLPIN label prefix", () => {
    const result = validateIdentifier("LLPIN: AAA-1234");

    assert.equal(result.type, "LLPIN");
    assert.equal(result.isValid, true);
});

test("warns about an unusually old incorporation year", () => {
    const result = validateCIN(
        "L17110MH1700PLC019786",
        { currentYear: 2026 }
    );

    assert.equal(result.isValid, true);
    assert.ok(result.warnings.length > 0);
});

test("rejects a zero incorporation year", () => {
    const result = validateCIN(
        "L17110MH0000PLC019786"
    );

    assert.equal(result.isValid, false);
});

test("handles null validation options", () => {
    const result = validateCIN(
        "L17110MH1973PLC019786",
        null
    );

    assert.equal(result.isValid, true);
});

test("passes currentYear through validateIdentifier", () => {
    const result = validateIdentifier(
        "L17110MH2027PLC019786",
        { currentYear: 2026 }
    );

    assert.equal(result.isValid, false);
});

test("splits comma-separated identifiers", () => {
    const results = validateIdentifiers(
        "AAA-1234, AAB-1234"
    );

    assert.equal(results.length, 2);
    assert.equal(results[0].isValid, true);
    assert.equal(results[1].isValid, true);
});

test("splits semicolon-separated identifiers", () => {
    const results = validateIdentifiers(
        "AAA-1234; AAB-1234"
    );

    assert.equal(results.length, 2);
});

test("recognizes the Telangana TG reference", () => {
    const result = validateCIN(
        "U72200TG2015PTC123456"
    );

    assert.equal(result.isValid, true);
    assert.equal(result.decoded.state, "Telangana");
});

test("does not accept non-ASCII lookalike characters", () => {
    const result = validateIdentifier(
        "L17110MH1973PLC01978ſ"
    );

    assert.equal(result.isValid, false);
});

test("reports invisible characters", () => {
    const result = validateIdentifier(
        "AAA-\u200B1234"
    );

    assert.equal(result.isValid, false);
    assert.match(result.errors[0], /invisible/i);
});