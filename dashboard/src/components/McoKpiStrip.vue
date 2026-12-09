<script setup lang="ts">
import { computed } from "vue";
import type { AirportConsoleSummaryRow, McoMonthlyStatusRow } from "../types";
import { MONTH_ABBR, fmtCount, fmtPct, parseMonthList } from "../utils/format";

const props = defineProps<{ summary: AirportConsoleSummaryRow; monthlyStatus: McoMonthlyStatusRow[] }>();

// Per-month counts behind the summary's peak period, e.g. "134 (Aug) / 123 (Sep)".
const peakDetail = computed(() => {
  const parts = parseMonthList(props.summary.peak_months).map((month) => {
    const row = props.monthlyStatus.find((item) => Number(item.INCIDENT_MONTH) === month);
    return row ? `${fmtCount(row.total_count)} (${MONTH_ABBR[month - 1]})` : "";
  });
  return parts.every(Boolean) && parts.length
    ? parts.join(" / ")
    : `${fmtCount(props.summary.peak_month_count)} reports`;
});

const topPhaseShare = computed(() => (props.summary.total ? props.summary.top_phase_count / props.summary.total : 0));

// The monthly file carries incident month only (no year), so coverage is a month span.
const monthSpan = computed(() => {
  const months = props.monthlyStatus
    .map((row) => Number(row.INCIDENT_MONTH))
    .filter((month) => month >= 1 && month <= 12);
  if (!months.length) return "";
  return `${MONTH_ABBR[Math.min(...months) - 1]}–${MONTH_ABBR[Math.max(...months) - 1]}`;
});
</script>

<template>
  <div class="mco-kpi-strip">
    <article class="mco-kpi-module">
      <span class="mco-kpi-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 3h7l4 4v14H7z" />
          <path d="M14 3v5h4" />
          <path d="M9 12h7M9 16h7" />
        </svg>
      </span>
      <div class="mco-kpi-copy">
        <p>Total Reports</p>
        <strong>{{ fmtCount(summary.total) }}</strong>
        <small>Rank #{{ summary.total_rank }} by reports</small>
      </div>
    </article>

    <article class="mco-kpi-module tone-amber">
      <span class="mco-kpi-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 3l-9 9 3 3 9-9z" />
          <path d="M12 5l7 7" />
          <path d="M5 19l4-4" />
          <path d="M18 15l2 2M20 9l2-2M16 19v3" />
        </svg>
      </span>
      <div class="mco-kpi-copy">
        <p>Damaged</p>
        <strong>{{ fmtCount(summary.damaged) }}</strong>
        <small>Rank #{{ summary.damaged_rank }} by damaged</small>
      </div>
    </article>

    <article class="mco-kpi-module tone-green">
      <span class="mco-kpi-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      </span>
      <div class="mco-kpi-copy">
        <p>Damage Rate</p>
        <strong>{{ fmtPct(summary.damage_rate, 2) }}</strong>
        <small>{{ fmtCount(summary.damaged) }} of {{ fmtCount(summary.total) }} reports</small>
      </div>
    </article>

    <article class="mco-kpi-module">
      <span class="mco-kpi-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16M8 14h2M12 14h2M16 14h2" />
        </svg>
      </span>
      <div class="mco-kpi-copy">
        <p>Peak Period</p>
        <strong>{{ summary.peak_months }}</strong>
        <small>{{ peakDetail }}</small>
      </div>
    </article>

    <article class="mco-kpi-module">
      <span class="mco-kpi-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 15l18-6-7 7v5l-4-4-5 2z" />
          <path d="M10 17l4-8" />
        </svg>
      </span>
      <div class="mco-kpi-copy">
        <p>Top Phase</p>
        <strong>{{ summary.top_phase }}</strong>
        <small>{{ fmtCount(summary.top_phase_count) }} ({{ fmtPct(topPhaseShare) }})</small>
      </div>
    </article>

    <article class="mco-kpi-module">
      <span class="mco-kpi-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </svg>
      </span>
      <div class="mco-kpi-copy">
        <p>Months Covered</p>
        <strong>{{ monthSpan }}</strong>
        <small>all years pooled</small>
      </div>
    </article>
  </div>
</template>
