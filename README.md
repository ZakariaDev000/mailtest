# mailtest

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg) ![License](https://img.shields.io/badge/license-MIT-green.svg) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg)

> Email address validator - format, MX records, disposable domain detection

## Features

- CLI tool
- TypeScript support

## Tech Stack

**Runtime:**
- TypeScript v6.0.2

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn

## Installation

```bash
cd mailtest
npm install
```

Or install globally:

```bash
npm install -g mailtest
```

## Usage

### CLI

```bash
mailtest
```

### Available Scripts

| Script | Command |
|--------|---------|
| `npm run build` | `tsc` |
| `npm run start` | `node dist/index.js` |

## Project Structure

```
├── src
│   ├── disposable.ts
│   ├── formatter.ts
│   ├── index.ts
│   ├── mx-checker.ts
│   └── validator.ts
├── package.json
├── README.md
└── tsconfig.json
```

## License

This project is licensed under the **MIT** license.

## Author

**Zakaria Kone**
