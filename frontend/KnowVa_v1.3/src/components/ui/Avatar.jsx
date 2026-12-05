// User avatar circle (shows profile image or initials fallback)
import React from 'react';

// Renders a user’s profile photo if available, falling back to their uppercase first initial.
export default function Avatar({ name = '', src = '', className = '' }) {
  return (
    <span className={'avatar ' + className}>
      {
        src ? <img src={src} alt={name + ' profile photo'} className="avatar-photo" /> : String(name).charAt(0).toUpperCase()
      }

    </span>
  )
}
