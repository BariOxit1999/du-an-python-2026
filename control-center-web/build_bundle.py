#!/usr/bin/env python3
"""
Python Journey 2026 — Single Control Center Bundler & Validator
---------------------------------------------------------------
Tự động gộp:
  - src/Code.gs                           -> exports/Code_gs.txt
  - src/Index.html + src/modules/*.css/js -> exports/Index_html.txt

Tích hợp tự kiểm tra cú pháp JavaScript & an toàn Google Apps Script bằng Node.js
(tách từng <script> bằng regex không tham lam + kiểm tra không chứa </script>,
không vượt ngưỡng 52KB/block tránh lỗi cắt TextNode 64KB của Apps Script,
không lỗi double-escape regex, không lỗi cú pháp vm.Script) trước khi ghi ra exports/.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
SRC_DIR = BASE_DIR / "src"
MODULES_DIR = SRC_DIR / "modules"
EXPORTS_DIR = BASE_DIR / "exports"

CODE_GS_SRC = SRC_DIR / "Code.gs"
INDEX_HTML_SRC = SRC_DIR / "Index.html"
CODE_GS_OUT = EXPORTS_DIR / "Code_gs.txt"
INDEX_HTML_OUT = EXPORTS_DIR / "Index_html.txt"

CSS_MARKER = "<!-- {{MODULES_CSS}} -->"
JS_MARKER = "<!-- {{MODULES_JS}} -->"

NODE_VALIDATOR = r"""
const fs = require('fs');
const vm = require('vm');

const [gsPath, htmlPath] = process.argv.slice(2);
const gsSrc = fs.readFileSync(gsPath, 'utf8');
const htmlSrc = fs.readFileSync(htmlPath, 'utf8');

let failures = 0;
function fail(msg) { console.error('[FAIL]', msg); failures++; }
function pass(msg) { console.log('[PASS]', msg); }

// 1. Validate Code.gs syntax
try {
  new vm.Script(gsSrc, { filename: 'Code.gs' });
  pass(`Code.gs syntax OK (${gsSrc.split(/\r?\n/).length} lines, ${Buffer.byteLength(gsSrc, 'utf8')} bytes)`);
} catch (err) {
  fail('Code.gs syntax error: ' + err.message);
}

// 2. Extract all <script> blocks with non-greedy regex (as required)
const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
const blocks = [];
let m;
while ((m = scriptRe.exec(htmlSrc)) !== null) {
  const full = m[0];
  const openTag = full.slice(0, full.indexOf('>') + 1);
  const body = m[1];
  blocks.push({ openTag, body, bytes: Buffer.byteLength(body, 'utf8'), chars: body.length });
}

// Cross-check that removing extracted <script>...</script> leaves 0 orphan <script or </script> in HTML
const withoutScripts = htmlSrc.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
if (/<\/?script\b/i.test(withoutScripts)) {
  fail('Orphan <script> or </script> tag found outside balanced script blocks');
} else {
  pass(`Extracted ${blocks.length} <script> blocks cleanly (0 orphan tags)`);
}

