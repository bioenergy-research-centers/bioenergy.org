// Skills served under the MCP Skills extension (io.modelcontextprotocol/skills).
// https://modelcontextprotocol.io/extensions/skills/overview
//
// Each folder under mcp/skills/ holding a SKILL.md is one skill. Every file in
// it is served as a resource at skill://<skill-name>/<path>, and skills/list
// and skills/get describe each skill by its frontmatter and a manifest of
// {uri, digest, size} covering every file.
//
// Files are read and hashed once at startup, and the same bytes are served, so
// the manifest always matches what resources/read returns. This module has no
// SDK imports so `node --test` runs without an install.
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const SKILLS_EXTENSION_ID = "io.modelcontextprotocol/skills";
export const SKILL_URI_SCHEME = "skill://";

const SKILLS_DIR = fileURLToPath(new URL("../skills/", import.meta.url));

// Same extension-to-type table as the TypeScript SDK's skills extension, for the types we ship.
const MIME_TYPES = {
  md: "text/markdown",
  txt: "text/plain",
  json: "application/json",
  py: "text/x-python",
  sh: "application/x-sh"
};

export function mimeTypeFor(fileName) {
  const extension = path.extname(fileName).slice(1).toLowerCase();
  return MIME_TYPES[extension] ?? "application/octet-stream";
}

// SKILL.md frontmatter as a JSON object. Our skills use only single-line
// `key: value` pairs; anything else is rejected so a richer frontmatter is
// noticed and parsed properly, not served mangled.
export function parseFrontmatter(text, label = "SKILL.md") {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!match) throw new Error(`${label} must begin with --- frontmatter ---`);
  const frontmatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const pair = /^([A-Za-z][\w-]*):\s+(\S.*)$/.exec(line);
    if (!pair) throw new Error(`${label}: unsupported frontmatter line ${JSON.stringify(line)}`);
    frontmatter[pair[1]] = pair[2].trim();
  }
  for (const key of ["name", "description"]) {
    if (!frontmatter[key]) throw new Error(`${label}: frontmatter needs ${key}`);
  }
  return frontmatter;
}

function listFiles(dir, prefix = "") {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    // Skip hidden files and Python bytecode caches left by running the scripts locally.
    if (entry.name.startsWith(".") || entry.name === "__pycache__") continue;
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...listFiles(path.join(dir, entry.name), relative));
    else if (entry.isFile()) files.push(relative);
    else throw new Error(`${relative}: only regular files can be served`);
  }
  return files;
}

function sha256(bytes) {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

function loadSkill(skillDir, name) {
  const files = listFiles(skillDir).map((relative) => {
    const bytes = readFileSync(path.join(skillDir, relative));
    return {
      uri: `${SKILL_URI_SCHEME}${name}/${relative}`,
      path: relative,
      text: bytes.toString("utf8"),
      digest: sha256(bytes),
      size: bytes.byteLength,
      mimeType: mimeTypeFor(relative)
    };
  });
  const manifest = files.find((file) => file.path === "SKILL.md");
  const frontmatter = parseFrontmatter(manifest.text, `${name}/SKILL.md`);
  if (frontmatter.name !== name) {
    throw new Error(`${name}/SKILL.md: frontmatter name "${frontmatter.name}" must equal the folder name`);
  }
  return {
    entry: {
      uri: manifest.uri,
      frontmatter,
      resources: files.map(({ uri, digest, size }) => ({ uri, digest, size }))
    },
    files
  };
}

// Load every skill folder once. Returns the skill entries for skills/list and
// skills/get, plus a URI-to-file map for resources/read.
export function loadSkills(dir = SKILLS_DIR) {
  const skills = [];
  const filesByUri = new Map();
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const skill = loadSkill(path.join(dir, entry.name), entry.name);
    skills.push(skill.entry);
    for (const file of skill.files) filesByUri.set(file.uri, file);
  }
  return { skills, filesByUri };
}
