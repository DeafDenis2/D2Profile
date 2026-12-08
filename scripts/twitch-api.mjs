/* GitHub может сохранить секрет с пробелом или переносом строки на конце,
   а Twitch такие значения не принимает. Убираем все пробельные символы. */
function cleanCredential(value) {
    return String(value || "").replace(/[\s\u200B-\u200D\uFEFF]/g, "");
}

const CLIENT_ID = cleanCredential(process.env.TWITCH_CLIENT_ID);
const CLIENT_SECRET = cleanCredential(process.env.TWITCH_CLIENT_SECRET);

export const USER_ID = process.env.TWITCH_USER_ID || "679035823";
export const TIMEZONE = process.env.TIMEZONE || "Europe/Moscow";
export const HISTORY_DAYS = Math.max(1, Number(process.env.HISTORY_DAYS) || 365);

export function requireCredentials() {
    const missing = [];
    if (!CLIENT_ID) missing.push("TWITCH_CLIENT_ID");
    if (!CLIENT_SECRET) missing.push("TWITCH_CLIENT_SECRET");
    if (missing.length) {
        throw new Error("Missing environment variables: " + missing.join(", "));
    }
}

export async function getAppToken() {
    requireCredentials();

    /* Длины безопасно писать в лог: по ним видно, пришли ли ключи целиком.
       Флаг same=true означает, что в секрет по ошибке вставили Client ID. */
    console.log(
        "[auth] client_id=" + CLIENT_ID.length + " chars, " +
        "secret=" + CLIENT_SECRET.length + " chars, " +
        "same=" + (CLIENT_ID === CLIENT_SECRET)
    );

    const body = new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: "client_credentials"
    });

    const response = await fetch("https://id.twitch.tv/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    });

    if (!response.ok) {
        throw new Error("Token request failed: HTTP " + response.status + " " + (await response.text()));
    }

    const json = await response.json();
    if (!json.access_token) {
        throw new Error("Token response has no access_token");
    }
    return json.access_token;
}

export async function twitchGet(path, params, token) {
    const url = new URL("https://api.twitch.tv/helix" + path);

    Object.entries(params || {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            url.searchParams.set(key, String(value));
        }
    });

    const response = await fetch(url, {
        headers: {
            "Client-ID": CLIENT_ID,
            Authorization: "Bearer " + token
        }
    });

    if (!response.ok) {
        throw new Error("Twitch API " + path + ": HTTP " + response.status + " " + (await response.text()));
    }

    return response.json();
}

export function dateKeyInTZ(date, timeZone = TIMEZONE) {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(date);

    const value = (type) => parts.find((part) => part.type === type).value;
    return value("year") + "-" + value("month") + "-" + value("day");
}

export function parseDurationMinutes(duration) {
    const value = String(duration || "");
    let totalSeconds = 0;

    for (const match of value.matchAll(/(\d+)([hms])/g)) {
        const amount = Number(match[1]);
        if (match[2] === "h") totalSeconds += amount * 3600;
        if (match[2] === "m") totalSeconds += amount * 60;
        if (match[2] === "s") totalSeconds += amount;
    }

    return Math.round(totalSeconds / 60);
}
