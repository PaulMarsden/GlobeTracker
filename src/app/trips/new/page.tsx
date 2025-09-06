'use client';

import { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/Card';
import CountrySelect from '@/components/CountrySelect';
import TripTimesPurpose from '@/components/TripTimesPurpose';
import countries from '@/data/countries.json';
import { TripStatus } from '@/types';
import type { Purpose } from '@/types/trip';

export default function NewTripPage() {
  const router = useRouter();
  const { currentUser } = useUser();
  const [formData, setFormData] = useState({
    destination: '',
    purpose: '',
    startDate: '',
    endDate: '',
    description: '',
    status: TripStatus.DRAFT,
    entry_at: '',
    exit_at: '',
    tripPurpose: 'living_residence' as Purpose
  });

  const [evidenceItems, setEvidenceItems] = useState<Array<{
    type: string;
    source: string;
    storageUri: string;
    parsedData: string;
  }>>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (!currentUser) return;
      // Convert form data to API format
      const selectedCountry = countries.find(c => c.code === formData.destination);
      const tripData = {
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        countryCode: formData.destination, // Now stores ISO code
        countryName: selectedCountry?.name || formData.destination,
        transportMode: 'PLANE', // Must match enum value from schema
        notes: `Purpose: ${formData.purpose}. Description: ${formData.description}`.trim(),
        status: formData.status,
        userId: currentUser.id,
      };

      const response = await fetch('/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tripData),
      });

      if (response.ok) {
        const tripResponse = await response.json();
        const tripId = tripResponse.data.id;
        
        // Create evidence items if any exist
        if (evidenceItems.length > 0) {
          try {
            const evidencePromises = evidenceItems.map(evidence => 
              fetch('/api/evidence', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  ...evidence,
                  linkedTripId: tripId,
                  userId: currentUser.id,
                }),
              })
            );
            
            await Promise.all(evidencePromises);
            alert('Trip and evidence saved successfully to database!');
          } catch (evidenceError) {
            console.error('Error saving evidence:', evidenceError);
            alert('Trip saved but there was an issue saving some evidence items.');
          }
        } else {
          alert('Trip saved successfully to database!');
        }
        
        router.push('/'); // Navigate back to dashboard
      } else {
        const error = await response.json();
        alert(`Error: ${error.error?.message || 'Failed to save trip'}`);
      }
    } catch (error) {
      console.error('Error saving trip:', error);
      alert('Error saving trip. Please try again.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({
      ...formData,
      status: e.target.value as TripStatus
    });
  };

  const handleTripTimesChange = (updates: { 
    entry_at?: string; 
    exit_at?: string; 
    purpose?: Purpose 
  }) => {
    setFormData(prev => ({ ...prev, ...updates, tripPurpose: updates.purpose || prev.tripPurpose }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link href="/" className="text-brand hover:text-brand-600 text-sm font-medium">
          ← Back to Dashboard
        </Link>
        <h1 className="text-h1 font-semibold text-custom-fg mt-2">Add New Trip</h1>
        <p className="text-custom-muted mt-1">Record details of your business trip for compliance tracking</p>
      </div>

      {/* Form Card */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Destination */}
          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-[color:var(--fg)] mb-2">
              Destination *
            </label>
            <CountrySelect
              value={formData.destination}
              onChange={(val) => setFormData({ ...formData, destination: val })}
            />
          </div>

          {/* Purpose */}
          <div>
            <label htmlFor="purpose" className="block text-sm font-medium text-custom-fg mb-2">
              Purpose *
            </label>
            <select
              id="purpose"
              name="purpose"
              required
              value={formData.purpose}
              onChange={handleChange}
              className="w-full h-11 px-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white"
            >
              <option value="">Select purpose</option>
              <option value="business">Business</option>
              <option value="work_assignment">Work Assignment / Employment</option>
              <option value="living_residence">Living / Residence</option>
              <option value="transit">Transit</option>
              <option value="travel_leisure">Travel / Leisure</option>
              <option value="education_study">Education / Study</option>
              <option value="medical">Medical</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-custom-fg mb-2">
                Start Date *
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                required
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white"
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-custom-fg mb-2">
                End Date *
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                required
                value={formData.endDate}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white"
              />
            </div>
          </div>

          {/* Trip Timing & Purpose - Detailed Time Entry */}
          <div className="border-t border-custom-border pt-6">
            <h3 className="text-lg font-medium text-custom-fg mb-4">Trip Timing & Purpose</h3>
            <p className="text-sm text-custom-muted mb-4">
              Specify exact entry and exit times for precise residency day counting.
            </p>
            <TripTimesPurpose
              entryAt={formData.entry_at}
              exitAt={formData.exit_at}
              purpose={formData.tripPurpose}
              onChange={handleTripTimesChange}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-custom-fg mb-2">
              Description / Notes
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the trip activities..."
              className="w-full px-4 py-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white resize-none"
            />
          </div>

          {/* Status */}
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-custom-fg mb-2">
              Status *
            </label>
            <select
              id="status"
              name="status"
              required
              value={formData.status}
              onChange={handleStatusChange}
              className="w-full h-11 px-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white"
            >
              <option value={TripStatus.DRAFT}>Draft</option>
              <option value={TripStatus.IN_PROGRESS}>In Progress</option>
              <option value={TripStatus.PENDING_REVIEW}>Pending Review</option>
              <option value={TripStatus.COMPLETE}>Complete</option>
            </select>
          </div>

          {/* Evidence Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-custom-fg">
                Evidence Items
              </label>
              <button
                type="button"
                onClick={() => setEvidenceItems([...evidenceItems, {
                  type: 'PHOTO',
                  source: 'MANUAL',
                  storageUri: '',
                  parsedData: ''
                }])}
                className="text-sm bg-brand hover:bg-brand-600 text-white px-3 py-1 rounded transition-colors"
              >
                + Add Evidence
              </button>
            </div>
            
            {evidenceItems.length > 0 && (
              <div className="space-y-3 border border-custom-border rounded-lg p-3 bg-gray-50">
                {evidenceItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-white rounded border">
                    <div>
                      <label className="block text-xs font-medium text-custom-fg mb-1">Type</label>
                      <select
                        value={item.type}
                        onChange={(e) => {
                          const newItems = [...evidenceItems];
                          newItems[index].type = e.target.value;
                          setEvidenceItems(newItems);
                        }}
                        className="w-full px-2 py-1 text-sm border border-custom-border rounded focus:outline-none focus:ring-1 focus:ring-brand"
                      >
                        <option value="PHOTO">Photo</option>
                        <option value="PDF">PDF</option>
                        <option value="SCREENSHOT">Screenshot</option>
                        <option value="EMAIL">Email</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-custom-fg mb-1">Source</label>
                      <select
                        value={item.source}
                        onChange={(e) => {
                          const newItems = [...evidenceItems];
                          newItems[index].source = e.target.value;
                          setEvidenceItems(newItems);
                        }}
                        className="w-full px-2 py-1 text-sm border border-custom-border rounded focus:outline-none focus:ring-1 focus:ring-brand"
                      >
                        <option value="MANUAL">Manual</option>
                        <option value="SHARE_EXTENSION">Share Extension</option>
                        <option value="OCR_PARSED">OCR Parsed</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-custom-fg mb-1">Storage URI (Optional)</label>
                      <input
                        type="text"
                        value={item.storageUri}
                        onChange={(e) => {
                          const newItems = [...evidenceItems];
                          newItems[index].storageUri = e.target.value;
                          setEvidenceItems(newItems);
                        }}
                        placeholder="e.g., /uploads/receipt.jpg"
                        className="w-full px-2 py-1 text-sm border border-custom-border rounded focus:outline-none focus:ring-1 focus:ring-brand"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-custom-fg mb-1">Parsed Data (Optional JSON)</label>
                      <textarea
                        value={item.parsedData}
                        onChange={(e) => {
                          const newItems = [...evidenceItems];
                          newItems[index].parsedData = e.target.value;
                          setEvidenceItems(newItems);
                        }}
                        placeholder='{"amount": "50.00", "vendor": "Hotel"}'
                        rows={2}
                        className="w-full px-2 py-1 text-sm border border-custom-border rounded focus:outline-none focus:ring-1 focus:ring-brand resize-none"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setEvidenceItems(evidenceItems.filter((_, i) => i !== index))}
                        className="text-sm text-red-600 hover:text-red-800 px-2 py-1"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-brand hover:bg-brand-600 text-white px-6 py-3 rounded-lg transition-colors font-medium text-sm"
            >
              Save Trip
            </button>
            <Link
              href="/"
              className="flex-1 text-center bg-gray-100 text-custom-muted px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Card>

      {/* Info Card */}
      <Card title="What happens next?">
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-brand mt-2 flex-shrink-0"></div>
            <span className="text-sm text-custom-fg">Your trip will be saved for compliance tracking</span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-brand mt-2 flex-shrink-0"></div>
            <span className="text-sm text-custom-fg">Add evidence items directly when creating your trip</span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-brand mt-2 flex-shrink-0"></div>
            <span className="text-sm text-custom-fg">Days abroad will be automatically calculated</span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-brand mt-2 flex-shrink-0"></div>
            <span className="text-sm text-custom-fg">Reports will include this trip data</span>
          </div>
        </div>
      </Card>
    </div>
  );
}