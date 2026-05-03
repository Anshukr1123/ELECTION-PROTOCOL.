import { useState, useEffect } from 'react';

const LOW_DATA_KEY = 'election_guide_low_data';

export function useDataMode() {
  const [isLowData, setIsLowData] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOW_DATA_KEY);
    if (saved !== null) return JSON.parse(saved);
    
    // Auto-detect slow network
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    if (connection) {
      if (connection.saveData || ['slow-2g', '2g'].includes(connection.effectiveType)) {
        return true;
      }
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem(LOW_DATA_KEY, JSON.stringify(isLowData));
    
    // Apply global classes for text-only mode
    if (isLowData) {
      document.body.classList.add('low-data-mode');
    } else {
      document.body.classList.remove('low-data-mode');
    }
  }, [isLowData]);

  return { isLowData, setIsLowData };
}