// 3. Check each <script> block individually + size safety (< 52KB for Apps Script TextNode safety)
const MAX_SCRIPT_BYTES = 52000;
blocks.forEach((blk, idx) => {
  if (/<\/script/i.test(blk.body)) {
    fail(`Block #${idx} (${blk.openTag}) contains unescaped </script> inside JS`);
  }
  if (blk.bytes >= MAX_SCRIPT_BYTES) {
    fail(`Block #${idx} (${blk.openTag}) exceeds ${MAX_SCRIPT_BYTES} bytes (${blk.bytes} bytes) — split to stay safely under 64KB Apps Script limit!`);
  } else {
    pass(`Block #${idx} ${blk.openTag}: ${blk.chars} chars / ${blk.bytes} bytes (< ${MAX_SCRIPT_BYTES}B)`);
  }

  // Check double-escaped regex literals
  const regexLiteralRe = /(?<![\\\/\*])\/((?:[^\/\\\n]|\\.)+)\/[gimsuy]*/g;
  const lines = blk.body.split(/\r?\n/);
  lines.forEach((line, lIdx) => {
    const t = line.trim();
    if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return;
    const noStrings = line
      .replace(/'(?:[^'\\]|\\.)*'/g, "''")
      .replace(/"(?:[^"\\]|\\.)*"/g, '""')
      .replace(/`(?:[^`\\]|\\.)*`/g, '``');
    let rm;
    while ((rm = regexLiteralRe.exec(noStrings)) !== null) {
      if (/\\\\[dwsbDWBS.]/.test(rm[1])) {
        fail(`Block #${idx} line ${lIdx + 1}: suspicious double-escaped regex literal /${rm[1]}/`);
      }
    }
  });

  // Check Apps Script hazards
  if (/\bcatch\s*\{/.test(blk.body)) {
    fail(`Block #${idx} (${blk.openTag}) contains optional catch {} — use catch (_e) {}`);
  }
  if (/\\u[0-9a-fA-FxX]{4}/.test(blk.body)) {
    fail(`Block #${idx} (${blk.openTag}) contains \\uXXXX literal — use String.fromCharCode(...)`);
  }

  // Parse syntax with vm.Script
  try {
    new vm.Script(blk.body, { filename: `Index.html#block-${idx}` });
  } catch (err) {
    fail(`Block #${idx} (${blk.openTag}) syntax error: ${err.message}`);
  }
});

// 4. Parse ALL <script> blocks combined in global scope to catch duplicate top-level const/let
const combinedJs = blocks.map((b) => b.body).join('\n;\n');
try {
  new vm.Script(combinedJs, { filename: 'Index.html#combined' });
  pass('Combined global scope parse OK across all <script> blocks (0 duplicate declarations)');
} catch (err) {
  fail('Combined global scope parse error: ' + err.message);
}

// 5. Verify all <style> blocks stay < 52KB too
const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
let sm;
let sIdx = 0;
while ((sm = styleRe.exec(htmlSrc)) !== null) {
  const bytes = Buffer.byteLength(sm[1], 'utf8');
  if (bytes >= MAX_SCRIPT_BYTES) {
    fail(`Style block #${sIdx} exceeds ${MAX_SCRIPT_BYTES} bytes (${bytes} bytes)`);
  } else {
    pass(`Style block #${sIdx}: ${bytes} bytes (< ${MAX_SCRIPT_BYTES}B)`);
  }
  sIdx++;
}

// 6. Verify all direct localStorage/sessionStorage accesses are inside safe helpers or try/catch
const rawStorage = [];
blocks.forEach((blk, idx) => {
  blk.body.split(/\r?\n/).forEach((line, lIdx) => {
    if (/\b(localStorage|sessionStorage)\b/.test(line) &&
        !line.includes('window.localStorage') &&
        !line.includes('window.sessionStorage') &&
        !line.includes('try {')) {
      rawStorage.push(`Block #${idx}:${lIdx + 1}: ${line.trim()}`);
    }
  });
});
if (rawStorage.length > 0) {
  fail('Unguarded localStorage/sessionStorage access found:\n  ' + rawStorage.join('\n  '));
} else {
  pass('All localStorage/sessionStorage accesses guarded safely');
}

// 7. Verify all google.script.run terminal RPC calls exist in Code.gs
const rpcCalls = [];
let pos = 0;
while ((pos = combinedJs.indexOf('google.script.run', pos)) !== -1) {
  let p = pos + 'google.script.run'.length;
  if (combinedJs[pos - 1] === '!' || /^\s*[\)\&\|;,]/.test(combinedJs.slice(p, p + 6))) {
    pos = p;
    continue;
  }
  while (p < combinedJs.length) {
    while (p < combinedJs.length && /\s/.test(combinedJs[p])) p++;
    if (combinedJs[p] !== '.') break;
    p++;
    const nm = combinedJs.slice(p).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (!nm) break;
    const fnName = nm[1];
    p += nm[0].length - 1;
    let depth = 0;
    let inStr = null;
    while (p < combinedJs.length) {
      const ch = combinedJs[p];
      if (inStr) {
        if (ch === '\\') { p += 2; continue; }
        if (ch === inStr) inStr = null;
      } else {
        if (ch === '\'' || ch === '"' || ch === '`') inStr = ch;
        else if (ch === '(') depth++;
        else if (ch === ')') { depth--; if (depth === 0) { p++; break; } }
      }
      p++;
    }
    if (fnName !== 'withSuccessHandler' && fnName !== 'withFailureHandler') {
      rpcCalls.push(fnName);
      break;
    }
  }
  pos = p;
}
const uniqueRpcs = [...new Set(rpcCalls)];
const missingRpcs = uniqueRpcs.filter((fn) => !new RegExp(`function\\s+${fn}\\s*\\(`).test(gsSrc));
if (missingRpcs.length > 0) {
  fail('Missing backend RPC functions in Code.gs: ' + missingRpcs.join(', '));
} else {
  pass(`All ${uniqueRpcs.length} google.script.run RPC calls verified in Code.gs: ${uniqueRpcs.join(', ')}`);
}

