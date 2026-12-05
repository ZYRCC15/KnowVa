// Environment flags (Demo vs. Production backend mode)
export const IS_DEMO = import.meta.env.VITE_KNOWVA_MODE !== 'production';
// Base URL prefix for backend API requests (defaults to "/api").
export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
