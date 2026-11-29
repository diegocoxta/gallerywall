import { useEffect, useState } from 'react';

const STORAGE_KEY = 'gallerywall:preferences';

export type PreferencesType = {
  align: boolean;
  grid: boolean;
  measures: boolean;
};

const DEFAULT_PREFERENCES: PreferencesType = { align: true, grid: true, measures: true };

function loadPreferences(): PreferencesType {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) } : DEFAULT_PREFERENCES;
  } catch (_error) {
    return DEFAULT_PREFERENCES;
  }
}

export default function usePreferences() {
  const [preferences, setPreferences] = useState(loadPreferences);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch (_error) {
      // Preferences are a convenience; losing them is fine.
    }
  }, [preferences]);

  function toggle(key: keyof PreferencesType) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  }

  return { preferences, toggle };
}
