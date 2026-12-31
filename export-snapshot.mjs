#!/usr/bin/env node
/**
 * Orient ONE — Open China Travel Dataset Snapshot Exporter
 *
 * Self-contained zero-dependency Node 20+ script that fetches live:
 *   1. https://orient-one.com/datasets/china-travel-facts.json
 *   2. https://orient-one.com/llms-full.txt
 * and writes clean JSON, JSONL, Markdown, and SHA-256 MANIFEST files ready for
 * `git push` to GitHub and Hugging Face Datasets Hub.
 *
 * Usage:
 *   node export-snapshot.mjs
 *   node export-snapshot.mjs --out ./snapshot
 *   node export-snapshot.mjs --dataset-url https://orient-one.com/datasets/china-travel-facts.json \
 *                            --llms-full-url https://orient-one.com/llms-full.txt \
 *                            --out ./snapshot
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_DATASET_URL =
  "https://orient-one.com/datasets/china-travel-facts.json";
export const DEFAULT_LLMS_FULL_URL = "https://orient-one.com/llms-full.txt";
export const DEFAULT_TIMEOUT_MS = 20_000;

function sha256Hex(content) {
  return crypto.createHash("sha256").update(content, "utf8").digest("hex");
}

function toJsonl(records) {
  if (!Array.isArray(records) || records.length === 0) return "";
  return `${records.map((item) => JSON.stringify(item)).join("\n")}\n`;
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Validates fetched dataset payload and transforms it + llms-full.txt into
 * deterministic, ready-to-publish snapshot files (JSON, JSONL, Markdown, MANIFEST).
 */
export function buildSnapshotArtifacts(dataset, llmsFullText, options = {}) {
  if (!isRecord(dataset)) {
    throw new Error("Dataset payload must be a JSON object.");
  }
  if (dataset.license !== "https://creativecommons.org/licenses/by/4.0/") {
    throw new Error(
      `Unexpected dataset license: ${String(dataset.license ?? "(missing)")}`
    );
  }
  if (!Array.isArray(dataset.destinations) || dataset.destinations.length === 0) {
    throw new Error("Dataset payload contains no destinations.");
  }
  const guidesSection = dataset.travelPreparationGuidesAndQa;
  if (!isRecord(guidesSection)) {
    throw new Error("Dataset payload is missing travelPreparationGuidesAndQa.");
  }
  const entrySection = dataset.chinaEntryAndVisaGuidance;
  if (
    !isRecord(entrySection) ||
    !Array.isArray(entrySection.policyReferences) ||
    entrySection.policyReferences.length === 0
  ) {
    throw new Error("Dataset payload is missing entry policy references.");
  }
  if (typeof llmsFullText !== "string" || llmsFullText.trim().length < 50) {
    throw new Error("llms-full.txt response is empty or unexpectedly short.");
  }

  const coreGuides = Array.isArray(guidesSection.corePreparationGuides)
    ? guidesSection.corePreparationGuides.map((g) => ({
        guideTier: "core",
        ...g,
      }))
    : [];
  const regionalGuides = Array.isArray(guidesSection.regionalFieldGuides)
    ? guidesSection.regionalFieldGuides.map((g) => ({
        guideTier: "regional",
        ...g,
      }))
    : [];
  const allGuides = [...coreGuides, ...regionalGuides];
  const faqs = Array.isArray(guidesSection.frequentlyAskedQuestions)
    ? guidesSection.frequentlyAskedQuestions
    : [];
  const policyReferences = entrySection.policyReferences;

  const files = {
    "china-travel-facts.json": `${JSON.stringify(dataset, null, 2)}\n`,
    "data/destinations.jsonl": toJsonl(dataset.destinations),
    "data/travel-guides.jsonl": toJsonl(allGuides),
    "data/faq.jsonl": toJsonl(faqs),
    "data/entry-policy-references.jsonl": toJsonl(policyReferences),
    "llms-full.md": `${llmsFullText.trimEnd()}\n`,
  };

  const fileChecksums = {};
  for (const [relPath, content] of Object.entries(files)) {
    fileChecksums[relPath] = {
      bytes: Buffer.byteLength(content, "utf8"),
      sha256: sha256Hex(content),
    };
  }

  const manifest = {
    datasetIdentifier: dataset.identifier ?? "orient-one-china-travel-facts-v1",
    datasetVersion: dataset.version ?? "1.0.0",
    license: dataset.license,
    dateModified: dataset.dateModified ?? null,
    exportedAt: options.exportedAt ?? new Date().toISOString(),
    sources: {
      datasetUrl: options.datasetUrl ?? DEFAULT_DATASET_URL,
      llmsFullUrl: options.llmsFullUrl ?? DEFAULT_LLMS_FULL_URL,
    },
    counts: {
      destinations: dataset.destinations.length,
      travelGuides: allGuides.length,
      faq: faqs.length,
      entryPolicyReferences: policyReferences.length,
    },
    files: fileChecksums,
  };

  return {
    ...files,
    "MANIFEST.json": `${JSON.stringify(manifest, null, 2)}\n`,
  };
}

