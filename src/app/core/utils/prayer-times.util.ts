import { CalculationMethod, CalculationParameters, Coordinates, Madhab as AdhanMadhab, PrayerTimes } from 'adhan';
import { GeoLocation, IsoDate } from '../models/common.model';
import { Madhab, PRAYER_NAMES, PrayerMethod, PrayerName } from '../models/prayer.model';

export interface PrayerCalculationOptions {
  method: PrayerMethod;
  madhab: Madhab;
}

/** Shia Ithna-Ashari (Leva Institute, Qom): Fajr 16°, Isha 14°, Maghrib 4° below the horizon. */
function jafariParameters(): CalculationParameters {
  return new CalculationParameters('Other', 16, 14, 0, 4);
}

function calculationParameters({ method, madhab }: PrayerCalculationOptions): CalculationParameters {
  const params = method === 'Jafari' ? jafariParameters() : CalculationMethod[method]();
  params.madhab = madhab === 'hanafi' ? AdhanMadhab.Hanafi : AdhanMadhab.Shafi;
  return params;
}

/** Prayer times computed on-device with the `adhan` library — no network, any date. */
export function calculatePrayerTimes(
  location: GeoLocation,
  date: IsoDate,
  options: PrayerCalculationOptions,
): Record<PrayerName, string> {
  const [year, month, day] = date.split('-').map(Number);
  const times = new PrayerTimes(
    new Coordinates(location.latitude, location.longitude),
    new Date(year, month - 1, day),
    calculationParameters(options),
  );

  const format = timeFormatter(location.timezone);
  const result = {} as Record<PrayerName, string>;
  for (const name of PRAYER_NAMES) {
    result[name] = format.format(times[name]);
  }
  return result;
}

/** "HH:mm" in the location's own time zone (manual city), else the device's (GPS). */
function timeFormatter(timeZone?: string): Intl.DateTimeFormat {
  const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
  try {
    return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: timeZone || undefined });
  } catch {
    return new Intl.DateTimeFormat('en-GB', options); // unknown zone id
  }
}
