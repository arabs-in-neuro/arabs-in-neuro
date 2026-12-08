import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { buildMemberMap } from "./member-directory-map.mjs";

const run = promisify(execFile);
const fields = {
  name: "Full Name",
  pronouns: "Pronouns (optional)",
  position: "Position / Career Level",
  affiliation: "Institution / Organizational Affiliation",
  researchFields: "Field(s) of Neuroscience",
  keywords: [
    'Research Interests / Topic Keywords (up to 5, separated by commas ",")',
    "Research Interests / Topic Keywords (up to 5)",
  ],
  location: "Current Location of Residence",
  options: "Options",
  bio: "Profile Bio: Please write a short bio (up to 100 words) for your AiN Member Profile.",
  website: "Website (optional)",
  availableTo: "Can others contact you for the following?",
  email: "Email Address",
  emailConsent: "Would you like your email to appear publicly on your profile?",
  headshot: "Profile Headshot / Picture",
};
const supportedImages = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heic",
  "image/avif": "avif",
};
const maxImageBytes = 12 * 1024 * 1024;
const clean = (value) => String(value ?? "").trim();
const normalize = (value) => clean(value).replace(/\s+/g, " ").toLowerCase();

function publicWebsite(value) {
  if (!value) return "";
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password && url.hostname.includes(".")) {
      return url.href;
    }
  } catch {
    return "";
  }
  return "";
}

function publicEmail(value, consent) {
  if (normalize(consent) !== "yes" || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value)) return "";
  return value;
}

const contactReasons = ["speaking engagements", "recruitment opportunities", "career advice"];

function contactOptions(value) {
  const selected = new Set(researchTerms(value).map((option) =>
    normalize(option.replace(/^yes\b[\s,:;!–—-]*(?:to\s+)?/i, "").replace(/^for\s+/i, ""))));
  return contactReasons.filter((reason) => selected.has(reason));
}

function researchTerms(value) {
  return [...new Set(value.split(/[,،;؛\n]+/).map(clean).filter(Boolean))];
}

export function projectMembers([header = [], ...rows]) {
  const headers = header.map(normalize);
  const columns = Object.fromEntries(Object.entries(fields).map(([key, title]) => {
    const titles = [title].flat();
    const expected = titles.map(normalize);
    const matches = headers.flatMap((header, index) => expected.includes(header) ? [index] : []);
    if (matches.length !== 1) {
      throw new Error(`Missing or duplicate directory column: ${titles[0]}`);
    }
    return [key, matches[0]];
  }));

  const optedOutEmails = new Set();
  const optedOutNamesWithoutEmail = new Set();
  for (const row of rows) {
    // Both choices in Options withdraw permission to publish the response.
    if (!clean(row[columns.options])) continue;
    const email = normalize(row[columns.email]);
    if (email) optedOutEmails.add(email);
    else optedOutNamesWithoutEmail.add(normalize(row[columns.name]));
  }

  return rows.flatMap((row, index) => {
    const value = (key) => clean(row[columns[key]]);
    const name = value("name");
    if (!name || value("options") || optedOutEmails.has(normalize(value("email"))) ||
        optedOutNamesWithoutEmail.has(normalize(name))) return [];

    const member = {
      id: String(index + 2),
      name,
      pronouns: value("pronouns"),
      position: value("position"),
      affiliation: value("affiliation"),
      researchFields: researchTerms(value("researchFields")),
      keywords: researchTerms(value("keywords")),
      bio: value("bio"),
      website: publicWebsite(value("website")),
      availableTo: contactOptions(value("availableTo")),
    };
    const email = publicEmail(value("email"), value("emailConsent"));
    if (email) member.email = email;

    return [{ member, headshot: value("headshot"), location: value("location") }];
  });
}

async function request(url, operation, options = {}) {
  const response = await fetch(url, {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  }).catch(() => { throw new Error(`${operation} could not reach Google`); });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const details = body?.error?.details;
    const reasons = Array.isArray(details) ? details.map((detail) => detail?.reason) : [];
    const explanation = reasons.includes("SERVICE_DISABLED") ? " — enable the API in Google Cloud" : "";
    const error = new Error(`${operation} failed (HTTP ${response.status})${explanation}`);
    error.status = response.status;
    throw error;
  }
  return response;
}

