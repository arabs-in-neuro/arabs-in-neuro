import { createServer } from "node:http";

const origins = new Set(["https://www.arabsinneuro.org", "http://ain.arabsinneuro.org"]);
const { AIN_TURNSTILE_SECRET, AIN_CONTACT_SHEET_ID, AIN_CONTACT_WRITER } = process.env;
const fields = [
  { name: "name", maxLength: 120, required: true },
  { name: "email", maxLength: 254, required: true },
  { name: "subject", maxLength: 200, required: false },
  { name: "message", maxLength: 5000, required: true },
];

async function googleRequest(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(8000) });
  if (!response.ok) {
    const service = new URL(url).hostname;
    console.error(`Contact request to ${service} failed with HTTP ${response.status}.`);
    throw new Error("Contact storage request failed.");
  }
  return response.json();
}

async function appendMessage(values) {
  const runtime = await googleRequest(
    "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
    { headers: { "Metadata-Flavor": "Google" } },
  );
  const writer = await googleRequest(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(AIN_CONTACT_WRITER)}:generateAccessToken`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${runtime.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ scope: ["https://www.googleapis.com/auth/spreadsheets"], lifetime: "600s" }),
    },
  );
  await googleRequest(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(AIN_CONTACT_SHEET_ID)}/values/Messages!A:E:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${writer.accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ values: [[new Date().toISOString(), ...values]] }),
    },
  );
}

async function readSubmission(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 32768) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    return null;
  }
}

createServer(async (request, response) => {
  const send = (status) => response.writeHead(status).end();
  const origin = request.headers.origin;
  if (request.url !== "/contact") return send(404);
  if (!origins.has(origin)) return send(403);
  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Vary", "Origin");
  if (request.method === "OPTIONS") {
    response.setHeader("Access-Control-Allow-Methods", "POST");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return send(204);
  }
  if (request.method !== "POST") return send(405);
  if (request.headers["content-type"]?.split(";")[0] !== "application/json") return send(415);

  try {
    const submission = await readSubmission(request);
    const token = submission?.token;
    const values = fields.map(({ name }) =>
      typeof submission?.[name] === "string" ? submission[name].trim() : "",
    );
    if (typeof token !== "string" || !token || token.length > 2048 ||
        fields.some(({ required, maxLength }, index) =>
          (required && !values[index]) || values[index].length > maxLength) ||
        !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(values[1])) return send(400);
    if (!AIN_TURNSTILE_SECRET || !AIN_CONTACT_SHEET_ID || !AIN_CONTACT_WRITER) return send(503);

    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: AIN_TURNSTILE_SECRET, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!verification.ok) return send(502);
    const result = await verification.json();
    if (!result.success) {
      console.warn("Turnstile rejected the contact token.");
      return send(403);
    }
    if (result.action !== "contact" || result.hostname !== new URL(origin).hostname) {
      console.warn("Contact token action or hostname did not match.");
      return send(403);
    }

    await appendMessage(values);
    return send(204);
  } catch {
    console.error("Contact submission could not be processed.");
    return send(502);
  }
}).listen(Number(process.env.PORT || 8080));
