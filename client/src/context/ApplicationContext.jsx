import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ApplicationContext = createContext(null);

/**
 * Coordinates cross-page refreshes (e.g., Dashboard stats, Applications list,
 * and Calendar interviews) whenever a record is created, updated, or deleted.
 */
export const ApplicationProvider = ({ children }) => {
  const [dataVersion, setDataVersion] = useState(0);

  const notifyDataChanged = useCallback(() => {
    setDataVersion((prev) => prev + 1);
  }, []);

  const value = useMemo(
    () => ({ dataVersion, notifyDataChanged }),
    [dataVersion, notifyDataChanged]
  );

  return <ApplicationContext.Provider value={value}>{children}</ApplicationContext.Provider>;
};

export const useApplicationSync = () => {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error('useApplicationSync must be used within an ApplicationProvider');
  }
  return context;
};
