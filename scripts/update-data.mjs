import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    getAppToken,
    twitchGet,
    dateKeyInTZ,
    parseDurationMinutes,
    USER_ID,
    TIMEZONE,
    HISTORY_DAYS
} from "./twitch-api.mjs";
import { applySamples, emptyDay } from "./stream-days.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const samplesPath = path.join(root, "data", "viewer-samples.json");
const outputPath = path.join(root, "data", "streams.json");
const statsPath = path.join(root, "data", "stats.json");

async function readSamples() {
    try {
        const json = JSON.parse(await fs.readFile(samplesPath, "utf8"));
        return Array.isArray(json.samples) ? json.samples : [];
    } catch {
        return [];
    }
}

const token = await getAppToken();

const users = await twitchGet("/users", { id: USER_ID }, token);
const user = users.data && users.data[0];

let followers = null;
try {
    const result = await twitchGet("/channels/followers", { broadcaster_id: USER_ID, first: 1 }, token);
    if (typeof result.total === "number") followers = result.total;
} catch (error) {
    console.warn("[followers] Helix: " + error.message);
}

if (followers === null && user && user.login) {
    try {
        const response = await fetch("https://api.ivr.fi/v2/twitch/user?login=" + encodeURIComponent(user.login));
        if (response.ok) {
            const result = await response.json();
            const value = Array.isArray(result) && result[0] ? result[0].followers : null;
            if (typeof value === "number") followers = value;
        }
    } catch (error) {
        console.warn("[followers] ivr.fi: " + error.message);
    }
}

const cutoff = new Date(Date.now() - HISTORY_DAYS * 86_400_000);
const vods = [];
const seenCursors = new Set();
let cursor = null;

for (let page = 0; page < 20; page++) {
    const params = {
        user_id: USER_ID,
        type: "archive",
        sort: "time",
        first: 100
    };
    if (cursor) params.after = cursor;

    const result = await twitchGet("/videos", params, token);
    let reachedCutoff = false;

    for (const video of result.data || []) {
        const created = new Date(video.created_at || video.published_at);
        if (Number.isFinite(created.getTime()) && created < cutoff) {
            reachedCutoff = true;
            continue;
        }

        vods.push(video);
    }

    const next = result.pagination && result.pagination.cursor;
    if (reachedCutoff || !next || seenCursors.has(next)) break;
    seenCursors.add(next);
    cursor = next;
}

const days = {};

for (const video of vods) {
    const created = new Date(video.created_at || video.published_at);
    const key = dateKeyInTZ(Number.isFinite(created.getTime()) ? created : new Date(), TIMEZONE);
    const day = days[key] || (days[key] = emptyDay(key));
    const minutes = parseDurationMinutes(video.duration);

    day.streams += 1;
    day.minutes += minutes;
    day.views += Number(video.view_count) || 0;
    day.videos.push({
        id: video.id,
        streamId: video.stream_id || null,
        title: video.title || "",
        url: video.url,
        views: Number(video.view_count) || 0,
        minutes,
        createdAt: video.created_at || video.published_at || null
    });
}

const samples = (await readSamples()).filter((sample) => Date.parse(sample.ts) >= cutoff);
applySamples(days, samples);

for (const day of Object.values(days)) {
    day.avgViewers = day.viewerSamples
        ? Math.round(day.viewersSum / day.viewerSamples)
        : null;
}

const cutoff30 = Date.now() - 30 * 86_400_000;
const recentSamples = samples.filter((sample) => Date.parse(sample.ts) >= cutoff30);

const avgViewers = samples.length
    ? Math.round(samples.reduce((sum, sample) => sum + (Number(sample.viewers) || 0), 0) / samples.length)
    : null;
const peak30 = recentSamples.length
    ? recentSamples.reduce((max, sample) => Math.max(max, Number(sample.viewers) || 0), 0)
    : null;

const allDays = Object.values(days);
const payload = {
    generatedAt: new Date().toISOString(),
    channel: {
        id: USER_ID,
        login: user ? user.login : "deafdenis2",
        displayName: user ? user.display_name : "DeafDenis2"
    },
    stats: {
        followers,
        avgViewers,
        peak30,
        daysWithStreams: allDays.filter((day) => day.streams > 0).length,
        streams: allDays.reduce((sum, day) => sum + day.streams, 0)
    },
    days
};

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, JSON.stringify(payload, null, 2) + "\n", "utf8");

/* РџСѓР±Р»РёС‡РЅС‹Р№ Helix РЅРµ РѕС‚РґР°С‘С‚ С„РѕР»Р»РѕРІРµСЂРѕРІ РїРѕ app token, РїРѕСЌС‚РѕРјСѓ С‡РёСЃР»Рѕ
   РїСЂРёС…РѕРґРёС‚ РёР· api.ivr.fi. РџРёС€РµРј РµРіРѕ РІ stats.json, С‡С‚РѕР±С‹ СЃР°Р№С‚ РїРѕРєР°Р·С‹РІР°Р»
   Р°РєС‚СѓР°Р»СЊРЅРѕРµ Р·РЅР°С‡РµРЅРёРµ; РїСЂРё РЅРµСѓРґР°С‡Рµ РѕСЃС‚Р°РІР»СЏРµРј РїСЂРµР¶РЅРёР№ С„Р°Р№Р» РєР°Рє fallback. */
if (typeof followers === "number") {
    await fs.mkdir(path.dirname(statsPath), { recursive: true });
    await fs.writeFile(statsPath, JSON.stringify({ followers }, null, 2) + "\n", "utf8");
}

console.log(
    "[update] vods=" + vods.length +
    " days=" + allDays.length +
    " samples=" + samples.length +
    " followers=" + (followers === null ? "-" : followers)
);
