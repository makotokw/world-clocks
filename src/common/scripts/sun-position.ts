export interface SunTimes {
  sunriseUtc: Date | null;
  sunsetUtc: Date | null;
  alwaysDay: boolean;
  alwaysNight: boolean;
}

const RAD = Math.PI / 180;
const ZENITH_RAD = 90.833 * RAD;

function dayOfYearUtc(date: Date): number {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
  const startOfDay = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.round((startOfDay - startOfYear) / 86400000) + 1;
}

export function getSunTimes(date: Date, latitude: number, longitude: number): SunTimes {
  const hourUtc = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYearUtc(date) - 1 + (hourUtc - 12) / 24);

  const eqTimeMinutes =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const declRad =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = latitude * RAD;
  const cosHourAngle =
    (Math.cos(ZENITH_RAD) - Math.sin(latRad) * Math.sin(declRad)) /
    (Math.cos(latRad) * Math.cos(declRad));

  if (cosHourAngle > 1) {
    return { sunriseUtc: null, sunsetUtc: null, alwaysDay: false, alwaysNight: true };
  }
  if (cosHourAngle < -1) {
    return { sunriseUtc: null, sunsetUtc: null, alwaysDay: true, alwaysNight: false };
  }

  const hourAngleDeg = Math.acos(cosHourAngle) / RAD;
  const dayStartUtcMs = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const sunriseMinutes = 720 - 4 * (longitude + hourAngleDeg) - eqTimeMinutes;
  const sunsetMinutes = 720 - 4 * (longitude - hourAngleDeg) - eqTimeMinutes;

  return {
    sunriseUtc: new Date(dayStartUtcMs + sunriseMinutes * 60000),
    sunsetUtc: new Date(dayStartUtcMs + sunsetMinutes * 60000),
    alwaysDay: false,
    alwaysNight: false,
  };
}

const MS_PER_DAY = 86400000;

export function isDaytime(date: Date, latitude: number, longitude: number): boolean {
  // alwaysDay/alwaysNight depend only on latitude and declination at this
  // instant, never on longitude, so a neighboring day's verdict must never
  // override `date`'s own.
  const today = getSunTimes(date, latitude, longitude);
  if (today.alwaysDay) return true;
  if (today.alwaysNight) return false;
  if (today.sunriseUtc && today.sunsetUtc && date >= today.sunriseUtc && date < today.sunsetUtc) {
    return true;
  }

  // getSunTimes() anchors its pair to `date`'s UTC day, which may not
  // bracket `date` for other UTC offsets; check the adjacent UTC days too.
  for (const dayOffset of [-1, 1]) {
    const candidate = new Date(date.getTime() + dayOffset * MS_PER_DAY);
    const times = getSunTimes(candidate, latitude, longitude);
    if (times.sunriseUtc && times.sunsetUtc && date >= times.sunriseUtc && date < times.sunsetUtc) {
      return true;
    }
  }
  return false;
}
