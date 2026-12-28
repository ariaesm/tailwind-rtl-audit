import fs from "node:fs";
import path from "node:path";

export const SUPPORTED_EXTENSIONS = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".html",
  ".vue",
  ".svelte",
  ".astro",
  ".php",
]);

export const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "out",
  "coverage",
]);

const EXACT_RULES = {
  "text-left": "text-start",
  "text-right": "text-end",
  "float-left": "float-start",
  "float-right": "float-end",
  "clear-left": "clear-start",
  "clear-right": "clear-end",
  "origin-left": "origin-start",
  "origin-right": "origin-end",
};

const PREFIX_RULES = [
  ["ml-", "ms-"],
  ["mr-", "me-"],
  ["pl-", "ps-"],
  ["pr-", "pe-"],
  ["left-", "start-"],
  ["right-", "end-"],
  ["rounded-l-", "rounded-s-"],
  ["rounded-r-", "rounded-e-"],
  ["rounded-tl-", "rounded-ss-"],
  ["rounded-tr-", "rounded-se-"],
  ["rounded-bl-", "rounded-es-"],
  ["rounded-br-", "rounded-ee-"],
  ["border-l-", "border-s-"],
  ["border-r-", "border-e-"],
  ["scroll-ml-", "scroll-ms-"],
  ["scroll-mr-", "scroll-me-"],
  ["scroll-pl-", "scroll-ps-"],
  ["scroll-pr-", "scroll-pe-"],
];

// Matches optional Tailwind variant prefixes (e.g. md:, hover:, -ml-4, !pr-2)
const TOKEN_REGEX = /((?:[a-z0-9-]+:)*)(!|-)?([a-z0-9-]+(?:\/[a-z0-9]+|\[\S+?\])?)/g;

export function mapClassToLogical(token) {
  const match = /^((?:[a-z0-9-]+:)*)(!|-)?(.+)$/.exec(token);
  if (!match) return null;
  const [, variants, modifier = "", base] = match;

  if (Object.hasOwn(EXACT_RULES, base)) {
    return `${variants}${modifier}${EXACT_RULES[base]}`;
  }
  for (const [from, to] of PREFIX_RULES) {
    if (base.startsWith(from) && base.length > from.length) {
      return `${variants}${modifier}${to}${base.slice(from.length)}`;
    }
  }
  if (base === "border-l") return `${variants}${modifier}border-s`;
  if (base === "border-r") return `${variants}${modifier}border-e`;
  if (base === "rounded-l") return `${variants}${modifier}rounded-s`;
  if (base === "rounded-r") return `${variants}${modifier}rounded-e`;
  return null;
}

export function scanContent(content, filePath = "<input>") {
  const findings = [];
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    TOKEN_REGEX.lastIndex = 0;
    let m;
    while ((m = TOKEN_REGEX.exec(line)) !== null) {
      const full = m[0];
      const replacement = mapClassToLogical(full);
      if (replacement && replacement !== full) {
        findings.push({
          file: filePath,
          line: i + 1,
          column: m.index + 1,
          from: full,
          to: replacement,
        });
      }
    }
  }
  return findings;
}

export function fixContent(content) {
  let replacements = 0;
  const updated = content.replace(TOKEN_REGEX, (full) => {
    const replacement = mapClassToLogical(full);
    if (replacement && replacement !== full) {
      replacements += 1;
      return replacement;
    }
    return full;
  });
  return { content: updated, replacements };
}

export function collectFiles(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) return [targetPath];

  const results = [];
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        results.push(...collectFiles(path.join(targetPath, entry.name)));
      }
    } else if (SUPPORTED_EXTENSIONS.has(path.extname(entry.name))) {
      results.push(path.join(targetPath, entry.name));
    }
  }
  return results;
}

export function auditPath(targetPath, { fix = false } = {}) {
  const files = collectFiles(targetPath);
  const allFindings = [];
  let fixedCount = 0;

  for (const file of files) {
    const raw = fs.readFileSync(file, "utf8");
    const findings = scanContent(raw, file);
    if (findings.length > 0) {
      allFindings.push(...findings);
      if (fix) {
        const result = fixContent(raw);
        fs.writeFileSync(file, result.content, "utf8");
        fixedCount += result.replacements;
      }
    }
  }

  return {
    filesScanned: files.length,
    issuesFound: allFindings.length,
    fixedCount,
    findings: allFindings,
  };
}
