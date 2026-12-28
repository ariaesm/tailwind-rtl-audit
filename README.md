# tailwind-rtl-audit

[![CI](https://github.com/ariaesm/tailwind-rtl-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/ariaesm/tailwind-rtl-audit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#)

A **zero-dependency CLI** that scans React, Next.js, Vue, Svelte, Astro, and HTML projects for physical Tailwind CSS classes (`ml-`, `pr-`, `left-`, `text-left`, etc.) and converts them to RTL-safe logical equivalents (`ms-`, `pe-`, `start-`, `text-start`).

Essential for Persian, Arabic, and Hebrew teams maintaining clean bidirectional UIs.

## Usage

```bash
# Scan current directory
npx tailwind-rtl-audit ./src

# Auto-fix in place
node src/cli.js ./src --fix

# Machine-readable CI output
node src/cli.js ./src --json
```

### Example

```diff
- <div className="ml-4 pr-2 text-left md:right-0">
+ <div className="ms-4 pe-2 text-start md:end-0">
```

## Supported Conversions

- Spacing: `ml-` / `mr-` → `ms-` / `me-`, `pl-` / `pr-` → `ps-` / `pe-`
- Positioning: `left-` / `right-` → `start-` / `end-`
- Typography: `text-left` / `text-right` → `text-start` / `text-end`
- Borders & Corners: `border-l`/`r`, `rounded-l`/`r`/`tl`/`tr`/`bl`/`br`
- Variants & Modifiers: preserves `md:`, `hover:`, `-`, `!`

## Tests

```bash
npm test
```

## License

MIT © Aria Esmaeilzadeh