if (failures > 0) {
  console.error(`\nVALIDATION FAILED (${failures} errors). Exports were NOT overwritten.`);
  process.exit(1);
}
console.log('\nVALIDATION PASSED — 0 ERRORS!');
"""


def read_utf8(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def assemble_html() -> str:
    base_html = read_utf8(INDEX_HTML_SRC)
    if CSS_MARKER not in base_html:
        raise RuntimeError(f"Thiếu marker {CSS_MARKER} trong {INDEX_HTML_SRC}")
    if JS_MARKER not in base_html:
        raise RuntimeError(f"Thiếu marker {JS_MARKER} trong {INDEX_HTML_SRC}")

    css_blocks: list[str] = []
    js_blocks: list[str] = []

    if MODULES_DIR.exists():
        for css_file in sorted(MODULES_DIR.glob("*.css")):
            css_text = read_utf8(css_file).strip()
            if css_text:
                css_blocks.append(f'  <style id="pyj-css-{css_file.stem}">\n{css_text}\n  </style>')
        for js_file in sorted(MODULES_DIR.glob("*.js")):
            js_text = read_utf8(js_file).strip()
            if js_text:
                js_blocks.append(f'  <script id="pyj-mod-{js_file.stem}">\n{js_text}\n  </script>')

    css_inject = "\n".join(css_blocks)
    js_inject = "\n".join(js_blocks)

    out_html = base_html.replace(CSS_MARKER, css_inject, 1)
    out_html = out_html.replace(JS_MARKER, js_inject, 1)
    return out_html


def validate_with_node(gs_text: str, html_text: str) -> None:
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        gs_tmp = tmp / "Code.gs"
        html_tmp = tmp / "Index.html"
        validator_js = tmp / "validate.js"

        gs_tmp.write_text(gs_text, encoding="utf-8", newline="\n")
        html_tmp.write_text(html_text, encoding="utf-8", newline="\n")
        validator_js.write_text(NODE_VALIDATOR, encoding="utf-8", newline="\n")

        proc = subprocess.run(
            ["node", str(validator_js), str(gs_tmp), str(html_tmp)],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if proc.stdout:
            print(proc.stdout.rstrip())
        if proc.stderr:
            print(proc.stderr.rstrip(), file=sys.stderr)
        if proc.returncode != 0:
            sys.exit(proc.returncode)


def main() -> None:
    print("=== Python Journey Control Center — Build & Validate ===")
    gs_text = read_utf8(CODE_GS_SRC)
    html_text = assemble_html()

    validate_with_node(gs_text, html_text)

    EXPORTS_DIR.mkdir(parents=True, exist_ok=True)
    CODE_GS_OUT.write_text(gs_text, encoding="utf-8", newline="\n")
    INDEX_HTML_OUT.write_text(html_text, encoding="utf-8", newline="\n")

    print(
        f"\n[OK] Đã xuất thành công:\n"
        f"  - {CODE_GS_OUT.relative_to(BASE_DIR.parent)} ({CODE_GS_OUT.stat().st_size:,} bytes)\n"
        f"  - {INDEX_HTML_OUT.relative_to(BASE_DIR.parent)} ({INDEX_HTML_OUT.stat().st_size:,} bytes)"
    )


if __name__ == "__main__":
    main()
