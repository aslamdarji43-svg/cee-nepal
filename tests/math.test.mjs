import assert from "node:assert/strict";
import test from "node:test";
import katex from "katex";
import "katex/contrib/mhchem";
import { formatProseSegment } from "../src/components/math/formatProse.ts";

test("formatProseSegment formats bold, italic species names, code, and escapes HTML", () => {
  const formatted = formatProseSegment(
    "**Homologous** *Bougainvillea* thorn & *Cucurbita* tendril -> *Ramapithecus*"
  );
  assert.ok(formatted.includes("<strong>Homologous</strong>"));
  assert.ok(formatted.includes("<em>Bougainvillea</em>"));
  assert.ok(formatted.includes("<em>Cucurbita</em>"));
  assert.ok(formatted.includes("<em>Ramapithecus</em>"));
  assert.ok(formatted.includes("&amp;"));
  assert.ok(!formatted.includes("*Bougainvillea*"));
});

test("katex with mhchem renders \\ce{CH4, NH3, H2, H2O} cleanly without undefined macro errors", () => {
  const html = katex.renderToString("\\ce{CH4, NH3, H2, H2O}", {
    throwOnError: false,
    strict: false,
    trust: false,
  });
  assert.ok(!html.includes("#cc0000"), "Should not emit KaTeX red error color");
  assert.ok(!html.includes("katex-error"), "Should not emit katex-error class");
  assert.ok(html.includes("<msub>") && html.includes("vlist"), "Should render chemical subscripts cleanly");
});
