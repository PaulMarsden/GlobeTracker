'use client';

import { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { useRouter } from 'next/navigation';

interface SimpleUserManagerProps {
  onClose: () => void;
  editingUser?: {
    id: string;
    name: string;
    email: string | null;
  } | null;
}

function SimpleUserManager({ onClose, editingUser }: SimpleUserManagerProps) {
  const { refreshUsers } = useUser();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: editingUser?.name || '',
    email: editingUser?.email || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Please enter a name');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingUser) {
        // Update existing user
        const response = await fetch('/api/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingUser.id,
            name: formData.name.trim(),
            email: formData.email.trim() || null,
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update user');
        }
      } else {
        // Create new user
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim() || undefined,
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create user');
        }
      }

      await refreshUsers();
      onClose();
    } catch (error) {
      console.error('Error saving user:', error);
      alert(`Failed to save user: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
      <div className="bg-[color:var(--card)] rounded-lg p-8 w-full max-w-md mx-auto shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-[color:var(--fg)]">
            {editingUser ? 'Edit User' : 'Add New User'}
          </h3>
          <button
            onClick={onClose}
            className="text-xl text-[color:var(--muted-foreground)] hover:text-[color:var(--fg)] transition-colors p-2 hover:bg-[color:var(--muted)] rounded-lg"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="userName" className="block text-sm font-semibold text-[color:var(--fg)] mb-2">
              Name *
            </label>
            <input
              type="text"
              id="userName"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-[color:var(--bg)] text-[color:var(--fg)] focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)] focus:border-transparent"
              placeholder="Enter user name"
              required
            />
          </div>
          
          <div>
            <label htmlFor="userEmail" className="block text-sm font-semibold text-[color:var(--fg)] mb-2">
              Email (optional)
            </label>
            <input
              type="email"
              id="userEmail"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-[color:var(--bg)] text-[color:var(--fg)] focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)] focus:border-transparent"
              placeholder="Enter email address"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium border border-[color:var(--muted)] rounded-lg text-[color:var(--fg)] hover:bg-[color:var(--muted)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                router.push('/residency');
              }}
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Residency Rules
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !formData.name.trim()}
              className="flex-1 px-4 py-2 text-sm font-medium bg-[color:var(--brand)] text-white rounded-lg hover:bg-[color:var(--brand-600)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Saving...' : (editingUser ? 'Update User' : 'Create User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function UserSwitcher() {
  const { currentUser, setCurrentUser, users } = useUser();
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const handleUserChange = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
    }
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setShowUserModal(true);
  };

  const handleEditUser = () => {
    setEditingUser(currentUser);
    setShowUserModal(true);
  };

  const handleCloseModal = () => {
    setShowUserModal(false);
    setEditingUser(null);
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="flex items-center gap-3">
      {/* User Switcher Dropdown */}
      <div className="relative">
        <select
          value={currentUser.id}
          onChange={(e) => handleUserChange(e.target.value)}
          className="appearance-none bg-[color:var(--card)] border border-[color:var(--muted)] rounded-lg px-3 py-2 pr-8 text-sm font-medium text-[color:var(--fg)] cursor-pointer hover:border-[color:var(--muted-foreground)] transition-colors"
        >
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg className="w-4 h-4 text-[color:var(--muted-foreground)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Edit Profile Button */}
      <button
        onClick={handleEditUser}
        className="px-3 py-2 text-sm font-medium border border-[color:var(--muted)] rounded-lg text-[color:var(--fg)] hover:bg-[color:var(--muted)] transition-colors"
        title="Edit user profile"
      >
        ✏️ Edit Profile
      </button>

      {/* Add User Button */}
      <button
        onClick={handleAddUser}
        className="px-3 py-2 text-sm font-medium bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors"
      >
        + Add User
      </button>

      {/* Simple User Manager Modal */}
      {showUserModal && (
        <SimpleUserManager
          onClose={handleCloseModal}
          editingUser={editingUser}
        />
      )}
    </div>
  );
}
