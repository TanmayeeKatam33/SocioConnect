export function formatLocalDateInput(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDateTime(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null;
  const dateParts = String(dateStr).trim().split("-").map(Number);
  const timeParts = String(timeStr).trim().split(":").map(Number);
  if (dateParts.length !== 3 || timeParts.length < 2) return null;

  const [year, month, day] = dateParts;
  const [hour, minute] = timeParts;
  const second = timeParts[2] || 0;
  if ([year, month, day, hour, minute, second].some((n) => !Number.isFinite(n))) {
    return null;
  }

  const parsed = new Date(year, month - 1, day, hour, minute, second, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function parseMeetupDateTime(meetup) {
  if (meetup?.meetupDate && meetup?.meetupTime) {
    const parsed = parseLocalDateTime(meetup.meetupDate, meetup.meetupTime);
    if (parsed) return parsed;
  }
  if (meetup?.meetupDatetime) {
    const [datePart, timePart] = String(meetup.meetupDatetime).split("T");
    if (datePart && timePart) {
      const parsed = parseLocalDateTime(datePart, timePart.slice(0, 8));
      if (parsed) return parsed;
    }
    const fallback = new Date(meetup.meetupDatetime);
    if (!Number.isNaN(fallback.getTime())) return fallback;
  }
  return null;
}
