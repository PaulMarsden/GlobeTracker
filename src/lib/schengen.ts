export const SCHENGEN_CODES = [
  'AT','BE','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IT','LV','LI','LT',
  'LU','MT','NL','NO','PL','PT','SK','SI','ES','SE','CH'
];

export const isSchengen = (code: string) => SCHENGEN_CODES.includes(code.toUpperCase());

export const SCHENGEN_RULE = {
  countryCode: 'SCH',
  ruleType: 'MAX' as const,
  thresholdDays: 90,
  windowDays: 180,
  label: 'Schengen Area (90/180)',
  description: 'Combined across all Schengen countries'
};
