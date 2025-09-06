import { prisma } from './prisma';
import { isSchengen, SCHENGEN_RULE } from './schengen';
import { schengenUsageAndNextFreeDay } from './schengenWindow';

export interface WindowResult {
  start: Date;
  end: Date;
}

export interface ResidencySummaryItem {
  countryCode: string;
  ruleType: 'MAX' | 'MIN';
  windowStart: Date;
  windowEnd: Date;
  thresholdDays: number;
  daysUsed: number;
  remaining: number;
  status: 'ok' | 'warning' | 'over' | 'under';
  meta?: {
    window: string;
    label: string;
    isSchengen?: boolean;
    nextFreeDate?: string;
  };
}

export interface TripStay {
  startDate: Date;
  endDate: Date;
  countryCode: string;
}

/**
 * Calculate the time window for a residency rule
 */
export function getWindowForRule(
  asOf: Date,
  windowType: 'TAX_YEAR' | 'ROLLING_12M' | 'CAL_YEAR',
  windowAnchor?: string
): WindowResult {
  const asOfDate = new Date(asOf);
  
  switch (windowType) {
    case 'TAX_YEAR': {
      if (!windowAnchor) {
        throw new Error('TAX_YEAR window type requires windowAnchor');
      }
      
      // Parse anchor (MM-DD format)
      const [month, day] = windowAnchor.split('-').map(Number);
      if (!month || !day || month < 1 || month > 12 || day < 1 || day > 31) {
        throw new Error('Invalid windowAnchor format. Expected MM-DD');
      }
      
      // Find the tax year that contains asOf
      let taxYearStart = new Date(asOfDate.getFullYear(), month - 1, day);
      
      // If asOf is before the anchor in the current year, use previous year's anchor
      if (asOfDate < taxYearStart) {
        taxYearStart = new Date(asOfDate.getFullYear() - 1, month - 1, day);
      }
      
      const taxYearEnd = new Date(taxYearStart);
      taxYearEnd.setFullYear(taxYearStart.getFullYear() + 1);
      taxYearEnd.setDate(taxYearEnd.getDate() - 1); // Last day of tax year
      
      return {
        start: taxYearStart,
        end: taxYearEnd
      };
    }
    
    case 'ROLLING_12M': {
      const end = new Date(asOfDate);
      const start = new Date(asOfDate);
      start.setDate(start.getDate() - 365);
      
      return { start, end };
    }
    
    case 'CAL_YEAR': {
      const start = new Date(asOfDate.getFullYear(), 0, 1); // Jan 1
      const end = new Date(asOfDate.getFullYear(), 11, 31); // Dec 31
      
      return { start, end };
    }
    
    default:
      throw new Error(`Unknown window type: ${windowType}`);
  }
}

/**
 * Calculate the number of overlapping days between stays and a time window
 */
export function sumOverlapDays(
  stays: TripStay[],
  windowStart: Date,
  windowEnd: Date
): number {
  let totalDays = 0;
  
  for (const stay of stays) {
    const stayStart = new Date(stay.startDate);
    const stayEnd = new Date(stay.endDate);
    
    // Calculate overlap: max(0, min(stayEnd, windowEnd) - max(stayStart, windowStart) + 1)
    const overlapStart = new Date(Math.max(stayStart.getTime(), windowStart.getTime()));
    const overlapEnd = new Date(Math.min(stayEnd.getTime(), windowEnd.getTime()));
    
    if (overlapStart <= overlapEnd) {
      // Calculate days including both start and end dates
      const timeDiff = overlapEnd.getTime() - overlapStart.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
      totalDays += daysDiff;
    }
  }
  
  return totalDays;
}

/**
 * Calculate Schengen usage in the last 180 days
 */
