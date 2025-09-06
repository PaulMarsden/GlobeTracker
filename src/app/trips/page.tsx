'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@/contexts/UserContext'
import { Trip, CreateTripRequest, TransportMode, ApiResponse, User } from '@/types'

export default function TripsPage() {
  const { currentUser, users } = useUser()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)
  const [formData, setFormData] = useState<CreateTripRequest>({
    startDate: '',
    endDate: '',
    countryCode: '',
    countryName: '',
    transportMode: TransportMode.PLANE,
    notes: '',
    participantUserIds: []
  })
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([])

  const fetchTrips = async () => {
    if (!currentUser) return
    
    try {
      const res = await fetch(`/api/trips?userId=${currentUser.id}`)
      if (res.ok) {
        const data: ApiResponse<Trip[]> = await res.json()
        setTrips(data.data)
      }
    } catch (error) {
      console.error('Error fetching trips:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (currentUser) {
      fetchTrips()
      // Initialize with current user selected
      if (selectedParticipants.length === 0) {
        setSelectedParticipants([currentUser.id])
      }
    }
  }, [currentUser])

  const handleParticipantToggle = (userId: string) => {
    setSelectedParticipants(prev => {
      if (prev.includes(userId)) {
        // Don't allow removing current user
        if (userId === currentUser?.id) return prev
        return prev.filter(id => id !== userId)
      } else {
        return [...prev, userId]
      }
    })
  }

  const handleAddSpousePartner = () => {
    const claire = users.find(u => u.name.toLowerCase() === 'claire')
    if (claire) {
      handleParticipantToggle(claire.id)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!currentUser) return
    
    try {
      if (editingTrip) {
        // Update existing trip
        const res = await fetch(`/api/trips/${editingTrip.id}?userId=${currentUser.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            participantUserIds: selectedParticipants,
          }),
        })

        if (res.ok) {
          const updatedTrip: ApiResponse<Trip> = await res.json()
          setTrips(trips.map(trip => trip.id === editingTrip.id ? updatedTrip.data : trip))
          setEditingTrip(null)
          setShowForm(false)
          resetForm()
        } else {
          console.error('Failed to update trip')
        }
      } else {
        // Create new trip
        const res = await fetch('/api/trips', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            userId: currentUser.id, // Include userId
            participantUserIds: selectedParticipants,
          }),
        })

        if (res.ok) {
          const newTrip: ApiResponse<Trip> = await res.json()
          setTrips([newTrip.data, ...trips]) // Optimistic update
          setShowForm(false)
          resetForm()
        } else {
          console.error('Failed to create trip')
        }
      }
    } catch (error) {
      console.error('Error saving trip:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      startDate: '',
      endDate: '',
      countryCode: '',
      countryName: '',
      transportMode: TransportMode.PLANE,
      notes: '',
      participantUserIds: []
    })
    setSelectedParticipants(currentUser ? [currentUser.id] : [])
  }

  const handleEdit = (trip: Trip) => {
    setEditingTrip(trip)
    setFormData({
      startDate: trip.startDate.split('T')[0], // Convert ISO date to YYYY-MM-DD
      endDate: trip.endDate.split('T')[0],
      countryCode: trip.countryCode,
      countryName: trip.countryName,
      transportMode: trip.transportMode,
      notes: trip.notes || '',
      participantUserIds: trip.participants?.map(p => p.userId) || []
    })
    setSelectedParticipants(trip.participants?.map(p => p.userId) || [])
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingTrip(null)
    resetForm()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this trip?')) return
    if (!currentUser) return

    try {
      const res = await fetch(`/api/trips/${id}?userId=${currentUser.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        setTrips(trips.filter(trip => trip.id !== id)) // Optimistic update
      } else {
        console.error('Failed to delete trip')
      }
    } catch (error) {
      console.error('Error deleting trip:', error)
    }
  }

  // Show loading state while user context is initializing
  if (!currentUser) {
    return (
      <div className="text-center py-8">
        <div className="text-lg">Loading user...</div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="text-lg">Loading trips...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Trips</h1>
          <p className="text-sm text-gray-600 mt-1">Managing trips for {currentUser.name}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : 'Add Trip'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">
            {editingTrip ? 'Edit Trip' : 'Create New Trip'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Country Code (ISO)</label>
                <input
                  type="text"
                  placeholder="e.g., GB, US, FR"
                  value={formData.countryCode}
                  onChange={(e) => setFormData({...formData, countryCode: e.target.value.toUpperCase()})}
                  className="form-input"
                  maxLength={3}
                  required
                />
              </div>
              <div>
                <label className="form-label">Country Name</label>
                <input
                  type="text"
                  placeholder="e.g., United Kingdom"
                  value={formData.countryName}
                  onChange={(e) => setFormData({...formData, countryName: e.target.value})}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="form-label">Transport Mode</label>
              <select
                value={formData.transportMode}
                onChange={(e) => setFormData({...formData, transportMode: e.target.value as TransportMode})}
                className="form-input"
                required
              >
                <option value={TransportMode.PLANE}>Plane</option>
                <option value={TransportMode.CAR}>Car</option>
                <option value={TransportMode.TRAIN}>Train</option>
                <option value={TransportMode.BOAT}>Boat</option>
                <option value={TransportMode.OTHER}>Other</option>
              </select>
            </div>

            <div>
              <label className="form-label">Notes</label>
              <textarea
                value={formData.notes ?? ''}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="form-input"
                rows={3}
                placeholder="Optional notes about the trip..."
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="form-label">Participants</label>
                <button
                  type="button"
                  onClick={handleAddSpousePartner}
                  className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded transition-colors"
                >
                  Add spouse/partner (Claire)
                </button>
              </div>
              
              <div className="space-y-2">
                {users.map((user) => (
                  <label key={user.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={selectedParticipants.includes(user.id)}
                      onChange={() => handleParticipantToggle(user.id)}
                      disabled={user.id === currentUser?.id} // Current user always included
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className={`text-sm ${user.id === currentUser?.id ? 'font-medium text-blue-600' : 'text-gray-700'}`}>
                      {user.name} {user.id === currentUser?.id && '(You)'}
                    </span>
                  </label>
                ))}
              </div>

              {selectedParticipants.length > 1 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {selectedParticipants.map((userId) => {
                    const user = users.find(u => u.id === userId)
                    if (!user) return null
                    return (
                      <span
                        key={userId}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {user.name}
                        {userId !== currentUser?.id && (
                          <button
                            type="button"
                            onClick={() => handleParticipantToggle(userId)}
                            className="ml-1 text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="btn-primary"
              >
                {editingTrip ? 'Update Trip' : 'Create Trip'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {trips.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No trips found. Create your first trip to get started!
          </div>
        ) : (
          trips.map((trip) => (
            <div key={trip.id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{trip.countryName}</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-500">
                    Transport: {trip.transportMode} • Country: {trip.countryCode}
                  </p>
                  {trip.participants && trip.participants.length > 1 && (
                    <p className="text-sm text-gray-500 mt-1">
                      Participants: {trip.participants.map(p => p.user?.name).join(', ')}
                    </p>
                  )}
                  {trip.notes && (
                    <p className="text-sm text-gray-600 mt-2">{trip.notes}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(trip)}
                    className="btn-secondary btn-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(trip.id)}
                    className="btn-danger btn-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}




