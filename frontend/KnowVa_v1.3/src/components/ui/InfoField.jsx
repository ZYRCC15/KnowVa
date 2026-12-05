// Read-only label + value metadata display item
import React from 'react';

// Displays a labeled read-only metadata field with a "Not provided" fallback when empty.
export default function InfoField({ label, value }) {
  return <div className="info-field"><small>{label}</small> <div>{value || 'Not provided'}</div></div>
}