async function fetchTextStrict(url, acceptHeader, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const response = await fetch(url, {
    method: "GET",
    redirect: "follow",
    headers: {
      Accept: acceptHeader,
      "User-Agent": "orient-one-open-dataset-exporter/1.0",
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} fetching ${url}`);
  }
  return await response.text();
}

export async function exportSnapshot(options = {}) {
  const datasetUrl = options.datasetUrl ?? DEFAULT_DATASET_URL;
  const llmsFullUrl = options.llmsFullUrl ?? DEFAULT_LLMS_FULL_URL;
  const outDir = path.resolve(options.outDir ?? "./snapshot");
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const [datasetRaw, llmsFullRaw] = await Promise.all([
    fetchTextStrict(datasetUrl, "application/json", timeoutMs),
    fetchTextStrict(llmsFullUrl, "text/plain, text/markdown", timeoutMs),
  ]);

  let dataset;
  try {
    dataset = JSON.parse(datasetRaw);
  } catch (err) {
    throw new Error(
      `Invalid JSON from ${datasetUrl}: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  const artifacts = buildSnapshotArtifacts(dataset, llmsFullRaw, {
    datasetUrl,
    llmsFullUrl,
    exportedAt: options.exportedAt,
  });

  for (const [relPath, content] of Object.entries(artifacts)) {
    const dest = path.join(outDir, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, "utf8");
  }

  return {
    outDir,
    writtenFiles: Object.keys(artifacts).sort(),
    manifest: JSON.parse(artifacts["MANIFEST.json"]),
  };
}

function parseCliArgs(argv) {
  const opts = {
    outDir: "./snapshot",
    datasetUrl: DEFAULT_DATASET_URL,
    llmsFullUrl: DEFAULT_LLMS_FULL_URL,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--out" && argv[i + 1]) {
      opts.outDir = argv[i + 1];
      i += 1;
    } else if (arg === "--dataset-url" && argv[i + 1]) {
      opts.datasetUrl = argv[i + 1];
      i += 1;
    } else if (arg === "--llms-full-url" && argv[i + 1]) {
      opts.llmsFullUrl = argv[i + 1];
      i += 1;
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }
  return opts;
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.help) {
      console.log(
        "Usage: node export-snapshot.mjs [--out ./snapshot] [--dataset-url URL] [--llms-full-url URL]"
      );
      process.exit(0);
    }
    const result = await exportSnapshot(opts);
    console.log(
      `Exported ${result.writtenFiles.length} snapshot files to ${result.outDir}`
    );
    console.log(JSON.stringify(result.manifest.counts, null, 2));
  } catch (err) {
    console.error(
      `Snapshot export failed: ${err instanceof Error ? err.message : String(err)}`
    );
    process.exit(1);
  }
}
