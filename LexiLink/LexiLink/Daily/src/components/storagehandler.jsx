import { useEffect } from 'react';

export function StorageHandler(callback) {
  useEffect(() => {
    const STORAGE_KEY = 'lastRunDate';
    const today = new Date().toDateString();         // Format "Mon May 12 2025"
    const lastRun = localStorage.getItem(STORAGE_KEY);

    if (lastRun !== today) {
      // First load for today
      callback();
      localStorage.clear();

      // Remember that we ran today
      localStorage.setItem(STORAGE_KEY, today);
    }
  }, []); // empty deps => runs once on mount
}

export default StorageHandler;