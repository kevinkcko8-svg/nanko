// A saved year is meaningful when either chronology or event contains text.
export const TIMELINE_FIRST = -841;
export const TIMELINE_PAGE_SIZE = 50;
export const hasTimelineContent = entry =>
  [entry?.era, entry?.event].some(value => typeof value === 'string' && value.trim() !== '');

export function cleanTimelineEntries(entries) {
  return Object.fromEntries(Object.entries(entries).filter(([, entry]) => hasTimelineContent(entry)));
}

// Maintain year-by-year continuity, but never extend the public chronology to empty saved rows.
export function chronologyYears(entries, last = new Date().getFullYear()) {
  const keys = Object.keys(cleanTimelineEntries(entries)).map(Number)
    .filter(year => Number.isInteger(year) && year >= TIMELINE_FIRST && year <= last && year !== 0);
  if (!keys.length) return [];
  const end = Math.max(...keys);
  const years = [];
  for (let year = TIMELINE_FIRST; year <= end; year++) if (year !== 0) years.push(year);
  return years;
}

export function timelinePages(years) {
  const pages = [];
  for (let start = 0; start < years.length; start += TIMELINE_PAGE_SIZE) {
    pages.push(years.slice(start, start + TIMELINE_PAGE_SIZE));
  }
  return pages;
}
