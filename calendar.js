(function () {
    "use strict";

    var grid = document.getElementById("year-calendar");
    if (!grid) return;

    var tooltip = document.getElementById("cal-tooltip");
    var daysEl = document.getElementById("cal-days");
    var streamsEl = document.getElementById("cal-streams");
    var peakEl = document.getElementById("stat-peak");
    var avgEl = document.getElementById("stat-avg");
    var followersEl = document.getElementById("stat-followers");
    var summaryEl = document.getElementById("cal-summary");
    var demoNoteEl = document.getElementById("cal-demo-note");
    var monthsEl = document.getElementById("cal-months");
    var bodyEl = document.getElementById("cal-body");

    var YEAR = new Date().getFullYear();
    var fallbackFollowers = 265;

    /* Пока в data/streams.json нет реальных записей, показываем демо-данные.
       Когда пайплайн начнёт наполнять файл, поставьте false. */
    var USE_DEMO_DATA = true;

    var MONTHS_GENITIVE = [
        "января", "февраля", "марта", "апреля", "мая", "июня",
        "июля", "августа", "сентября", "октября", "ноября", "декабря"
    ];
    var WEEKDAYS_SHORT = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
    var MONTHS_SHORT = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн",
        "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];

    function pad2(value) {
        return (value < 10 ? "0" : "") + value;
    }

    function toNumber(value) {
        if (value === null || value === undefined || value === "") return null;
        var number = Number(value);
        return isFinite(number) ? number : null;
    }

    function firstNumber() {
        for (var i = 0; i < arguments.length; i++) {
            var number = toNumber(arguments[i]);
            if (number !== null) return number;
        }
        return null;
    }

    function dateKey(date) {
        return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
    }

    function keyFromValue(value) {
        if (value === null || value === undefined) return null;

        if (value instanceof Date) {
            return isNaN(value.getTime()) ? null : dateKey(value);
        }

        if (typeof value === "number") {
            var ms = value > 1e12 ? value : value * 1000;
            var fromNumber = new Date(ms);
            return isNaN(fromNumber.getTime()) ? null : dateKey(fromNumber);
        }

        var text = String(value).trim();
        if (!text) return null;

        var iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (iso) return iso[1] + "-" + iso[2] + "-" + iso[3];

        var parsed = new Date(text);
        return isNaN(parsed.getTime()) ? null : dateKey(parsed);
    }

    function parseDurationString(text) {
        var value = String(text).trim().toLowerCase();
        if (!value) return 0;

        if (/^\d+(\.\d+)?$/.test(value)) {
            return Number(value);
        }

        var clock = value.match(/^(\d{1,3}):(\d{2})(?::(\d{2}))?$/);
        if (clock) {
            var minutes = Number(clock[2]);
            var seconds = clock[3] === undefined ? 0 : Number(clock[3]);
            return Number(clock[1]) * 3600 + minutes * 60 + seconds;
        }

        var total = 0;
        var matched = false;
        var parts = /(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/g;
        var part;

        while ((part = parts.exec(value)) !== null) {
            var amount = Number(part[1]);
            var unit = part[2].charAt(0);
            if (unit === "h") total += amount * 3600;
            if (unit === "m") total += amount * 60;
            if (unit === "s") total += amount;
            matched = true;
        }

        return matched ? total : 0;
    }

    function durationSeconds(record) {
        var seconds = firstNumber(record.durationSec, record.duration_seconds, record.durationSeconds, record.lengthSeconds);
        if (seconds !== null) return Math.max(0, seconds);

        var minutes = firstNumber(record.minutes, record.durationMinutes, record.duration_minutes);
        if (minutes !== null) return Math.max(0, minutes) * 60;

        if (record.duration !== null && record.duration !== undefined) {
            if (typeof record.duration === "number") return Math.max(0, record.duration);
            return Math.max(0, parseDurationString(record.duration));
        }

        return 0;
    }

    function streamCount(record) {
        var count = firstNumber(record.streams, record.count, record.amount);
        if (count !== null && count > 0) return Math.round(count);

        if (Array.isArray(record.videos)) return record.videos.length;
        return 1;
    }

    function peakViewers(record) {
        return firstNumber(
            record.peakViewers,
            record.peak_viewers,
            record.peak,
            record.maxViewers,
            record.viewer_count,
            record.viewerCount
        );
    }

    function averageViewers(record) {
        var direct = firstNumber(
            record.avgViewers,
            record.averageViewers,
            record.avg_viewers,
            record.average_viewers,
            record.viewers,
            record.viewer_count,
            record.viewerCount
        );
        if (direct !== null) return direct;

        var sum = firstNumber(record.viewersSum, record.viewers_sum);
        var samples = firstNumber(record.viewerSamples, record.viewer_samples);
        if (sum !== null && samples !== null && samples > 0) {
            return sum / samples;
        }

        return null;
    }

    function normalizeDays(days) {
        var records = [];

        Object.keys(days || {}).forEach(function (key) {
            var day = days[key];
            if (!day || typeof day !== "object") return;

            var date = keyFromValue(day.date || key);
            if (!date) return;

            var seconds = durationSeconds(day);
            var count = streamCount(day);
            if (seconds <= 0 && count <= 0) return;

            records.push({
                date: date,
                seconds: seconds,
                count: Math.max(0, count),
                peak: peakViewers(day),
                avg: averageViewers(day)
            });
        });

        return records;
    }

    function normalizeStreams(items) {
        var records = [];

        (Array.isArray(items) ? items : []).forEach(function (item) {
            if (!item || typeof item !== "object") return;

            var date = keyFromValue(
                item.date || item.startedAt || item.started_at || item.startTime ||
                item.created_at || item.createdAt || item.publishedAt || item.timestamp
            );
            if (!date) return;

            var seconds = durationSeconds(item);
            records.push({
                date: date,
                seconds: seconds,
                count: Math.max(1, streamCount(item)),
                peak: peakViewers(item),
                avg: averageViewers(item)
            });
        });

        return records;
    }

    function extract(payload) {
        if (Array.isArray(payload)) {
            return { records: normalizeStreams(payload), stats: {} };
        }

        if (!payload || typeof payload !== "object") {
            return { records: [], stats: {} };
        }

        var stats = payload.stats && typeof payload.stats === "object" ? payload.stats : payload;

        if (Array.isArray(payload.streams)) {
            return { records: normalizeStreams(payload.streams), stats: payload.stats || {} };
        }

        if (payload.days && typeof payload.days === "object") {
            return { records: normalizeDays(payload.days), stats: payload.stats || {} };
        }

        return { records: [], stats: stats };
    }

    function seededRandom(seed) {
        var value = seed % 2147483647;
        if (value <= 0) value += 2147483646;

        return function () {
            value = (value * 16807) % 2147483647;
            return (value - 1) / 2147483646;
        };
    }

    function createDemoData() {
        var random = seededRandom(YEAR * 7919 + 424242);
        var records = [];

        /* Фиксированный стрим для проверки тултипа: 2 ч 22 мин, 1 стрим. */
        var showcase = new Date(YEAR, 8, 24);
        var showcaseKey = dateKey(showcase);
        records.push({
            date: showcaseKey,
            seconds: 8520,
            count: 1,
            peak: 62,
            avg: 45
        });

        var now = new Date();
        var end = now.getFullYear() === YEAR ? now : new Date(YEAR, 11, 31);
        var start = new Date(YEAR, 0, 1);
        var daySpan = Math.max(0, Math.floor((end - start) / 86400000));
        var durations = [1800, 2400, 3000, 3600, 4200, 5400, 6300, 7200, 8400, 9600, 10800, 12600, 14400];
        var created = 0;
        var guard = 0;

        while (created < 18 && guard < 300) {
            guard += 1;

            var offset = Math.floor(random() * (daySpan + 1));
            var date = new Date(YEAR, 0, 1 + offset);
            var key = dateKey(date);

            if (key === showcaseKey) continue;

            var seconds = durations[Math.floor(random() * durations.length)];
            var avg = 8 + Math.floor(random() * 55);
            var peak = avg + 12 + Math.floor(random() * 45);

            records.push({
                date: key,
                seconds: seconds,
                count: 1,
                peak: peak,
                avg: avg
            });

            created += 1;
        }

        return records;
    }

    function groupByDate(records) {
        var grouped = Object.create(null);

        records.forEach(function (record) {
            if (!record.date) return;

            var day = grouped[record.date];
            if (!day) {
                day = grouped[record.date] = { seconds: 0, count: 0, peak: null };
            }

            day.seconds += record.seconds || 0;
            day.count += record.count || 0;

            if (record.peak !== null && record.peak !== undefined) {
                day.peak = day.peak === null ? record.peak : Math.max(day.peak, record.peak);
            }
        });

        return grouped;
    }

    function levelFor(seconds) {
        if (!(seconds > 0)) return 0;

        var minutes = seconds / 60;
        if (minutes < 60) return 1;
        if (minutes < 120) return 2;
        if (minutes < 180) return 3;
        return 4;
    }

    function formatNumber(value) {
        if (value === null || value === undefined) return "—";
        return Number(value).toLocaleString("ru-RU");
    }

    function plural(value, one, few, many) {
        var count = Math.abs(value) % 100;
        var last = count % 10;

        if (count > 10 && count < 20) return many;
        if (last > 1 && last < 5) return few;
        if (last === 1) return one;
        return many;
    }

    function formatMinutes(minutes) {
        var total = Math.max(0, Math.round(minutes));
        var hours = Math.floor(total / 60);
        var rest = total % 60;

        if (hours && rest) return hours + " ч " + rest + " мин";
        if (hours) return hours + " ч";
        return rest + " мин";
    }

    function formatTooltipDate(date) {
        return WEEKDAYS_SHORT[date.getDay()] + ", " + date.getDate() + " " +
            MONTHS_GENITIVE[date.getMonth()] + " " + date.getFullYear();
    }

    function hideTooltip() {
        if (!tooltip || tooltip.hidden) return;

        tooltip.classList.remove("is-visible");
        var current = tooltip;
        window.setTimeout(function () {
            if (!current.classList.contains("is-visible")) {
                current.hidden = true;
            }
        }, 250);
    }

    function positionTooltip(event) {
        if (!tooltip || tooltip.hidden) return;

        var margin = 10;
        var offsetX = 14;
        var offsetY = 16;
        var width = tooltip.offsetWidth;
        var height = tooltip.offsetHeight;
        var viewportWidth = window.innerWidth;
        var viewportHeight = window.innerHeight;

        var left = event.clientX + offsetX;
        var top = event.clientY + offsetY;

        if (left + width > viewportWidth - margin) {
            left = event.clientX - width - offsetX;
        }

        if (top + height > viewportHeight - margin) {
            top = event.clientY - height - offsetY;
        }

        left = Math.max(margin, Math.min(left, viewportWidth - width - margin));
        top = Math.max(margin, Math.min(top, viewportHeight - height - margin));

        tooltip.style.left = left + "px";
        tooltip.style.top = top + "px";
    }

    function showTooltip(event, date, day) {
        if (!tooltip || !day) return;

        tooltip.textContent = "";

        var title = document.createElement("div");
        title.className = "cal-tooltip-date";
        title.textContent = formatTooltipDate(date);

        var duration = document.createElement("div");
        duration.className = "cal-tooltip-line";
        duration.textContent = "В эфире: " + formatMinutes(day.seconds / 60);

        var count = document.createElement("div");
        count.className = "cal-tooltip-line";
        count.textContent = "Стримов: " + day.count;

        tooltip.appendChild(title);
        tooltip.appendChild(duration);
        tooltip.appendChild(count);

        tooltip.hidden = false;
        positionTooltip(event);

        if (window.requestAnimationFrame) {
            window.requestAnimationFrame(function () {
                tooltip.classList.add("is-visible");
            });
        } else {
            tooltip.classList.add("is-visible");
        }
    }

    function isLeapYear(year) {
        return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    }

    function renderMonths(mondayOffset, weeks) {
        if (!monthsEl) return;

        monthsEl.textContent = "";

        var starts = [];
        var januaryFirst = new Date(YEAR, 0, 1);

        for (var month = 0; month < 12; month++) {
            var first = new Date(YEAR, month, 1);
            var dayOfYear = Math.floor((first - januaryFirst) / 86400000);
            starts.push(Math.floor((mondayOffset + dayOfYear) / 7) + 1);
        }

        for (var index = 0; index < 12; index++) {
            var start = starts[index];
            var end = index < 11 ? starts[index + 1] : weeks + 1;
            var span = end - start;
            if (span < 1) continue;

            var label = document.createElement("span");
            label.className = "cal-month";
            label.textContent = MONTHS_SHORT[index];
            label.style.gridColumn = start + " / span " + span;
            monthsEl.appendChild(label);
        }
    }

    function renderGrid(grouped, records) {
        var fragment = document.createDocumentFragment();

        var januaryFirst = new Date(YEAR, 0, 1);
        /* 0 — понедельник, 6 — воскресенье. */
        var mondayOffset = (januaryFirst.getDay() + 6) % 7;
        var daysInYear = isLeapYear(YEAR) ? 366 : 365;
        var weeks = Math.ceil((mondayOffset + daysInYear) / 7);
        var totalCells = weeks * 7;
        var todayKey = dateKey(new Date());

        var streamDays = 0;
        var streamCount = 0;
        var yearPeak = null;
        var avgSum = 0;
        var avgSamples = 0;

        records.forEach(function (record) {
            if (!record.date || record.date.slice(0, 4) !== String(YEAR)) return;
            if (record.avg === null || record.avg === undefined) return;
            avgSum += record.avg;
            avgSamples += 1;
        });

        for (var index = 0; index < totalCells; index++) {
            var dayNumber = index - mondayOffset + 1;
            var cell = document.createElement("span");
            cell.className = "day";

            /* Пустые клетки до 1 января и после 31 декабря. */
            if (dayNumber < 1 || dayNumber > daysInYear) {
                cell.classList.add("is-empty");
                cell.setAttribute("aria-hidden", "true");
                fragment.appendChild(cell);
                continue;
            }

            var current = new Date(YEAR, 0, dayNumber);
            var key = dateKey(current);
            var day = grouped[key];
            var level = day ? levelFor(day.seconds) : 0;

            cell.classList.add("lvl-" + level);
            cell.dataset.date = key;

            if (key === todayKey) {
                cell.classList.add("is-today");
                cell.setAttribute("aria-current", "date");
            }

            if (level > 0 && day) {
                cell.classList.add("has-stream");
                streamDays += 1;
                streamCount += day.count;

                if (day.peak !== null && day.peak !== undefined) {
                    yearPeak = yearPeak === null ? day.peak : Math.max(yearPeak, day.peak);
                }

                (function (target, date, dayData) {
                    target.addEventListener("mouseenter", function (event) {
                        showTooltip(event, date, dayData);
                    });
                    target.addEventListener("mousemove", positionTooltip);
                    target.addEventListener("mouseleave", hideTooltip);
                })(cell, current, day);
            } else {
                cell.setAttribute("aria-hidden", "true");
            }

            fragment.appendChild(cell);
        }

        grid.textContent = "";
        grid.appendChild(fragment);
        grid.style.setProperty("--cal-weeks", String(weeks));
        if (bodyEl) bodyEl.style.setProperty("--cal-weeks", String(weeks));
        renderMonths(mondayOffset, weeks);
        grid.setAttribute(
            "aria-label",
            "Календарь стримов за " + YEAR + " год: " +
            streamDays + " " + plural(streamDays, "день", "дня", "дней") + " со стримами, " +
            streamCount + " " + plural(streamCount, "стрим", "стрима", "стримов")
        );
        grid.dataset.streamDays = String(streamDays);
        grid.dataset.streamCount = String(streamCount);

        if (summaryEl) {
            summaryEl.textContent = streamDays + " " + plural(streamDays, "день", "дня", "дней") +
                " со стримами · " +
                streamCount + " " + plural(streamCount, "стрим", "стрима", "стримов");
        }

        return {
            streamDays: streamDays,
            streamCount: streamCount,
            peak: yearPeak,
            average: avgSamples > 0 ? Math.round(avgSum / avgSamples) : null
        };
    }

    function renderStats(result, stats, followersStats) {
        var followers = firstNumber(
            followersStats.followers,
            followersStats.total,
            stats.followers,
            stats.followersCount,
            stats.followers_count,
            stats.totalFollowers
        );

        if (!(followers >= 0)) {
            followers = fallbackFollowers;
        }

        var average = result.average;
        if (average === null || average === undefined) {
            average = firstNumber(
                stats.avgViewers,
                stats.averageViewers,
                stats.avg_viewers,
                stats.average_viewers
            );
        }
        if (average === null || average === undefined) {
            average = firstNumber(stats.viewer_count, stats.viewerCount);
        }

        var peak = result.peak;
        var statsPeak = firstNumber(
            stats.peakYear,
            stats.peak_year,
            stats.peakViewers,
            stats.peak_viewers,
            stats.viewer_count,
            stats.viewerCount
        );

        if (statsPeak !== null && (peak === null || statsPeak > peak)) {
            peak = statsPeak;
        }

        if (daysEl) daysEl.textContent = formatNumber(result.streamDays);
        if (streamsEl) streamsEl.textContent = formatNumber(result.streamCount);
        if (peakEl) peakEl.textContent = formatNumber(peak);
        if (avgEl) avgEl.textContent = formatNumber(average);
        if (followersEl) followersEl.textContent = formatNumber(followers);
    }

    function render(payload, followersStats) {
        hideTooltip();

        var extracted = extract(payload);
        var usedDemo = false;

        if (USE_DEMO_DATA && extracted.records.length === 0) {
            extracted.records = createDemoData();
            usedDemo = true;
        }

        var grouped = groupByDate(extracted.records);
        var result = renderGrid(grouped, extracted.records);
        renderStats(result, extracted.stats || {}, followersStats || {});

        grid.dataset.demo = usedDemo ? "true" : "false";
        if (demoNoteEl) demoNoteEl.hidden = !usedDemo;

        var followersValue = followersEl ? followersEl.textContent : "—";
        var calendarStats = {
            source: usedDemo ? "demo" : "data/streams.json",
            days: result.streamDays,
            streams: result.streamCount,
            peak: result.peak,
            average: result.average,
            followers: followersValue
        };

        window.__calendarStats = calendarStats;
        console.log(
            "[calendar] " + (usedDemo ? "DEMO" : "REAL") + " data: " +
            calendarStats.days + " days, " +
            calendarStats.streams + " streams, " +
            "peak " + calendarStats.peak + ", " +
            "avg " + calendarStats.average + ", " +
            "followers " + calendarStats.followers,
            calendarStats
        );
    }

    window.addEventListener("scroll", hideTooltip, { passive: true });
    window.addEventListener("resize", hideTooltip);

    function fetchJSON(url) {
        return fetch(url, { cache: "no-store" }).then(function (response) {
            if (!response.ok) throw new Error("HTTP " + response.status);
            return response.json();
        });
    }

    var REFRESH_INTERVAL = 5 * 60 * 1000;
    var lastSignature = null;
    var refreshInFlight = false;
    var fallbackRendered = false;

    /* Подпись строится по сырым JSON-файлам: любое ручное изменение
       streams.json или stats.json подхватится при следующем опросе.
       Файлы только читаются — автообновление ничего в них не пишет. */
    function dataSignature(payload, followersStats) {
        try {
            return JSON.stringify({
                payload: payload,
                followers: followersStats && typeof followersStats === "object" ? followersStats : null
            });
        } catch (error) {
            return null;
        }
    }

    function loadData() {
        if (refreshInFlight) return Promise.resolve();

        refreshInFlight = true;

        return Promise.all([
            fetchJSON("data/streams.json"),
            fetchJSON("data/stats.json").catch(function () {
                return null;
            })
        ]).then(function (results) {
            var signature = dataSignature(results[0], results[1]);

            if (signature === null || signature === lastSignature) return;

            lastSignature = signature;
            fallbackRendered = false;
            render(results[0], results[1]);
        }).catch(function () {
            if (lastSignature !== null || fallbackRendered) return;

            fallbackRendered = true;
            render(null, null);
        }).then(function () {
            refreshInFlight = false;
        });
    }

    /* Ручной запуск обновления — удобно для отладки из консоли. */
    window.__calendarRefresh = loadData;

    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) loadData();
    });

    window.setInterval(loadData, REFRESH_INTERVAL);
    loadData();
})();
