import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    getAppToken,
    twitchGet,
    dateKeyInTZ,
    USER_ID,
    TIMEZONE,
    HISTORY_DAYS
} from "./twitch-api.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const samplesPath = path.join(root, "data", "viewer-samples.json");
const bucketMinutes = Math.max(1, Number(process.env.SAMPLE_BUCKET_MINUTES) || 5);

async function readSamples() {
    try {
        const raw = await fs.readFile(samplesPath, "utf8");
        const json = JSON.parse(raw);
        return Array.isArray(json.samples) ? json : { samples: [] };
    } catch {
        return { samples: [] };
    }
}

async function writeSamples(payload) {
    await fs.mkdir(path.dirname(samplesPath), { recursive: true });
    await fs.writeFile(samplesPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
}

const token = await getAppToken();
const streams = await twitchGet("/streams", { user_id: USER_ID }, token);
const live = streams.data && streams.data[0];

const now = new Date();
const bucketMs = bucketMinutes * 60_000;
const bucketTime = Math.floor(now.getTime() / bucketMs) * bucketMs;

const payload = await readSamples();
let changed = false;

if (live) {
    const sample = {
        ts: new Date(bucketTime).toISOString(),
        date: dateKeyInTZ(new Date(bucketTime), TIMEZONE),
        viewers: Number(live.viewer_count) || 0
    };

    if (!payload.samples.some((item) => item.ts === sample.ts)) {
        payload.samples.push(sample);
        changed = true;
    }
}

const cutoff = Date.now() - HISTORY_DAYS * 86_400_000;
const before = payload.samples.length;
payload.samples = payload.samples.filter((item) => Date.parse(item.ts) >= cutoff);
if (payload.samples.length !== before) changed = true;

payload.samples.sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));

if (changed) {
    payload.generatedAt = new Date().toISOString();
    await writeSamples(payload);
}

console.log(
    "[sample] live=" + Boolean(live) +
    " viewers=" + (live ? live.viewer_count : "-") +
    " samples=" + payload.samples.length +
    " changed=" + changed
);
