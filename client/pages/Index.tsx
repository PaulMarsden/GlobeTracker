export default function Index() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-globe-blue px-6 py-5">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            {/* Logo */}
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 29.3333C23.3638 29.3333 29.3333 23.3638 29.3333 16C29.3333 8.63616 23.3638 2.66663 16 2.66663C8.63616 2.66663 2.66663 8.63616 2.66663 16C2.66663 23.3638 8.63616 29.3333 16 29.3333Z" stroke="#085DAA" strokeWidth="1.5"/>
                <path d="M2.66663 16H29.3333" stroke="#085DAA" strokeWidth="1.5"/>
                <path d="M16 2.66663C19.335 6.31776 21.2303 11.056 21.3333 16C21.2303 20.9439 19.335 25.6822 16 29.3333C12.6649 25.6822 10.7696 20.9439 10.6666 16C10.7696 11.056 12.6649 6.31776 16 2.66663Z" stroke="#085DAA" strokeWidth="1.5"/>
                <path d="M10.6666 12.6666C11.7712 12.6666 12.6666 11.7712 12.6666 10.6666C12.6666 9.56206 11.7712 8.66663 10.6666 8.66663C9.56206 8.66663 8.66663 9.56206 8.66663 10.6666C8.66663 11.7712 9.56206 12.6666 10.6666 12.6666Z" fill="#EE3224"/>
                <path d="M21.3333 10.6667C22.0697 10.6667 22.6667 10.0697 22.6667 9.33333C22.6667 8.59695 22.0697 8 21.3333 8C20.597 8 20 8.59695 20 9.33333C20 10.0697 20.597 10.6667 21.3333 10.6667Z" fill="#EE3224"/>
                <path d="M7.99996 22.6667C8.73634 22.6667 9.33329 22.0697 9.33329 21.3333C9.33329 20.597 8.73634 20 7.99996 20C7.26358 20 6.66663 20.597 6.66663 21.3333C6.66663 22.0697 7.26358 22.6667 7.99996 22.6667Z" fill="#EE3224"/>
                <path d="M24 21.6C24.8837 21.6 25.6 20.8837 25.6 20C25.6 19.1164 24.8837 18.4 24 18.4C23.1164 18.4 22.4 19.1164 22.4 20C22.4 20.8837 23.1164 21.6 24 21.6Z" fill="#EE3224"/>
              </svg>
            </div>
            <div>
              <h1 className="text-white text-xl font-bold">GlobeTracker</h1>
              <p className="text-white/90 text-sm">Travel & Residency Management Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-white text-sm">Welcome back, John Smith</span>
            <div className="w-10 h-10 bg-globe-red rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">JS</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h2>
            <div className="space-y-3">
              <button className="w-full bg-globe-blue text-white rounded-lg py-3 px-4 font-medium hover:opacity-90 transition-opacity">
                Add New Trip
              </button>
              <button className="w-full bg-globe-red text-white rounded-lg py-3 px-4 font-medium hover:opacity-90 transition-opacity">
                Add New Residency Profile
              </button>
              <button className="w-full bg-globe-blue text-white rounded-lg py-3 px-4 font-medium hover:opacity-90 transition-opacity">
                Import Data from iPhone
              </button>
              <button className="w-full bg-globe-gray text-white rounded-lg py-3 px-4 font-medium hover:opacity-90 transition-opacity">
                Export Data (PDF/CSV)
              </button>
              <button className="w-full bg-globe-gray text-white rounded-lg py-3 px-4 font-medium hover:opacity-90 transition-opacity">
                Settings
              </button>
              <button className="w-full bg-globe-gray text-white rounded-lg py-3 px-4 font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                Print
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M4.23441 5.83444C4.38443 5.68446 4.58788 5.60021 4.80001 5.60021C5.01214 5.60021 5.21559 5.68446 5.36561 5.83444L8.00001 8.46884L10.6344 5.83444C10.7082 5.75803 10.7965 5.69709 10.8941 5.65516C10.9917 5.61323 11.0967 5.59116 11.2029 5.59024C11.3091 5.58932 11.4145 5.60956 11.5128 5.64978C11.6111 5.69001 11.7004 5.74941 11.7755 5.82452C11.8506 5.89964 11.91 5.98896 11.9503 6.08728C11.9905 6.18559 12.0107 6.29094 12.0098 6.39716C12.0089 6.50339 11.9868 6.60836 11.9449 6.70596C11.903 6.80357 11.842 6.89184 11.7656 6.96564L8.56561 10.1656C8.41559 10.3156 8.21214 10.3999 8.00001 10.3999C7.78788 10.3999 7.58443 10.3156 7.43441 10.1656L4.23441 6.96564C4.08444 6.81562 4.00018 6.61217 4.00018 6.40004C4.00018 6.18791 4.08444 5.98446 4.23441 5.83444Z" fill="black"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Time Spent by Country */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Time Spent by Country</h2>
              <div className="bg-gray-100 rounded-lg p-1 flex">
                <button className="bg-white shadow-sm rounded-md px-4 py-1 text-sm font-medium text-globe-blue">
                  Manual
                </button>
                <button className="px-4 py-1 text-sm font-medium text-gray-500">
                  iPhone
                </button>
              </div>
            </div>
            
            {/* Circular Chart */}
            <div className="flex justify-center mb-8">
              <div className="relative w-48 h-48">
                <svg width="192" height="192" viewBox="0 0 192 192" className="transform -rotate-90">
                  <circle cx="96" cy="96" r="76" stroke="#F3F4F6" strokeWidth="8" fill="none" />
                  <circle cx="96" cy="96" r="76" stroke="#085DAA" strokeWidth="8" fill="none" 
                          strokeLinecap="round" strokeDasharray="314.16" strokeDashoffset="79" />
                  <circle cx="96" cy="96" r="76" stroke="#EE3224" strokeWidth="8" fill="none" 
                          strokeLinecap="round" strokeDasharray="70.68" strokeDashoffset="149" />
                  <circle cx="96" cy="96" r="76" stroke="#A7A9AC" strokeWidth="8" fill="none" 
                          strokeLinecap="round" strokeDasharray="50.26" strokeDashoffset="219" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">365</span>
                  <span className="text-sm text-gray-500">Total Days</span>
                </div>
              </div>
            </div>

            {/* Country List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-globe-blue rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">United Kingdom</span>
                </div>
                <span className="text-sm text-gray-500">245 days</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-globe-red rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">France</span>
                </div>
                <span className="text-sm text-gray-500">45 days</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-globe-gray rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Germany</span>
                </div>
                <span className="text-sm text-gray-500">32 days</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-globe-blue rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Spain</span>
                </div>
                <span className="text-sm text-gray-500">28 days</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-globe-red rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Italy</span>
                </div>
                <span className="text-sm text-gray-500">15 days</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Residency Days */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Residency Days</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Schengen</span>
                <div className="w-11 h-6 bg-gray-300 rounded-full p-1">
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
            
            {/* Circular Chart */}
            <div className="flex justify-center">
              <div className="relative w-48 h-48">
                <svg width="192" height="192" viewBox="0 0 192 192" className="transform -rotate-90">
                  <circle cx="96" cy="96" r="76" stroke="#F3F4F6" strokeWidth="8" fill="none" />
                  <circle cx="96" cy="96" r="76" stroke="#085DAA" strokeWidth="8" fill="none" 
                          strokeLinecap="round" strokeDasharray="377" strokeDashoffset="0" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">245</span>
                  <span className="text-sm text-gray-500">Days in UK</span>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Timeline */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Risk Timeline</h2>
              <div className="bg-gray-100 rounded-lg p-1 flex">
                <button className="bg-white shadow-sm rounded-md px-4 py-1 text-sm font-medium text-globe-blue">
                  90 days
                </button>
                <button className="px-4 py-1 text-sm font-medium text-gray-500">
                  180 days
                </button>
              </div>
            </div>
            
            {/* Timeline Bar */}
            <div className="mb-6">
              <div className="relative h-8 bg-gray-100 rounded-lg overflow-hidden">
                <div className="absolute left-0 top-0 h-full w-2/5 bg-globe-gray"></div>
                <div className="absolute left-2/5 top-0 h-full w-1/3 bg-yellow-500"></div>
                <div className="absolute right-0 top-0 h-full w-1/4 bg-globe-red"></div>
                
                {/* Markers */}
                <div className="absolute left-1/3 top-0 w-0.5 h-full bg-gray-800"></div>
                <div className="absolute left-3/5 top-0 w-0.5 h-full bg-gray-800"></div>
              </div>
              
              {/* Labels */}
              <div className="flex justify-between text-xs text-gray-600 mt-2">
                <span>Today</span>
                <span>Next 90 days</span>
              </div>
              
              {/* Marker Labels */}
              <div className="relative mt-2">
                <div className="absolute left-1/3 transform -translate-x-1/2">
                  <span className="text-xs text-gray-900">Hit 90/180</span>
                </div>
                <div className="absolute left-3/5 transform -translate-x-1/2">
                  <span className="text-xs text-gray-900">Safe again</span>
                </div>
              </div>
            </div>

            {/* Upcoming Events */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4">Upcoming Events</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Mar 15, 2024</span>
                  <span className="text-sm text-gray-900">Hit 90-day limit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Jun 12, 2024</span>
                  <span className="text-sm text-gray-900">Safe to travel again</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Aug 20, 2024</span>
                  <span className="text-sm text-gray-900">MIN requirement met</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Trips */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Trips</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left text-sm font-medium text-gray-500 pb-3">Country</th>
                  <th className="text-left text-sm font-medium text-gray-500 pb-3">City</th>
                  <th className="text-left text-sm font-medium text-gray-500 pb-3">Trip Type</th>
                  <th className="text-left text-sm font-medium text-gray-500 pb-3">Start Date</th>
                  <th className="text-left text-sm font-medium text-gray-500 pb-3">End Date</th>
                  <th className="text-left text-sm font-medium text-gray-500 pb-3">Days</th>
                  <th className="text-left text-sm font-medium text-gray-500 pb-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-3 text-sm text-gray-900">France</td>
                  <td className="py-3 text-sm text-gray-900">Paris</td>
                  <td className="py-3 text-sm text-gray-900">Business</td>
                  <td className="py-3 text-sm text-gray-500">2024-01-15</td>
                  <td className="py-3 text-sm text-gray-500">2024-01-20</td>
                  <td className="py-3 text-sm text-gray-900 font-medium">5</td>
                  <td className="py-3"><button className="text-sm text-globe-blue font-medium hover:underline">Edit</button></td>
                </tr>
                <tr>
                  <td className="py-3 text-sm text-gray-900">Germany</td>
                  <td className="py-3 text-sm text-gray-900">Berlin</td>
                  <td className="py-3 text-sm text-gray-900">Personal</td>
                  <td className="py-3 text-sm text-gray-500">2024-02-10</td>
                  <td className="py-3 text-sm text-gray-500">2024-02-18</td>
                  <td className="py-3 text-sm text-gray-900 font-medium">8</td>
                  <td className="py-3"><button className="text-sm text-globe-blue font-medium hover:underline">Edit</button></td>
                </tr>
                <tr>
                  <td className="py-3 text-sm text-gray-900">Spain</td>
                  <td className="py-3 text-sm text-gray-900">Madrid</td>
                  <td className="py-3 text-sm text-gray-900">Business</td>
                  <td className="py-3 text-sm text-gray-500">2024-03-05</td>
                  <td className="py-3 text-sm text-gray-500">2024-03-12</td>
                  <td className="py-3 text-sm text-gray-900 font-medium">7</td>
                  <td className="py-3"><button className="text-sm text-globe-blue font-medium hover:underline">Edit</button></td>
                </tr>
                <tr>
                  <td className="py-3 text-sm text-gray-900">Italy</td>
                  <td className="py-3 text-sm text-gray-900">Rome</td>
                  <td className="py-3 text-sm text-gray-900">Personal</td>
                  <td className="py-3 text-sm text-gray-500">2024-03-20</td>
                  <td className="py-3 text-sm text-gray-500">2024-03-25</td>
                  <td className="py-3 text-sm text-gray-900 font-medium">5</td>
                  <td className="py-3"><button className="text-sm text-globe-blue font-medium hover:underline">Edit</button></td>
                </tr>
                <tr>
                  <td className="py-3 text-sm text-gray-900">Netherlands</td>
                  <td className="py-3 text-sm text-gray-900">Amsterdam</td>
                  <td className="py-3 text-sm text-gray-900">Business</td>
                  <td className="py-3 text-sm text-gray-500">2024-04-02</td>
                  <td className="py-3 text-sm text-gray-500">2024-04-08</td>
                  <td className="py-3 text-sm text-gray-900 font-medium">6</td>
                  <td className="py-3"><button className="text-sm text-globe-blue font-medium hover:underline">Edit</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
