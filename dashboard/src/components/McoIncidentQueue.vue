<script setup lang="ts">
import { computed } from "vue";
import type { IncidentRow } from "../types";

defineEmits<{ select: [id: string] }>();

const props = defineProps<{
  incidents: IncidentRow[];
  selectedId: string;
}>();

const visibleIncidents = computed(() => props.incidents.slice(0, 5));
</script>

<template>
  <aside class="mco-console-card mco-incident-queue">
    <div class="mco-card-title">
      <h2>Incident Queue</h2>
      <span>Top {{ visibleIncidents.length }} of {{ incidents.length }}</span>
    </div>
    <div class="mco-sort-row">
      <span class="mco-sort-label">Sort: Status · Risk</span>
    </div>
    <div class="mco-queue-list">
      <button
        v-for="item in visibleIncidents"
        :key="item.report_id"
        type="button"
        class="mco-queue-card"
        :class="[`status-${(item.status ?? 'NONE').toLowerCase()}`, { active: selectedId === item.report_id }]"
        @click="$emit('select', item.report_id)"
      >
        <span class="mco-queue-time">
          <i></i>
          {{ item.display_time }}
          <b v-if="selectedId === item.report_id">NEW</b>
        </span>
        <strong>{{ item.report_id }}</strong>
        <small>{{ item.PHASE_OF_FLIGHT }} <span>•</span> {{ item.surface_location }}</small>
        <em>{{ item.status ?? "NONE" }}</em>
      </button>
    </div>
  </aside>
</template>
