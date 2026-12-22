import { findTimeZoneEntry, type TimeZoneEntry } from '@/common/scripts/time-zones';
import { isDaytime as calculateIsDaytime } from '@/common/scripts/sun-position';

// Numeric calendar fields parsed from Intl.DateTimeFormat#formatToParts.
// These match JavaScript Date constructor inputs except month is still 1-based
// here because it mirrors the formatted calendar value; callers subtract 1 when
// constructing a local Date.
interface DateTimeParts {
  /** Full calendar year, for example, 2026. */
  year: number;
  /** Calendar month, 1-12. */
  month: number;
  /** Calendar day of the month, 1-31. */
  day: number;
  /** 24-hour clock hour, 0-23. */
  hour: number;
  /** Minute, 0-59. */
  minute: number;
  /** Second, 0-59. */
  second: number;
}

export interface SerializedIanaLocale {
  type: typeof IanaLocale.storageType;
  label?: unknown;
  zoneId?: unknown;
}

const formatterOptions: Intl.DateTimeFormatOptions = {
  calendar: 'gregory',
  numberingSystem: 'latn',
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
};

function createFormatter(timeZone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat('en-US', {
    ...formatterOptions,
    timeZone,
  });
}

// A timeZone either is or isn't supported by this browser's ICU data for
// the lifetime of the page, so the choice of formatter (or the UTC
// fallback) only needs to be made once per zoneId, not on every call.
let utcFormatter: Intl.DateTimeFormat | undefined;
function resolveFormatter(timeZone: string): Intl.DateTimeFormat {
  try {
    return createFormatter(timeZone);
  } catch {
    utcFormatter ??= createFormatter('UTC');
    return utcFormatter;
  }
}

function extractParts(formatter: Intl.DateTimeFormat, now: Date): DateTimeParts {
  const values = new Map(
    formatter
      .formatToParts(now)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, Number(part.value)]),
  );

  return {
    year: values.get('year') || 1970,
    month: values.get('month') || 1,
    day: values.get('day') || 1,
    hour: values.get('hour') || 0,
    minute: values.get('minute') || 0,
    second: values.get('second') || 0,
  };
}

function partsToUtcTimestamp(parts: DateTimeParts, milliseconds: number): number {
  return Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    milliseconds,
  );
}

export default class IanaLocale {
  static readonly storageType = 'iana';

  public label: string;
  private _zoneId: string;
  // Resolved once per zoneId (in the constructor and whenever zoneId is
  // reassigned) instead of on every call, since neither the catalog entry
  // nor ICU's support for a given zoneId changes while the page is open.
  private entry: TimeZoneEntry | undefined;
  private formatter: Intl.DateTimeFormat;

  constructor(label: string, zoneId: string) {
    this.label = label;
    this._zoneId = zoneId;
    this.entry = findTimeZoneEntry(zoneId);
    this.formatter = resolveFormatter(zoneId);
  }

  get zoneId(): string {
    return this._zoneId;
  }

  set zoneId(value: string) {
    this._zoneId = value;
    this.entry = findTimeZoneEntry(value);
    this.formatter = resolveFormatter(value);
  }

  static isSerialized(raw: unknown): raw is SerializedIanaLocale {
    return !!raw && typeof raw === 'object' && 'type' in raw && raw.type === IanaLocale.storageType;
  }

  static fromSerialized(raw: SerializedIanaLocale): IanaLocale {
    return new IanaLocale(
      String(raw.label || ''),
      typeof raw.zoneId === 'string' ? raw.zoneId : 'UTC',
    );
  }

  serialize(): SerializedIanaLocale {
    return {
      type: IanaLocale.storageType,
      label: this.label,
      zoneId: this.zoneId,
    };
  }

  currentTime(now: Date = new Date()): Date {
    const parts = extractParts(this.formatter, now);
    return new Date(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      now.getMilliseconds(),
    );
  }

  currentOffsetHours(now: Date = new Date()): number {
    const parts = extractParts(this.formatter, now);
    const zonedTimestamp = partsToUtcTimestamp(parts, now.getMilliseconds());
    return (zonedTimestamp - now.getTime()) / (60 * 60 * 1000);
  }

  /**
   * Whether it is currently daytime in this zone. Uses real sunrise/sunset
   * when the catalog has coordinates for this zone; otherwise falls back to
   * a crude 6-18 local-hour heuristic (e.g. for 'UTC' or a zone dropped from
   * the catalog).
   */
  isDaytime(now: Date = new Date()): boolean {
    if (this.entry && this.entry.latitude !== undefined && this.entry.longitude !== undefined) {
      return calculateIsDaytime(now, this.entry.latitude, this.entry.longitude);
    }
    const localHour = this.currentTime(now).getHours();
    return localHour >= 6 && localHour < 18;
  }
}
