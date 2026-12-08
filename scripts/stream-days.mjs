/* Дни календаря и восстановление эфиров по замерам зрителей.

   Twitch хранит VOD ограниченное время, а у некоторых каналов их нет вообще.
   Тогда длительность и число эфиров считается по data/viewer-samples.json:
   замер идёт раз в SAMPLE_BUCKET_MINUTES, пауза больше SESSION_GAP_MINUTES
   считается новым стримом. */

export const SAMPLE_BUCKET_MINUTES = Math.max(1, Number(process.env.SAMPLE_BUCKET_MINUTES) || 5);
export const SESSION_GAP_MINUTES = 30;

export function emptyDay(date) {
    return {
        date,
        streams: 0,
        minutes: 0,
        views: 0,
        viewerSamples: 0,
        viewersSum: 0,
        peakViewers: null,
        videos: []
    };
}

export function applySamples(days, samples, options = {}) {
    const bucketMinutes = Math.max(1, Number(options.bucketMinutes) || SAMPLE_BUCKET_MINUTES);
    const gapMinutes = Math.max(1, Number(options.gapMinutes) || SESSION_GAP_MINUTES);
    const timesByDay = new Map();

    for (const sample of samples) {
        if (!sample || !sample.date) continue;
        const ts = Date.parse(sample.ts);
        if (!Number.isFinite(ts)) continue;

        const viewers = Number(sample.viewers) || 0;
        const day = days[sample.date] || (days[sample.date] = emptyDay(sample.date));

        day.viewerSamples += 1;
        day.viewersSum += viewers;
        day.peakViewers = Math.max(day.peakViewers === null ? viewers : day.peakViewers, viewers);

        if (!timesByDay.has(sample.date)) timesByDay.set(sample.date, []);
        timesByDay.get(sample.date).push(ts);
    }

    const bucketMs = bucketMinutes * 60_000;
    const gapMs = Math.max(gapMinutes, bucketMinutes * 4) * 60_000;

    for (const [key, times] of timesByDay) {
        times.sort((a, b) => a - b);

        let sessions = 1;
        let coveredMs = bucketMs;

        for (let i = 1; i < times.length; i++) {
            const delta = times[i] - times[i - 1];
            if (delta > gapMs) {
                sessions += 1;
                coveredMs += bucketMs;
            } else {
                coveredMs += delta;
            }
        }

        coveredMs = Math.min(coveredMs, 86_400_000);

        const day = days[key];
        /* Если VOD уже дал точные минуты — не перезаписываем их оценкой. */
        if (!day.streams && !day.minutes) {
            day.streams = sessions;
            day.minutes = Math.max(1, Math.round(coveredMs / 60_000));
            day.estimated = true;
        }
    }
}
