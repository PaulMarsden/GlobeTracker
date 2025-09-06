'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email?: string;
  createdAt: string;
}

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  users: User[];
  refreshUsers: () => Promise<void>;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
        
        // If no current user is set, set the first user as default
        if (!currentUser && data.users && data.users.length > 0) {
          setCurrentUser(data.users[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  // Initialize users and current user on mount
  useEffect(() => {
    const initializeUsers = async () => {
      try {
        // Check if we have users in the database
        const response = await fetch('/api/users');
        if (response.ok) {
          const data = await response.json();
          const fetchedUsers = data.users || [];
          
          if (fetchedUsers.length === 0) {
            // No users exist, create default "Me" user
            const createResponse = await fetch('/api/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: 'Me' }),
            });
            
            if (createResponse.ok) {
              const newUser = await createResponse.json();
              setUsers([newUser.user]);
              setCurrentUser(newUser.user);
              localStorage.setItem('tl.currentUserId', newUser.user.id);
            }
          } else {
            setUsers(fetchedUsers);
            
            // Try to restore last selected user from localStorage
            const lastUserId = localStorage.getItem('tl.currentUserId');
            if (lastUserId) {
              const lastUser = fetchedUsers.find((u: User) => u.id === lastUserId);
              if (lastUser) {
                setCurrentUser(lastUser);
              } else {
                // Last user no longer exists, default to first user
                setCurrentUser(fetchedUsers[0]);
                localStorage.setItem('tl.currentUserId', fetchedUsers[0].id);
              }
            } else {
              // No last user, default to first user
              setCurrentUser(fetchedUsers[0]);
              localStorage.setItem('tl.currentUserId', fetchedUsers[0].id);
            }
          }
        }
      } catch (error) {
        console.error('Error initializing users:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeUsers();
  }, []);

  // Persist current user to localStorage when it changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('tl.currentUserId', currentUser.id);
    }
  }, [currentUser]);

  const value: UserContextType = {
    currentUser,
    setCurrentUser,
    users,
    refreshUsers,
    loading,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
