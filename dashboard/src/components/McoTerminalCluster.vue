<script setup lang="ts">
import { computed } from "vue";
import referencePanelUrl from "../assets/mco-terminal-reference-panel.png";
import type { IncidentRow, McoMonthlyStatusRow } from "../types";

const props = defineProps<{
  incidents: IncidentRow[];
  selectedId: string;
  monthlyStatus: McoMonthlyStatusRow[];
}>();

defineEmits<{ select: [id: string] }>();

// Fixed display slots on the illustration. FAA reports give only the airport, not where on the airfield
// a strike happened, so these positions are layout slots, not incident locations.
const overlayMarkers = [
  { x: 70.5, y: 67.7 },
  { x: 71.3, y: 11.5 },
  { x: 82.4, y: 45.9 },
  { x: 29.5, y: 11.0 },
  { x: 27.4, y: 80.2 },
  { x: 60.4, y: 11.5 },
  { x: 19.0, y: 29.0 },
  { x: 31.5, y: 45.4 },
  { x: 16.0, y: 63.0 },
  { x: 83.0, y: 78.0 },
  { x: 65.0, y: 45.0 },
  { x: 37.0, y: 18.0 },
];

// The legend sits on top of the reference image so its counts come from the data, not the picture.
const legend = computed(() => {
  const sum = (key: "damaged_count" | "possible_count" | "none_count") =>
    props.monthlyStatus.reduce((total, row) => total + Number(row[key] || 0), 0);
  return [
    { label: "Damaged", count: sum("damaged_count"), tone: "status-damaged" },
    { label: "Possible", count: sum("possible_count"), tone: "status-possible" },
    { label: "None", count: sum("none_count"), tone: "status-none" },
  ];
});

const visibleIncidents = computed(() => props.incidents.slice(0, overlayMarkers.length));

function markerFor(index: number) {
  return overlayMarkers[index % overlayMarkers.length];
}

function statusClass(item: IncidentRow): string {
  return `status-${(item.status ?? "NONE").toLowerCase()}`;
}
</script>

<template>
  <div class="mco-cluster-map reference-panel">
    <img :src="referencePanelUrl" alt="MCO terminal cluster overview reference diagram" />
    <ul class="mco-reference-legend">
      <li v-for="item in legend" :key="item.label" :class="item.tone">{{ item.label }} ({{ item.count }})</li>
      <li class="status-selected">Selected</li>
    </ul>
    <button
      v-for="(item, index) in visibleIncidents"
      :key="item.report_id"
      type="button"
      class="mco-reference-hotspot"
      :class="[statusClass(item), { selected: item.report_id === selectedId }]"
      :style="{ left: `${markerFor(index).x}%`, top: `${markerFor(index).y}%` }"
      :aria-label="`${item.report_id} ${item.PHASE_OF_FLIGHT} ${item.surface_location}`"
      @click="$emit('select', item.report_id)"
    >
      <span>{{ item.report_id }}</span>
    </button>
  </div>
</template>
