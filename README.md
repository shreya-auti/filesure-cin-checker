# FileSure — CIN & LLPIN Checker

A responsive web application for checking the structure and format of Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs).

## Overview

FileSure allows users to validate multiple CINs and LLPINs in one operation. It identifies structural errors, decodes available CIN components and presents the results in an organised validation report.

The application is designed for professionals such as chartered accountants, lawyers, business owners and anyone who works with Indian company identifiers.

## Features

- **Batch validation:** Validate multiple CINs and LLPINs together.
- **Structural validation:** Check identifier length, character positions and expected patterns.
- **Detailed error reporting:** Explain why an identifier fails validation.
- **CIN decoding:** Extract the encoded listing marker, industry code, state/ROC code, incorporation year, company classification and registration number.
- **LLPIN recognition:** Recognise supported hyphenated and compact LLPIN formats.
- **Reference mapping:** Display available state and company classification descriptions.
- **Duplicate detection:** Identify repeated identifiers in a batch.
- **Filtering and searching:** Filter results by validity and search for specific identifiers.
- **CSV export:** Copy or download validation results.
- **Responsive interface:** Designed to work across desktop, tablet and mobile screens.
- **Input handling:** Supports multiple identifiers separated by newlines, commas or semicolons.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript (ES modules)
- Node.js built-in test runner

No frontend framework is required.

## Project structure

```text
filesure-cin-checker/
├── index.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── constants.js
│   ├── decoder.js
│   ├── validator.js
│   ├── ui.js
│   └── app.js
├── tests/
│   └── validator.test.js
├── package.json
└── .gitignore
```

### JavaScript module responsibilities

| File | Responsibility |
|---|---|
| `constants.js` | Validation patterns and reference mappings |
| `decoder.js` | Extracts and interprets CIN components |
| `validator.js` | Validates CINs and LLPINs and generates results |
| `ui.js` | Renders results, messages and export data |
| `app.js` | Connects application logic with user interactions |
| `validator.test.js` | Tests validation behaviour and edge cases |

## Running locally

### 1. Clone the repository

```bash
git clone https://github.com/shreya-auti/filesure-cin-checker
```

### 2. Open the project directory

```bash
cd filesure-cin-checker
```

### 3. Start a local web server

For example, using Python:

```bash
python -m http.server 5500
```

### 4. Open the application

Visit:

```text
http://localhost:5500
```

Using a local web server is recommended because the application uses JavaScript modules.

## Running tests

Run the test suite from the project root:

```bash
node --test
```

The tests cover valid and invalid identifiers, malformed input, duplicate identifiers, character handling, incorporation-year checks, reference mappings and other edge cases.

## Understanding validation results

### CIN

A standard CIN has 21 characters.

| Position | Component |
|---|---|
| 1 | Listing marker (`L` or `U`) |
| 2–6 | Industry code |
| 7–8 | State/ROC code |
| 9–12 | Incorporation year |
| 13–15 | Company classification code |
| 16–21 | ROC registration number |

### LLPIN

The checker recognises the supported seven-character LLPIN structure, with an optional hyphen between the three-letter prefix and four-digit number.

Example:

```text
AAA-1234
AAA1234
```

## Important limitations

**FileSure performs structural and format validation. It does not currently connect to the Ministry of Corporate Affairs (MCA) registry or another live company-data service.**

Therefore:

- A valid format does not establish that a company or LLP is registered.
- A valid format does not establish that an entity is active or compliant.
- The `L` and `U` markers are interpreted from the CIN structure; current stock-exchange listing status is not independently verified.
- State and company classification descriptions depend on the reference mappings included in the application.
- An unavailable reference mapping does not automatically make an otherwise structurally valid CIN invalid.
- A structurally valid LLPIN does not prove that an LLP exists in the official registry.

For official registration and status information, consult the Ministry of Corporate Affairs (MCA) portal.

## Testing and quality

The current automated validation suite contains 30 tests, covering core validation behaviour and selected edge cases.

The project is also being checked for browser functionality, responsive behaviour and accessibility.

## Deployment

The application is a static website and can be deployed using free static hosting services such as:

- GitHub Pages
- Netlify
- Vercel

No application server is required for the current format-validation functionality.

## Project purpose

This project was developed as a take-home assignment for FileSure, with AI-assisted development and independent verification of implementation decisions.

The focus is on correctness, readable validation feedback, maintainable code, responsive design and transparent communication of limitations.
