/**
 * Mother Knows Best (#60): encrypt synced markdown for the password reader.
 * Plaintext assets/stories/60.md stays gitignored; mother-knows-best.enc.json is committed.
 */

import { createHash, createCipheriv, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const MKB_STORY_ID = 60;
export const MKB_GATE_DOMAIN = "story-site:mother-knows-best:gate:";
export const MKB_KEY_DOMAIN = "story-site:mother-knows-best:key:";

export function mkbPlaintextPath(repoRoot) {
  return join(repoRoot, "assets", "stories", "60.md");
}

export function mkbCiphertextPath(repoRoot) {
  return join(
    repoRoot,
    "assets",
    "stories",
    "mother-knows-best.enc.json",
  );
}

export function sha256HexUtf8(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function sha256Utf8Bytes(text) {
  return createHash("sha256").update(text, "utf8").digest();
}

export function readEncSourceSha256(encPath) {
  if (!existsSync(encPath)) return null;
  try {
    const payload = JSON.parse(readFileSync(encPath, "utf8"));
    const h = payload?.sourceSha256;
    return typeof h === "string" && /^[a-f0-9]{64}$/i.test(h) ? h.toLowerCase() : null;
  } catch {
    return null;
  }
}

export function plaintextSourceSha256FromFile(mdPath) {
  if (!existsSync(mdPath)) return null;
  return sha256HexUtf8(readFileSync(mdPath, "utf8"));
}

/**
 * @returns {{ status: 'missing-md' | 'missing-password' | 'unchanged' | 'updated', sourceSha256?: string, gateHash?: string }}
 */
export function refreshMotherKnowsBestCiphertext(repoRoot, env = process.env) {
  const mdPath = mkbPlaintextPath(repoRoot);
  const outPath = mkbCiphertextPath(repoRoot);
  if (!existsSync(mdPath)) {
    return { status: "missing-md" };
  }

  const password = (env.MOTHER_KNOWS_BEST_READER_PASSWORD || "beta").trim();
  if (!password) {
    return { status: "missing-password" };
  }

  const plaintextUtf8 = readFileSync(mdPath, "utf8");
  const sourceSha256 = sha256HexUtf8(plaintextUtf8);
  const existing = readEncSourceSha256(outPath);
  if (existing === sourceSha256) {
    return { status: "unchanged", sourceSha256 };
  }

  const plaintext = Buffer.from(plaintextUtf8, "utf8");
  const key = sha256Utf8Bytes(MKB_KEY_DOMAIN + password);
  const gateHash = sha256Utf8Bytes(MKB_GATE_DOMAIN + password).toString("hex");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();

  const payload = {
    v: 1,
    alg: "AES-256-GCM",
    sourceSha256,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  };

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(payload) + "\n", "utf8");

  return { status: "updated", sourceSha256, gateHash };
}

/**
 * Increment storyCiphertextVersion for story #60 in data/stories.js.
 */
export function bumpMotherKnowsBestCiphertextVersion(storiesJsPath) {
  const content = readFileSync(storiesJsPath, "utf8");
  const lines = content.split("\n");

  let start = -1;
  let end = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start === -1) {
      if (lines[i] === "  {") start = i;
    } else if (lines[i] === "  }," || lines[i] === "  }") {
      let is60 = false;
      for (let j = start; j <= i; j++) {
        const m = lines[j].match(/^    id:\s+60,\s*$/);
        if (m) {
          is60 = true;
          break;
        }
      }
      if (is60) {
        end = i;
        break;
      }
      start = -1;
    }
  }
  if (end === -1) {
    return { status: "block-not-found" };
  }

  const VER_RE = /^    storyCiphertextVersion:\s+(\d+),\s*$/;
  let verIdx = -1;
  let oldVer = null;
  for (let i = start; i <= end; i++) {
    const m = lines[i].match(VER_RE);
    if (m) {
      verIdx = i;
      oldVer = Number(m[1]);
      break;
    }
  }
  if (verIdx === -1) {
    return { status: "version-field-not-found" };
  }

  const newVer = oldVer + 1;
  lines[verIdx] = `    storyCiphertextVersion: ${newVer},`;
  writeFileSync(storiesJsPath, lines.join("\n"), "utf8");
  return { status: "updated", from: oldVer, to: newVer };
}

/** @returns {{ ok: true } | { ok: false, message: string }} */
export function verifyMotherKnowsBestCiphertext(repoRoot) {
  const mdPath = mkbPlaintextPath(repoRoot);
  const encPath = mkbCiphertextPath(repoRoot);
  if (!existsSync(encPath)) {
    return { ok: false, message: `Missing ${encPath}` };
  }
  if (!existsSync(mdPath)) {
    return {
      ok: false,
      message: `Missing ${mdPath} — run: node scripts/sync-stories.mjs --only=60`,
    };
  }
  const mdSha = plaintextSourceSha256FromFile(mdPath);
  const encSha = readEncSourceSha256(encPath);
  if (!encSha) {
    return {
      ok: false,
      message:
        "mother-knows-best.enc.json has no sourceSha256 — re-run sync or encrypt",
    };
  }
  if (mdSha !== encSha) {
    return {
      ok: false,
      message:
        "MKB ciphertext is stale vs assets/stories/60.md — run: node scripts/sync-stories.mjs --only=60",
    };
  }
  return { ok: true };
}