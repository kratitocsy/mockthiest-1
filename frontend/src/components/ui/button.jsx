import React from "react";

export function Button({ className = "", children, ...props }) {
  return (
    <button
      className={`px-3 py-2 rounded-2xl shadow-sm border border-gray-200 hover:shadow transition ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
