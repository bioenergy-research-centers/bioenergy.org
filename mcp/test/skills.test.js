import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { loadSkills, mimeTypeFor, parseFrontmatter } from "../src/skills.js";

const SCHEMA_DIR = fileURLToPath(new URL("../../api/app/schemas/", import.meta.url));
const SKILL_DIR = fileURLToPath(new URL("../skills/download-brc-datasets/", import.meta.url));

function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
}

// The newest supported schema's RepositoryEnum: every name that can appear in
// a dataset's repository field.
function latestRepositoryEnum() {
  const latest = JSON.parse(readFileSync(path.join(SCHEMA_DIR, "schema_list.json"), "utf8"))
    .filter((entry) => entry.supported)
    .sort((a, b) => compareVersions(a.version, b.version))
    .at(-1);
  const schema = JSON.parse(readFileSync(path.join(SCHEMA_DIR, latest.filename), "utf8"));
  return { version: latest.version, names: schema.$defs.RepositoryEnum.enum };
}

// Rows of the repository table in SKILL.md: | Name | `references/x.md` | access |
function repositoryTable() {
  const text = readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  return [...text.matchAll(/^\| (.+?) \| `(references\/[\w-]+\.md)` \| .+ \|$/gm)]
    .map(([, name, guide]) => ({ name, guide }));
}

test("SKILL.md lists exactly the RepositoryEnum of the newest supported schema", () => {
  const { version, names } = latestRepositoryEnum();
  const listed = repositoryTable().map((row) => row.name);
  assert.deepEqual(names.filter((name) => !listed.includes(name)), [],
    `repositories in schema ${version} missing from the SKILL.md table`);
  assert.deepEqual(listed.filter((name) => !names.includes(name)), [],
    `SKILL.md table rows that are not in schema ${version}`);
  assert.equal(new Set(listed).size, listed.length, "duplicate rows in the SKILL.md table");
});

test("every guide in the table exists, and every guide is in the table", () => {
  const files = readdirSync(path.join(SKILL_DIR, "references")).map((f) => `references/${f}`);
  const used = new Set(repositoryTable().map((row) => row.guide));
  assert.deepEqual([...used].filter((guide) => !files.includes(guide)), [], "missing guide files");
  assert.deepEqual(files.filter((guide) => !used.has(guide)), [], "guides no repository points to");
});

test("every guide has a title and a Checked date", () => {
  for (const file of readdirSync(path.join(SKILL_DIR, "references"))) {
    const text = readFileSync(path.join(SKILL_DIR, "references", file), "utf8");
    assert.match(text, /^# \S/, `${file} must start with a level-1 heading`);
    assert.match(text, /^Checked: \d{4}-\d{2}-\d{2}$/m, `${file} needs a Checked: YYYY-MM-DD line`);
  }
});

test("loadSkills builds a manifest whose digests and sizes match the served bytes", () => {
  const { skills, filesByUri } = loadSkills();
  assert.deepEqual(skills.map((skill) => skill.uri), ["skill://download-brc-datasets/SKILL.md"]);
  const [skill] = skills;
  assert.equal(skill.frontmatter.name, "download-brc-datasets");
  assert.ok(skill.frontmatter.description.length > 50);
  assert.ok(skill.resources.length <= 512, "the spec caps a skill at 512 resources");

  let total = 0;
  for (const resource of skill.resources) {
    const file = filesByUri.get(resource.uri);
    assert.ok(file, `${resource.uri} is in the manifest but not served`);
    const bytes = readFileSync(path.join(SKILL_DIR, file.path));
    assert.equal(resource.size, bytes.byteLength);
    assert.equal(resource.digest, `sha256:${createHash("sha256").update(bytes).digest("hex")}`);
    assert.match(resource.digest, /^sha256:[0-9a-f]{64}$/);
    assert.equal(Buffer.byteLength(file.text, "utf8"), resource.size, `${file.path} must be valid UTF-8`);
    total += resource.size;
  }
  assert.ok(total <= 16 * 1024 * 1024, "the spec caps a skill at 16 MiB");
  assert.equal(filesByUri.size, skill.resources.length);
  assert.ok(filesByUri.has("skill://download-brc-datasets/scripts/list_files.py"));
});

test("mimeTypeFor follows the SDK's extension table", () => {
  assert.equal(mimeTypeFor("SKILL.md"), "text/markdown");
  assert.equal(mimeTypeFor("scripts/list_files.py"), "text/x-python");
  assert.equal(mimeTypeFor("LICENSE"), "application/octet-stream");
});

test("parseFrontmatter requires name and description and rejects what it cannot parse", () => {
  assert.deepEqual(parseFrontmatter("---\nname: a\ndescription: b c\n---\nbody"), { name: "a", description: "b c" });
  assert.throws(() => parseFrontmatter("no frontmatter"), /must begin/);
  assert.throws(() => parseFrontmatter("---\nname: a\n---\n"), /needs description/);
  assert.throws(() => parseFrontmatter("---\nname: a\ndescription: b\nallowed-tools:\n  - x\n---\n"), /unsupported/);
});
