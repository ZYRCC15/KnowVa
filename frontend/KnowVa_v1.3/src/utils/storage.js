// Safe localStorage reader for demo mode
export const load = (key, fallback) => {
  try {
    let v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
};
