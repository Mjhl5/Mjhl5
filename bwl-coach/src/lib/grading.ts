// German upper-secondary grading: Notenpunkte 0–15 from the share of points reached, and the matching grade.

/** ratio 0…1 of points reached → Notenpunkte 0…15 (usual FOS/BOS thresholds). */
export function notenpunkte(ratio: number): number {
  const p = ratio * 100;
  const limits = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 33, 27, 20];
  for (let i = 0; i < limits.length; i++) if (p >= limits[i]) return 15 - i;
  return 0;
}

export function noteFromPoints(np: number): string {
  if (np === 0) return "6";
  const base = 6 - Math.ceil(np / 3);
  const r = np % 3;
  return `${base}${r === 0 ? "+" : r === 2 ? "" : "-"}`;
}
