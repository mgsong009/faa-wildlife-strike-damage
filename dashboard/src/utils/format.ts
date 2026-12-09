import type { RiskLevel } from "../types";

export function fmtCount(value: number | undefined): string {
  return Number(value ?? 0).toLocaleString("en-US");
}

export function fmtPct(value: number | undefined, digits = 1): string {
  return `${((value ?? 0) * 100).toFixed(digits)}%`;
}

export function fmtLift(value: number | undefined): string {
  return `${(value ?? 0).toFixed(2)}x`;
}

export function riskLevel(rate: number): RiskLevel {
  if (rate >= 0.2) return "Critical";
  if (rate >= 0.1) return "High";
  if (rate >= 0.05) return "Moderate";
  return "Low";
}

export function riskColor(rate: number): string {
  const level = riskLevel(rate);
  if (level === "Critical") return "#ff5c5c";
  if (level === "High") return "#ffb84d";
  if (level === "Moderate") return "#f3d34a";
  return "#54d19a";
}

export function cleanFeature(value: string): string {
  return value
    .replace("SIZE_CLEAN", "Wildlife size")
    .replace("AC_MASS", "Aircraft mass")
    .replace("NUM_STRUCK", "Number struck")
    .replace("FAAREGION", "FAA region")
    .replace("PHASE_OF_FLIGHT", "Flight phase")
    .replace("ALTITUDE_GROUP", "Altitude group")
    .replace("DISTANCE_GROUP", "Airport distance")
    .replace("INCIDENT_MONTH", "Incident month")
    .replace("TIME_OF_DAY", "Time of day")
    .replace("AC_CLASS", "Aircraft class")
    .replace("TYPE_ENG", "Engine type")
    .replace("NUM_ENGS", "Engine count")
    .replace("SKY_CLEAN", "Sky condition")
    .replace(/^SPECIES$/, "Species")
    .replace(/^STATE$/, "State")
    .replace(/_/g, " ");
}

export const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "Aug-Sep" -> [8, 9]; unknown tokens are dropped.
export function parseMonthList(value: string | undefined): number[] {
  return String(value ?? "")
    .split(/[-/,\s]+/)
    .map((token) => MONTH_ABBR.indexOf(token.slice(0, 3)) + 1)
    .filter((month) => month > 0);
}