async function accessToken() {
  if (process.env.AIN_DIRECTORY_ACCESS_TOKEN) return process.env.AIN_DIRECTORY_ACCESS_TOKEN;
  const reader = process.env.AIN_DIRECTORY_READER_ACCOUNT;
  if (!reader) throw new Error("Set AIN_DIRECTORY_READER_ACCOUNT for the private Google Cloud runner.");

  const runtimeToken = await request(
    "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
    "Obtain the job identity token",
    { headers: { "Metadata-Flavor": "Google" } },
  ).then((response) => response.json());
  const readerToken = await request(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(reader)}:generateAccessToken`,
    "Obtain a short-lived directory reader token",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${runtimeToken.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        scope: [
          "https://www.googleapis.com/auth/spreadsheets.readonly",
          "https://www.googleapis.com/auth/drive.readonly",
        ],
        lifetime: "900s",
      }),
    },
  ).then((response) => response.json());
  return readerToken.accessToken;
}

function driveId(link) {
  try {
    const url = new URL(link.split(/\s*,\s*/)[0]);
    if (url.protocol !== "https:" || url.hostname !== "drive.google.com") return "";
    const id = url.pathname.match(/^\/file\/d\/([^/]+)/)?.[1] || url.searchParams.get("id");
    return /^[\w-]+$/.test(id ?? "") ? id : "";
  } catch {
    return "";
  }
}

async function copyHeadshot(link, folder, headers, stage, imageCommand) {
  const id = driveId(link);
  if (!id) return "";
  const url = `https://www.googleapis.com/drive/v3/files/${id}`;
  try {
    const meta = await request(
      `${url}?fields=parents,mimeType,size,trashed&supportsAllDrives=true`,
      "Read headshot metadata",
      { headers },
    ).then((response) => response.json());
    const format = supportedImages[meta.mimeType];
    const size = Number(meta.size);
    if (meta.trashed || !meta.parents?.includes(folder) || !format || !size || size > maxImageBytes) return "";

    const image = await request(`${url}?alt=media&supportsAllDrives=true`, "Read headshot", { headers })
      .then((response) => response.arrayBuffer());
    if (image.byteLength !== size) return "";

    // Explicit raster format, bounded conversion, and no original metadata in the public copy.
    const source = join(stage, "source");
    const resized = join(stage, "photo.webp");
    await writeFile(source, Buffer.from(image), { mode: 0o600 });
    try {
      await run(imageCommand, [
        "-limit", "memory", "96MiB", "-limit", "map", "192MiB",
        "-limit", "disk", "256MiB", "-limit", "time", "12",
        `${format}:${source}[0]`, "-auto-orient", "-strip", "-resize", "480x480>",
        "-quality", "82", resized,
      ], { timeout: 15_000 });
      const key = createHash("sha256").update(Buffer.from(image)).digest("hex").slice(0, 32);
      await rename(resized, join(stage, "photos", `${key}.webp`));
      return `/member-directory/photos/${key}.webp`;
    } catch {
      return "";
    } finally {
      await rm(source, { force: true });
      await rm(resized, { force: true });
    }
  } catch (error) {
    if (error.status === 403 || error.status === 404) return "";
    throw error;
  }
}

async function sync() {
  const { AIN_DIRECTORY_SHEET_ID: sheet, AIN_DIRECTORY_HEADSHOT_FOLDER_ID: folder } = process.env;
  if (!/^[\w-]+$/.test(sheet ?? "") || !/^[\w-]+$/.test(folder ?? "")) {
    throw new Error("Set AIN_DIRECTORY_SHEET_ID and AIN_DIRECTORY_HEADSHOT_FOLDER_ID on the private runner.");
  }
  const imageCommand = await run("magick", ["-version"]).then(() => "magick").catch(async () => {
    const { stdout } = await run("convert", ["-version"]).catch(() => ({ stdout: "" }));
    if (!stdout.includes("ImageMagick")) throw new Error("ImageMagick (magick or convert) is required");
    return "convert";
  });
  const token = await accessToken();
  const headers = { Authorization: `Bearer ${token}` };
  const tab = (process.env.AIN_DIRECTORY_TAB || "Form Responses 1").replaceAll("'", "''");
  const sheetsUrl = `https://sheets.googleapis.com/v4/spreadsheets/${sheet}/values/${encodeURIComponent(`'${tab}'`)}`;
  const { values } = await request(sheetsUrl, "Read the member sheet", { headers }).then((response) => response.json());
  const folderMetadata = await request(
    `https://www.googleapis.com/drive/v3/files/${folder}?fields=mimeType,trashed&supportsAllDrives=true`,
    "Verify the headshot folder",
    { headers },
  ).then((response) => response.json());
  if (folderMetadata.trashed || folderMetadata.mimeType !== "application/vnd.google-apps.folder") {
    throw new Error("Configured headshot source is not an active Google Drive folder");
  }
  const entries = projectMembers(values ?? []);
  const root = fileURLToPath(new URL("../", import.meta.url));
  const output = resolve(root, "public/member-directory");
  const stage = await mkdtemp(join(root, ".ain-directory-"));
  const backup = join(stage, "previous");
  const snapshot = join(stage, "snapshot");
  const lock = join(dirname(output), ".member-directory-lock");
  let restoreFailed = false;
  try {
    await mkdir(join(snapshot, "photos"), { recursive: true });
    let fallbacks = 0;
    for (const { member, headshot } of entries) {
      if (!headshot) continue;
      const photo = await copyHeadshot(headshot, folder, headers, snapshot, imageCommand);
      if (photo) member.photo = photo;
      else fallbacks++;
    }
    await writeFile(join(snapshot, "members.json"), JSON.stringify(entries.map(({ member }) => member)), { flag: "wx" });
    const map = buildMemberMap(entries.map(({ location }) => location));
    await writeFile(join(snapshot, "map.json"), JSON.stringify(map), { flag: "wx" });

    await mkdir(lock);
    try {
      const hadPrevious = await rename(output, backup).then(() => true).catch((error) => {
        if (error.code === "ENOENT") return false;
        throw error;
      });
      try {
        await rename(snapshot, output);
      } catch (error) {
        if (hadPrevious) {
          await rename(backup, output).catch(() => {
            restoreFailed = true;
            throw new Error("Snapshot replacement failed. The previous snapshot remains in the staging directory.");
          });
        }
        throw error;
      }
    } finally {
      await rm(lock, { recursive: true, force: true });
    }
    console.log(`Generated ${entries.length} public profiles and ${map.pins.length} map pins. ${fallbacks} supplied headshots used the logo fallback.`);
  } finally {
    if (!restoreFailed) await rm(stage, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  sync().catch((error) => {
    // Avoid logging source rows, credentials, or detailed subprocess output.
    const message = error instanceof SyntaxError
      ? "Google returned an invalid response."
      : error.code ? `Directory sync failed (${error.code}).` : error.message;
    console.error(process.env.GITHUB_ACTIONS === "true" ? `::error::${message}` : message);
    process.exitCode = 1;
  });
}
