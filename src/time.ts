import { zonedTimeToUtc, utcToZonedTime } from 'date-fns-tz';
import { format, subDays, addDays, addHours } from 'date-fns';
import { TimeRange, TimeConfig } from './types';

const DEFAULT_TIMEZONE = 'Asia/Manila';
const DEFAULT_START_TIME = '18:00'; // 6:00 PM
const DEFAULT_END_TIME = '18:00';   // 6:00 PM next day

/**
 * Parses a time string in HH:MM format and returns [hours, minutes]
 */
export function parseTimeString(timeStr: string): [number, number] {
  const parts = timeStr.split(':');
  if (parts.length !== 2) {
    throw new Error(`Invalid time format: ${timeStr}. Use HH:MM format (e.g., 09:00)`);
  }
  
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  
  if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error(`Invalid time values: ${timeStr}. Hours must be 0-23, minutes 0-59`);
  }
  
  return [hours, minutes];
}

/**
 * Calculates the time range for a daily summary with optional custom times.
 * 
 * @param targetDate - The date to calculate the range for (defaults to today)
 * @param config - Optional time configuration (start/end times and timezone)
 * @returns TimeRange object with from and to dates in UTC
 */
export function calculateTimeRange(targetDate?: Date, config?: Partial<TimeConfig>): TimeRange {
  const now = targetDate || new Date();
  const timezone = config?.timezone || DEFAULT_TIMEZONE;
  const startTime = config?.startTime || DEFAULT_START_TIME;
  const endTime = config?.endTime || DEFAULT_END_TIME;
  
  // Parse start and end times
  const [startHour, startMinute] = parseTimeString(startTime);
  const [endHour, endMinute] = parseTimeString(endTime);
  
  // Get current time in target timezone
  const currentTZ = utcToZonedTime(now, timezone);
  
  // Create end time today in target timezone
  const endTimeTodayTZ = new Date(currentTZ);
  endTimeTodayTZ.setHours(endHour, endMinute, 0, 0);
  
  // Create start time (could be yesterday if start < end, or earlier today if start > end)
  let startTimeTZ: Date;
  if (startHour < endHour || (startHour === endHour && startMinute < endMinute)) {
    // Normal case: start time is earlier in the same day
    startTimeTZ = new Date(endTimeTodayTZ);
    startTimeTZ.setHours(startHour, startMinute, 0, 0);
  } else {
    // Overnight case: start time was yesterday
    startTimeTZ = subDays(endTimeTodayTZ, 1);
    startTimeTZ.setHours(startHour, startMinute, 0, 0);
  }
  
  // Convert to UTC for git querying
  const from = zonedTimeToUtc(startTimeTZ, timezone);
  const to = zonedTimeToUtc(endTimeTodayTZ, timezone);
  
  return { from, to };
}

/**
 * Calculates the time range for a specific date string (YYYY-MM-DD)
 * 
 * @param dateStr - Date string in YYYY-MM-DD format
 * @param config - Optional time configuration
 * @returns TimeRange object with from and to dates in UTC
 */
export function calculateTimeRangeForDate(dateStr: string, config?: Partial<TimeConfig>): TimeRange {
  const [year, month, day] = dateStr.split('-').map(Number);
  const targetDate = new Date(year, month - 1, day, 12, 0, 0, 0);
  
  return calculateTimeRange(targetDate, config);
}

/**
 * Formats a date range for display
 */
export function formatTimeRange(range: TimeRange, timezone: string = DEFAULT_TIMEZONE): string {
  const fromTZ = utcToZonedTime(range.from, timezone);
  const toTZ = utcToZonedTime(range.to, timezone);
  
  const fromFormatted = format(fromTZ, 'MMM d, h:mm a');
  const toFormatted = format(toTZ, 'MMM d, h:mm a');
  
  // Extract timezone abbreviation
  const tzAbbr = timezone === 'Asia/Manila' ? 'PHT' : timezone.split('/').pop() || timezone;
  
  return `${fromFormatted} - ${toFormatted} ${tzAbbr}`;
}

/**
 * Gets the date string for the summary filename
 */
export function getDateString(date?: Date, timezone: string = DEFAULT_TIMEZONE): string {
  const targetDate = date || new Date();
  const tzDate = utcToZonedTime(targetDate, timezone);
  return format(tzDate, 'yyyy-MM-dd');
}

/**
 * Validates a timezone string
 */
export function isValidTimezone(timezone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch (e) {
    return false;
  }
}

