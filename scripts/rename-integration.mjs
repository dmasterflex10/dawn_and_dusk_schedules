#!/usr/bin/env node
/**
 * Rename helper for the Home Assistant Custom Schedules integration.
 *
 * Updates the centralized placeholder domain (`custom_schedules`), display name,
 * sidebar title, panel tag, static URL path, translations, frontend config, and tests.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const OLD_DOMAIN = "custom_schedules";
const OLD_NAME = "Custom Schedules";
const OLD_SIDEBAR_TITLE = "Schedules";
const OLD_URL_PATH = "custom-schedules";
const OLD_PANEL_TAG = "custom-schedules-panel";

function printHelp() {
  console.log(`Usage:
  node scripts/rename-integration.mjs --domain <new_domain> --name "<Display Name>" [options]

Options:
  --domain <domain>          New HA domain (lowercase letters, digits, underscores; must start with a-z)
  --name "<Display Name>"    New human-readable integration name (e.g. "Smart Schedules")
  --sidebar-title "<Title>"  Optional sidebar title (defaults to "Schedules")
  --dry-run                  Preview planned changes without modifying files
  --help                     Show this help text
`);
}

function parseArgs(argv) {
  const args = {
    domain: "",
    name: "",
    sidebarTitle: "",
    dryRun: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--help" || token === "-h") {
      args.help = true;
    } else if (token === "--dry-run") {
      args.dryRun = true;
    } else if (token === "--domain" && i + 1 < argv.length) {
      args.domain = argv[++i].trim();
    } else if (token === "--name" && i + 1 < argv.length) {
      args.name = argv[++i].trim();
    } else if (token === "--sidebar-title" && i + 1 < argv.length) {
      args.sidebarTitle = argv[++i].trim();
    } else {
      throw new Error(`Unknown or incomplete argument: ${token}`);
    }
  }
  return args;
}

function validateDomain(domain) {
  if (!/^[a-z][a-z0-9_]*$/.test(domain)) {
    throw new Error(
      `Invalid domain "${domain}". Must match ^[a-z][a-z0-9_]*$ (lowercase letters, digits, underscores, starting with a letter).`
    );
  }
}

function detectCurrentDomain() {
  const customComponentsDir = path.join(ROOT_DIR, "custom_components");
  if (!fs.existsSync(customComponentsDir)) {
    throw new Error(`Missing directory: ${customComponentsDir}`);
  }
  const dirs = fs
    .readdirSync(customComponentsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(customComponentsDir, d.name, "manifest.json")));
  if (dirs.length === 0) {
    throw new Error("Could not locate an integration folder containing manifest.json under custom_components/");
  }
  const manifestPath = path.join(customComponentsDir, dirs[0].name, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  return {
    domain: manifest.domain || dirs[0].name,
    name: manifest.name || OLD_NAME,
    folderName: dirs[0].name,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  if (!args.domain || !args.name) {
    printHelp();
    console.error("Error: Both --domain and --name are required.");
    process.exit(1);
  }

  validateDomain(args.domain);

  const current = detectCurrentDomain();
  const newDomain = args.domain;
  const newName = args.name;
  const newSidebarTitle = args.sidebarTitle || OLD_SIDEBAR_TITLE;
  const newSlug = newDomain.replace(/_/g, "-");
  const oldSlug = current.domain.replace(/_/g, "-");

  const newTag = `${newSlug}-panel`;
  const oldTag = `${oldSlug}-panel`;

  console.log(`${args.dryRun ? "[DRY RUN] " : ""}Renaming integration:`);
  console.log(`  Domain:        ${current.domain} -> ${newDomain}`);
  console.log(`  Display Name:  ${current.name} -> ${newName}`);
  console.log(`  Sidebar Title: ${newSidebarTitle}`);
  console.log(`  Panel URL:     ${oldSlug} -> ${newSlug}`);
  console.log(`  Element Tag:   <${oldTag}> -> <${newTag}>`);
  console.log("");

  const compDir = path.join(ROOT_DIR, "custom_components", current.folderName);
  const targetCompDir = path.join(ROOT_DIR, "custom_components", newDomain);

  const textFiles = [
    path.join(ROOT_DIR, "hacs.json"),
    path.join(ROOT_DIR, ".gitignore"),
    path.join(ROOT_DIR, "README.md"),
    path.join(compDir, "manifest.json"),
    path.join(compDir, "const.py"),
    path.join(compDir, "strings.json"),
    path.join(compDir, "translations", "en.json"),
    path.join(ROOT_DIR, "frontend", "src", "config.ts"),
    path.join(ROOT_DIR, "frontend", "vite.config.ts"),
    path.join(ROOT_DIR, "frontend", "dev", "index.html"),
  ];

  // Include all test files and python files inside custom_components
  const extraDirs = [path.join(ROOT_DIR, "tests"), compDir];
  for (const dir of extraDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isFile() && /\.(py|ts|json|md)$/.test(entry.name)) {
        const full = path.join(dir, entry.name);
        if (!textFiles.includes(full)) textFiles.push(full);
      }
    }
  }

  const replacements = [
    [current.domain, newDomain],
    [oldTag, newTag],
    [oldSlug, newSlug],
    [current.name, newName],
    [`DEFAULT_PANEL_TITLE = "${OLD_SIDEBAR_TITLE}"`, `DEFAULT_PANEL_TITLE = "${newSidebarTitle}"`],
    [`SIDEBAR_TITLE = "${OLD_SIDEBAR_TITLE}"`, `SIDEBAR_TITLE = "${newSidebarTitle}"`],
  ];

  const changedFiles = [];
  for (const filePath of textFiles) {
    if (!fs.existsSync(filePath)) continue;
    const original = fs.readFileSync(filePath, "utf8");
    let updated = original;
    for (const [search, replace] of replacements) {
      if (search && search !== replace) {
        updated = updated.split(search).join(replace);
      }
    }
    if (updated !== original) {
      changedFiles.push({ filePath, updated });
      console.log(`  [MODIFY] ${path.relative(ROOT_DIR, filePath)}`);
    }
  }

  if (current.folderName !== newDomain) {
    console.log(
      `  [RENAME DIR] ${path.relative(ROOT_DIR, compDir)} -> ${path.relative(ROOT_DIR, targetCompDir)}`
    );
  }

  if (args.dryRun) {
    console.log(`\nDry run complete. ${changedFiles.length} file(s) would be modified.`);
    return;
  }

  for (const { filePath, updated } of changedFiles) {
    fs.writeFileSync(filePath, updated, "utf8");
  }

  if (current.folderName !== newDomain) {
    fs.renameSync(compDir, targetCompDir);
  }

  console.log(`\nDone! Remember to run "npm --prefix frontend run build" to update panel.js.`);
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
