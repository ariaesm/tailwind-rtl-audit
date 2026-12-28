#!/usr/bin/env node
import { auditPath } from "./auditor.js";

const args = process.argv.slice(2);
const fix = args.includes("--fix");
const jsonOut = args.includes("--json");
const target = args.find((a) => !a.startsWith("--")) || ".";

const report = auditPath(target, { fix });

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Scanned ${report.filesScanned} file(s).`);
  if (report.issuesFound === 0) {
    console.log("All Tailwind classes are RTL-safe.");
  } else {
    for (const f of report.findings) {
      console.log(`${f.file}:${f.line}:${f.column}  ${f.from} -> ${f.to}`);
    }
    console.log(
      fix
        ? `\nFixed ${report.fixedCount} physical class(es).`
        : `\nFound ${report.issuesFound} physical class(es). Re-run with --fix to convert automatically.`
    );
  }
}

process.exit(!fix && report.issuesFound > 0 ? 1 : 0);