export async function getSchengenUsageLast180Days(userId: string, asOf: Date): Promise<number> {
  const windowStart = new Date(asOf);
  windowStart.setDate(windowStart.getDate() - 180);
  
  // Get all trips in the 180-day window
  const trips = await prisma.trip.findMany({
    where: {
      userId,
      startDate: {
        gte: windowStart
      },
      endDate: {
        lte: asOf
      }
    }
  });
  
  // Filter to Schengen countries and sum days
  let totalDays = 0;
  
  for (const trip of trips) {
    if (isSchengen(trip.countryCode)) {
      const tripStart = new Date(Math.max(trip.startDate.getTime(), windowStart.getTime()));
      const tripEnd = new Date(Math.min(trip.endDate.getTime(), asOf.getTime()));
      
      if (tripStart <= tripEnd) {
        const timeDiff = tripEnd.getTime() - tripStart.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
        totalDays += daysDiff;
      }
    }
  }
  
  return totalDays;
}

/**
 * Generate residency summary for a user
 */
export async function residencySummary(
  userId: string,
  asOf: Date = new Date()
): Promise<ResidencySummaryItem[]> {
  // Load user to check if Schengen is enabled
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });
  
  if (!user) {
    return [];
  }
  
  // Load active residency rules for the user
  const rules = await prisma.residencyRule.findMany({
    where: {
      userId,
      active: true
    }
  });
  
  // Load all trips for the user
  const trips = await prisma.trip.findMany({
    where: {
      userId
    },
    orderBy: {
      startDate: 'asc'
    }
  });
  
  // Convert trips to stays grouped by country
  const staysByCountry: Record<string, TripStay[]> = {};
  
  for (const trip of trips) {
    if (!staysByCountry[trip.countryCode]) {
      staysByCountry[trip.countryCode] = [];
    }
    
    staysByCountry[trip.countryCode].push({
      startDate: trip.startDate,
      endDate: trip.endDate,
      countryCode: trip.countryCode
    });
  }
  
  // Process each rule
  const results: ResidencySummaryItem[] = [];
  
  for (const rule of rules) {
    const window = getWindowForRule(asOf, rule.windowType as 'TAX_YEAR' | 'ROLLING_12M' | 'CAL_YEAR', rule.windowAnchor || undefined);
    const stays = staysByCountry[rule.countryCode] || [];
    const daysUsed = sumOverlapDays(stays, window.start, window.end);
    
    let remaining: number;
    let status: 'ok' | 'warning' | 'over' | 'under';
    
    if (rule.ruleType === 'MAX') {
      remaining = rule.thresholdDays - daysUsed;
      
      if (remaining < 0) {
        status = 'over';
      } else if (remaining <= 10) {
        status = 'warning';
      } else {
        status = 'ok';
      }
    } else { // MIN
      remaining = Math.max(rule.thresholdDays - daysUsed, 0);
      status = remaining === 0 ? 'ok' : 'under';
    }
    
    results.push({
      countryCode: rule.countryCode,
      ruleType: rule.ruleType as 'MAX' | 'MIN',
      windowStart: window.start,
      windowEnd: window.end,
      thresholdDays: rule.thresholdDays,
      daysUsed,
      remaining,
      status
    });
  }
  
  // Add Schengen rule if enabled
  if (user.applySchengen) {
    const userTrips = trips.map(trip => ({
      countryCode: trip.countryCode,
      startDate: new Date(trip.startDate),
      endDate: new Date(trip.endDate)
    }));
    
    const { used: schengenDays, nextFreeDate } = schengenUsageAndNextFreeDay(userTrips, asOf);

    results.push({
      countryCode: 'SCH',
      ruleType: 'MAX',
      thresholdDays: 90,
      daysUsed: schengenDays,
      remaining: Math.max(0, 90 - schengenDays),
      status: schengenDays <= 90 ? (schengenDays >= 75 ? 'warning' : 'ok') : 'over',
      label: 'Schengen Area (90/180)',
      meta: {
        window: 'Rolling 180',
        nextFreeDate: nextFreeDate ? nextFreeDate.toISOString() : undefined,
      },
    });
  }
  
  return results;
}
