'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import Card from '@/components/Card';
import DonutChart from '@/components/DonutChart';
// Use toggle version instead of pair version
const DonutTogglePanel = dynamic(() => import("@/components/DonutTogglePanel"), { ssr: false });
import dynamic from 'next/dynamic';
const ResidencyProgress = dynamic(() => import('@/components/ResidencyProgress'), { ssr: false });

interface DashboardTrip {
  id: string;
  startDate: string;
  endDate: string;
  countryName: string;
  transportMode: string;
  notes: string;
  createdAt: string;
  status: string;
  participants?: {
    id: string;
    userId: string;
    user?: {
      id: string;
      name: string;
    };
  }[];
}

interface ResidencySummaryItem {
  countryCode: string;
  ruleType: 'MAX' | 'MIN';
  windowStart: string;
  windowEnd: string;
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

export default function Home() {
  const { currentUser } = useUser();
  const [trips, setTrips] = useState<DashboardTrip[]>([]);
  const [residencyData, setResidencyData] = useState<ResidencySummaryItem[]>([]);
  const [countyLogs, setCountyLogs] = useState<{ countryCode: string; label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [residencyLoading, setResidencyLoading] = useState(true);
  const [countyLogsLoading, setCountyLogsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2025');

  const handleAddTrip = () => {
    window.location.href = '/trips/new';
  };

  const handleViewReports = () => {
    alert('View Reports functionality would go here');
  };

  const handleViewAllTrips = () => {
    alert('View All Trips functionality would go here');
  };

  // Fetch trips from API - scoped by current user
  useEffect(() => {
    if (!currentUser) return;

    const fetchTrips = async () => {
      try {
        const response = await fetch(`/api/trips?userId=${currentUser.id}`);
        if (response.ok) {
          const data = await response.json();
          setTrips(data.data || []);
        }
      } catch (error) {
        console.error('Error fetching trips:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [currentUser]);

  // Fetch residency data from API
  useEffect(() => {
    if (!currentUser) return;

    const fetchResidencyData = async () => {
      try {
        // Use the selected year to determine the asOf date
        const asOfDate = selectedYear === '2025' ? '2025-12-31T23:59:59.000Z' : 
                        selectedYear === '2024' ? '2024-12-31T23:59:59.000Z' :
                        selectedYear === '2023' ? '2023-12-31T23:59:59.000Z' :
                        '2025-10-01T00:00:00.000Z'; // default to 2025
        
        const response = await fetch(`/api/residency/summary?userId=${currentUser.id}&asOf=${asOfDate}`);
        if (response.ok) {
          const data = await response.json();
          setResidencyData(data.data || []);
        }
      } catch (error) {
        console.error('Error fetching residency data:', error);
      } finally {
        setResidencyLoading(false);
      }
    };

    fetchResidencyData();
  }, [currentUser, selectedYear]);

  // Fetch county logs data from API
  useEffect(() => {
    const fetchCountyLogs = async () => {
      try {
        const response = await fetch('/api/county-logs');
        if (response.ok) {
          const data = await response.json();
          console.log('County logs data:', data.data);
          setCountyLogs(data.data || []);
        }
      } catch (error) {
        console.error('Error fetching county logs:', error);
      } finally {
        setCountyLogsLoading(false);
      }
    };

    fetchCountyLogs();
  }, []);

  // Show loading state while user context is initializing
  if (!currentUser) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 pr-24 py-5">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-[color:var(--fg)] opacity-60">Loading user...</div>
        </div>
      </div>
    );
  }

  // Travel activity data for bar chart - mapped to required format
  const travelActivityData = [
    { name: 'Jan', trips: 2, days: 8 },
    { name: 'Feb', trips: 1, days: 4 },
    { name: 'Mar', trips: 3, days: 12 },
    { name: 'Apr', trips: 2, days: 9 },
    { name: 'May', trips: 4, days: 16 },
    { name: 'Jun', trips: 3, days: 14 },
    { name: 'Jul', trips: 2, days: 10 },
    { name: 'Aug', trips: 1, days: 5 },
    { name: 'Sep', trips: 3, days: 13 },
    { name: 'Oct', trips: 2, days: 8 },
    { name: 'Nov', trips: 2, days: 7 },
    { name: 'Dec', trips: 1, days: 4 },
  ];

  // Calculate days spent by country from real trip data
  const calculateCountryData = (trips: DashboardTrip[]) => {
    const countryDays: Record<string, number> = {};
    
    trips.forEach(trip => {
      const startDate = new Date(trip.startDate);
      const endDate = new Date(trip.endDate);
      
      // Calculate days including both start and end date
      const timeDiff = endDate.getTime() - startDate.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
      
      const country = trip.countryName;
      countryDays[country] = (countryDays[country] || 0) + daysDiff;
    });
    
    // Convert to chart format and sort by days (descending)
    return Object.entries(countryDays)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  };

  const countryData = calculateCountryData(trips);

  // Helper functions for status styling
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'Complete';
      case 'Pending':
        return 'Pending';
      case 'Rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 pr-24 py-1">
      {/* Residency Progress */}
      <section id="residency-block" className="no-borders">
        <ResidencyProgress 
          items={residencyData?.map(item => ({
            countryCode: item.countryCode,
            ruleType: item.ruleType,
            thresholdDays: item.thresholdDays,
            daysUsed: item.daysUsed,
            remaining: item.remaining,
            status: item.status,
            label: item.meta?.label || item.countryCode,
            meta: item.meta
          })) ?? []}
          selectedYear={selectedYear}
          onYearChange={setSelectedYear}
        />
      </section>

             {/* Donut Charts */}
       <div className="w-full max-w-none">
         <DonutTogglePanel
           title="Time spent by country"
           manualData={countryData.map(item => ({
             countryCode: item.name,
             label: item.name,
             value: item.value
           }))}
           iphoneData={countyLogs}
           colors={{
             'United Arab Emirates': '#004C97',
             'Spain': '#E31C24',
             'France': '#6E6E6E',
             'Italy': '#C0C0C0'
           }}
         />
       </div>

      {/* Recent Trips */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-6">
          <Card title="Recent trips">
            <div className="space-y-2">
              {/* Add New Trip Button - Now at the top */}
              <div className="space-y-2">
                <button 
                  onClick={handleAddTrip}
                  className="w-full text-left px-4 bg-[#C0C0C0] text-black rounded-lg hover:bg-[#B0B0B0] transition-colors text-base font-medium flex items-center"
                  style={{ height: '80px', minHeight: '80px' }}
                >
                  Add New Trip
                </button>
              </div>

              {loading ? (
                <div className="text-sm text-[color:var(--fg)] opacity-60 text-center py-4">
                  Loading trips...
                </div>
              ) : trips.length === 0 ? (
                <div className="text-sm text-[color:var(--fg)] opacity-60 text-center py-4">
                  No trips yet. Add your first trip to get started!
                </div>
              ) : (
                trips.slice(0, 5).map((trip) => {
                  // Debug: Log trip data to see what we're working with
                  console.log('Trip data:', trip);
                  
                  const startDate = new Date(trip.startDate);
                  const endDate = new Date(trip.endDate);
                  const formatDate = (date: Date) => date.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  });
                  
                  const dateRange = startDate.toDateString() === endDate.toDateString() 
                    ? formatDate(startDate)
                    : `${formatDate(startDate)} - ${formatDate(endDate)}`;

                  // Extract trip purpose from notes if available
                  const purpose = trip.notes?.split('.')[0]?.replace('Purpose: ', '') || trip.countryName;

                  return (
                    <div key={trip.id} className="flex items-center justify-between p-3 bg-[color:var(--bg)] rounded-lg">
                      <div className="flex-1">
                        <div className="font-semibold text-[color:var(--fg)] text-sm">
                          {trip.countryName || 'Unknown Country'}
                        </div>
                        <div className="text-xs text-[color:var(--fg)] opacity-60 mt-1">{purpose}</div>
                        <div className="text-xs text-[color:var(--fg)] opacity-60 mt-1">{dateRange}</div>
                        {trip.participants && trip.participants.length > 1 && (
                          <div className="text-xs text-[color:var(--fg)] opacity-60 mt-1">
                            With: {trip.participants.filter(p => p.userId !== currentUser.id).map(p => p.user?.name).join(', ')}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        {trip.status && (
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(trip.status)}`}>
                            {getStatusLabel(trip.status)}
                          </span>
                        )}
                        <button
                          onClick={() => window.location.href = `/trips?edit=${trip.id}`}
                          className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          title="Click to edit this trip"
                        >
                          ✏️ Edit Trip
                        </button>
                      </div>
                    </div>
                  );
                })
              )}

              {/* View All + Quick Actions */}
              <div className="pt-3">
                {trips.length > 5 && (
                  <button 
                    onClick={handleViewAllTrips}
                    className="text-xs text-[color:var(--brand)] hover:text-[color:var(--brand-600)] font-medium mb-3 block"
                  >
                    View all {trips.length} trips
                  </button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}