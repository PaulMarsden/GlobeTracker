import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    // Look for county log files in the iCloud Workflow directory
    const userHome = process.env.HOME || '/Users/paulmarsden';
    const workflowPath = path.join(userHome, 'Library/Mobile Documents/iCloud~is~workflow~my~workflows/Documents');
    
    if (!fs.existsSync(workflowPath)) {
      return NextResponse.json({ data: [] });
    }

    const files = fs.readdirSync(workflowPath);
    const countyLogFiles = files.filter(file => 
      file.startsWith('CountyLog-') && file.endsWith('.txt')
    );

    const countyData: { countryCode: string; label: string; value: number }[] = [];
    const countryCounts: Record<string, number> = {};

    // Process each county log file
    for (const file of countyLogFiles) {
      try {
        const filePath = path.join(workflowPath, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        
        // Parse the content to extract country and date
        const lines = content.split('\n');
        let country = '';
        let date = '';
        
        for (const line of lines) {
          if (line.startsWith('County:')) {
            country = line.replace('County:', '').trim();
          } else if (line.startsWith('Date:')) {
            date = line.replace('Date:', '').trim();
          }
        }

        if (country) {
          // Convert country name to country code
          const countryCode = getCountryCode(country);
          if (countryCode) {
            countryCounts[countryCode] = (countryCounts[countryCode] || 0) + 1;
          }
        }
      } catch (error) {
        console.error(`Error processing file ${file}:`, error);
      }
    }

    // Convert counts to the expected format
    for (const [countryCode, count] of Object.entries(countryCounts)) {
      countyData.push({
        countryCode,
        label: getCountryName(countryCode),
        value: count
      });
    }

    return NextResponse.json({ data: countyData });
  } catch (error) {
    console.error('Error fetching county logs:', error);
    return NextResponse.json({ data: [] });
  }
}

function getCountryCode(countryName: string): string {
  const countryMap: Record<string, string> = {
    'Italy': 'IT',
    'France': 'FR', 
    'Spain': 'ES',
    'United Arab Emirates': 'AE',
    'UAE': 'AE',
    'United Kingdom': 'GB',
    'UK': 'GB',
    'Germany': 'DE',
    'Netherlands': 'NL',
    'Belgium': 'BE',
    'Austria': 'AT',
    'Switzerland': 'CH',
    'Portugal': 'PT',
    'Greece': 'GR',
    'Ireland': 'IE',
    'Luxembourg': 'LU',
    'Finland': 'FI',
    'Sweden': 'SE',
    'Norway': 'NO',
    'Denmark': 'DK',
    'Iceland': 'IS',
    'Poland': 'PL',
    'Czech Republic': 'CZ',
    'Hungary': 'HU',
    'Slovakia': 'SK',
    'Slovenia': 'SI',
    'Estonia': 'EE',
    'Latvia': 'LV',
    'Lithuania': 'LT',
    'Malta': 'MT',
    'Cyprus': 'CY',
    'Croatia': 'HR',
    'Romania': 'RO',
    'Bulgaria': 'BG'
  };
  
  return countryMap[countryName] || countryName.toUpperCase().slice(0, 2);
}

function getCountryName(countryCode: string): string {
  const codeMap: Record<string, string> = {
    'IT': 'Italy',
    'FR': 'France',
    'ES': 'Spain', 
    'AE': 'United Arab Emirates',
    'GB': 'United Kingdom',
    'DE': 'Germany',
    'NL': 'Netherlands',
    'BE': 'Belgium',
    'AT': 'Austria',
    'CH': 'Switzerland',
    'PT': 'Portugal',
    'GR': 'Greece',
    'IE': 'Ireland',
    'LU': 'Luxembourg',
    'FI': 'Finland',
    'SE': 'Sweden',
    'NO': 'Norway',
    'DK': 'Denmark',
    'IS': 'Iceland',
    'PL': 'Poland',
    'CZ': 'Czech Republic',
    'HU': 'Hungary',
    'SK': 'Slovakia',
    'SI': 'Slovenia',
    'EE': 'Estonia',
    'LV': 'Latvia',
    'LT': 'Lithuania',
    'MT': 'Malta',
    'CY': 'Cyprus',
    'HR': 'Croatia',
    'RO': 'Romania',
    'BG': 'Bulgaria'
  };
  
  return codeMap[countryCode] || countryCode;
}
