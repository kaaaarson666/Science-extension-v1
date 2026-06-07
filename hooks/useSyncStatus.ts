import { useState, useEffect, useCallback, useRef } from 'react';

export type SyncStatusType = 'Synchronized' | 'Syncing' | 'Offline' | 'LocalOnly';

interface UseSyncStatusProps {
  userId: string;
  dataToSync?: any[];
}

export function useSyncStatus({ userId, dataToSync = [] }: UseSyncStatusProps) {
  const [status, setStatus] = useState<SyncStatusType>('Synchronized');
  const [lastSynced, setLastSynced] = useState<Date | null>(() => {
    const cached = localStorage.getItem(`last_synced_time_${userId}`);
    return cached ? new Date(cached) : new Date();
  });

  const [isOnline, setIsOnline] = useState<boolean>(() => 
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const prevDataStringRef = useRef<string>(JSON.stringify(dataToSync));

  // Determine standard base status
  const getBaseStatus = useCallback((): SyncStatusType => {
    if (!isOnline) return 'Offline';
    if (userId === 'guest' || userId.includes('@')) return 'LocalOnly';
    return 'Synchronized';
  }, [isOnline, userId]);

  // Handle forcing/simulating manual sync
  const syncNow = useCallback(async () => {
    if (!isOnline) {
      setStatus('Offline');
      return;
    }

    setStatus('Syncing');
    
    // Simulate real localStorage write + network roundtrip syncing latency
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const now = new Date();
    setLastSynced(now);
    localStorage.setItem(`last_synced_time_${userId}`, now.toISOString());
    
    setStatus(getBaseStatus());
  }, [isOnline, userId, getBaseStatus]);

  // Sync automatic check on online state change
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      // Automatically triggers re-sync when coming online
      setStatus('Syncing');
      setTimeout(() => {
        setLastSynced(new Date());
        setStatus(userId === 'guest' || userId.includes('@') ? 'LocalOnly' : 'Synchronized');
      }, 700);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setStatus('Offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [userId]);

  // Auto-trigger sync indicator when dataToSync dependencies change
  useEffect(() => {
    const currentDataString = JSON.stringify(dataToSync);
    if (currentDataString !== prevDataStringRef.current) {
      prevDataStringRef.current = currentDataString;
      
      if (!isOnline) {
        setStatus('Offline');
        return;
      }

      setStatus('Syncing');
      
      const timer = setTimeout(() => {
        const now = new Date();
        setLastSynced(now);
        localStorage.setItem(`last_synced_time_${userId}`, now.toISOString());
        setStatus(getBaseStatus());
      }, 900); // realistic db syncing simulation

      return () => clearTimeout(timer);
    }
  }, [dataToSync, isOnline, getBaseStatus, userId]);

  // Initial sync status alignment
  useEffect(() => {
    setStatus(getBaseStatus());
  }, [getBaseStatus]);

  return {
    status,
    lastSynced,
    isOnline,
    syncNow,
  };
}
