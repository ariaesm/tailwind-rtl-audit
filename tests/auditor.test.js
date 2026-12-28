import test from "node:test";
import assert from "node:assert/strict";
import { mapClassToLogical, scanContent, fixContent } from "../src/auditor.js";

test("maps exact physical utilities to logical equivalents", () => {
  assert.equal(mapClassToLogical("text-left"), "text-start");
  assert.equal(mapClassToLogical("text-right"), "text-end");
  assert.equal(mapClassToLogical("float-left"), "float-start");
});

test("maps directional spacing and variants", () => {
  assert.equal(mapClassToLogical("ml-4"), "ms-4");
  assert.equal(mapClassToLogical("md:pr-6"), "md:pe-6");
  assert.equal(mapClassToLogical("hover:-left-2"), "hover:-start-2");
  assert.equal(mapClassToLogical("rounded-tl-lg"), "rounded-ss-lg");
  assert.equal(mapClassToLogical("border-r"), "border-e");
  assert.equal(mapClassToLogical("flex"), null);
});

test("scans and fixes JSX snippet", () => {
  const input = `<div className="ml-4 pr-2 text-left md:right-0">Hello</div>`;
  const findings = scanContent(input, "Card.tsx");
  assert.equal(findings.length, 4);
  const fixed = fixContent(input);
  assert.equal(fixed.replacements, 4);
  assert.equal(
    fixed.content,
    `<div className="ms-4 pe-2 text-start md:end-0">Hello</div>`
  );
});
