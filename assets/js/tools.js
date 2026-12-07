/* =========================================
   DJECTORY — tools.js
   Shared logic for all calculators.
   Place at: assets/js/tools.js
========================================= */
(function () {

  const $ = (id) => document.getElementById(id);
  const inputs = () => Array.from(document.querySelectorAll("[data-input]"));
  const read = (id) => { const el = $(id); return el ? el.value : ""; };
  const num = (id) => { const v = parseFloat(read(id)); return Number.isFinite(v) ? v : NaN; };
  const fmt = (n, d = 1) => Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: d }) : "—";
  const ok = (...vals) => vals.every((v) => Number.isFinite(v) && v >= 0);

  function duration(sec) {
    if (!Number.isFinite(sec)) return "—";
    const s = Math.round(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return h + " h " + m + " min";
    if (m > 0) return m + " min " + r + " s";
    return r + " s";
  }

  // 1 GB = 8,000 megabits (decimal units, as network speeds are quoted)
  const transferSeconds = (gb, mbps, effPct) => (gb * 8000) / (mbps * (effPct / 100));

  const tools = {

    "transfer-time"() {
      const gb = num("size"), mbps = num("speed"), eff = num("eff");
      if (!ok(gb, mbps, eff) || mbps === 0 || eff === 0) return { headline: "Enter your values above" };
      const sec = transferSeconds(gb, mbps, eff);
      return {
        headline: duration(sec),
        summary: fmt(gb, 0) + " GB over a " + fmt(mbps, 0) + " Mbps link at " + fmt(eff, 0) + "% efficiency.",
        rows: [
          ["Effective throughput", fmt(mbps * eff / 100, 1) + " Mbps"],
          ["Time in seconds", fmt(sec, 0) + " s"]
        ]
      };
    },

    "backup-window"() {
      const gb = num("size"), comp = num("compression"), mbps = num("speed"), eff = num("eff"), win = num("window");
      if (!ok(gb, comp, mbps, eff, win) || mbps === 0 || eff === 0 || win === 0) return { headline: "Enter your values above" };
      const sent = gb * (1 - comp / 100);
      const sec = transferSeconds(sent, mbps, eff);
      const winSec = win * 3600;
      const fits = sec <= winSec;
      const needed = (sent * 8000) / (winSec * (eff / 100));
      return {
        headline: fits ? "Fits your window" : "Does not fit your window",
        summary: "Backup needs " + duration(sec) + " against a " + fmt(win, 1) + " hour window.",
        rows: [
          ["Data sent after reduction", fmt(sent, 0) + " GB"],
          ["Time needed", duration(sec)],
          ["Backup window", fmt(win, 1) + " h"],
          [fits ? "Headroom" : "Shortfall", duration(Math.abs(winSec - sec))],
          ["Speed needed to fit", fmt(needed, 0) + " Mbps"]
        ]
      };
    },

    "raid-capacity"() {
      const n = num("disks"), size = num("disk-size"), spares = num("spares"), level = read("level");
      if (!ok(n, size, spares) || size === 0) return { headline: "Enter your values above" };
      const active = n - spares;
      const minimum = { RAID0: 1, RAID1: 2, RAID5: 3, RAID6: 4, RAID10: 4 }[level];
      if (active < minimum) return { headline: "Not enough active disks for " + level, summary: "This level needs at least " + minimum + " active disks." };
      if (level === "RAID10" && active % 2 !== 0) return { headline: "RAID 10 needs an even number of active disks" };

      const usable = {
        RAID0: active,
        RAID1: 1,
        RAID5: active - 1,
        RAID6: active - 2,
        RAID10: active / 2
      }[level] * size;

      const raw = n * size;
      const tolerance = {
        RAID0: "No disk can fail. Any single failure loses the array.",
        RAID1: "Survives one disk failure in the mirror.",
        RAID5: "Survives one disk failure.",
        RAID6: "Survives two disk failures.",
        RAID10: "Survives one failure per mirror pair."
      }[level];

      return {
        headline: fmt(usable, 1) + " TB usable",
        summary: level + " across " + active + " active disks" + (spares ? " with " + spares + " hot spare" + (spares > 1 ? "s" : "") : "") + ".",
        rows: [
          ["Raw capacity", fmt(raw, 1) + " TB"],
          ["Usable capacity", fmt(usable, 1) + " TB"],
          ["Capacity efficiency", fmt(100 * usable / raw, 0) + "% of raw"],
          ["Fault tolerance", tolerance]
        ]
      };
    },

    "downtime-cost"() {
      const rev = num("revenue"), hours = num("hours"), staff = num("staff"), rate = num("staff-rate"), fixed = num("fixed");
      if (!ok(rev, hours, staff, rate, fixed)) return { headline: "Enter your values above" };
      const lostRevenue = rev * hours;
      const staffCost = staff * rate * hours;
      const total = lostRevenue + staffCost + fixed;
      return {
        headline: fmt(total, 0) + " estimated cost",
        summary: fmt(hours, 1) + " hours of downtime. This is an estimate. Replace the defaults with your own figures.",
        rows: [
          ["Lost revenue", fmt(lostRevenue, 0)],
          ["Staff time during the outage", fmt(staffCost, 0)],
          ["Recovery and external costs", fmt(fixed, 0)]
        ]
      };
    },

    "speed-vs-backup"() {
      const gb = num("size"), mbps = num("speed"), eff = num("eff"), restore = num("restore");
      if (!ok(gb, mbps, eff, restore) || mbps === 0 || eff === 0 || restore === 0) return { headline: "Enter your values above" };
      const backupSec = transferSeconds(gb, mbps, eff);
      const restoreSec = transferSeconds(gb, mbps, restore);
      return {
        headline: "Restore takes " + duration(restoreSec),
        summary: "Backing up takes " + duration(backupSec) + ". Restores are often slower, so plan for the restore time.",
        rows: [
          ["Backup time", duration(backupSec)],
          ["Restore time", duration(restoreSec)],
          ["Restore is slower by", fmt(restoreSec / backupSec, 2) + "×"]
        ]
      };
    }
  };

  function render(result) {
    const head = $("headline");
    const summary = $("summary");
    const rows = $("rows");
    if (head) head.textContent = result.headline || "";
    if (summary) summary.textContent = result.summary || "";
    if (rows) {
      rows.innerHTML = "";
      (result.rows || []).forEach(([label, value]) => {
        const row = document.createElement("div");
        row.className = "result-row";
        const k = document.createElement("span");
        k.textContent = label;
        const v = document.createElement("strong");
        v.textContent = value;
        row.appendChild(k);
        row.appendChild(v);
        rows.appendChild(row);
      });
    }
  }

  function syncUrl() {
    const params = new URLSearchParams();
    inputs().forEach((el) => { if (el.value !== "") params.set(el.id, el.value); });
    const query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : ""));
  }

  function loadFromUrl() {
    const params = new URLSearchParams(location.search);
    inputs().forEach((el) => { if (params.has(el.id)) el.value = params.get(el.id); });
  }

  function run() {
    const key = document.body.dataset.tool;
    const fn = tools[key];
    if (!fn) return;
    render(fn());
    syncUrl();
  }

  function flash(btn, text) {
    const original = btn.textContent;
    btn.textContent = text;
    setTimeout(() => { btn.textContent = original; }, 1600);
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadFromUrl();
    inputs().forEach((el) => {
      el.addEventListener("input", run);
      el.addEventListener("change", run);
    });

    const copyLink = $("copy-link");
    if (copyLink) {
      copyLink.addEventListener("click", () => {
        navigator.clipboard.writeText(location.href)
          .then(() => flash(copyLink, "Link copied"))
          .catch(() => flash(copyLink, "Copy failed"));
      });
    }

    const copyResult = $("copy-result");
    if (copyResult) {
      copyResult.addEventListener("click", () => {
        const text = [$("headline").textContent, $("summary").textContent].filter(Boolean).join(" — ") + " (" + location.href + ")";
        navigator.clipboard.writeText(text)
          .then(() => flash(copyResult, "Result copied"))
          .catch(() => flash(copyResult, "Copy failed"));
      });
    }

    run();
  });

})();
