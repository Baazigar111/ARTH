import React from "react";

export const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "w-4 h-4" }) => {
  const base = `inline-block shrink-0 ${className}`;

  switch (name) {
    case "dashboard":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="6" height="6" rx="1" />
          <rect x="11" y="3" width="6" height="6" rx="1" />
          <rect x="3" y="11" width="6" height="6" rx="1" />
          <rect x="11" y="11" width="6" height="6" rx="1" />
        </svg>
      );
    case "projects":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 5.5A1.5 1.5 0 014.5 4h3.38a1.5 1.5 0 011.06.44l1.12 1.12a1.5 1.5 0 001.06.44H15.5A1.5 1.5 0 0117 7.5v7A1.5 1.5 0 0115.5 16h-11A1.5 1.5 0 013 14.5v-9z" />
        </svg>
      );
    case "tasks":
    case "todo":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="3.5" width="13" height="13" rx="2" />
          <path d="M7 10l2 2 4-4" />
        </svg>
      );
    case "logout":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.5 16.5H4.5a1.5 1.5 0 01-1.5-1.5V5a1.5 1.5 0 011.5-1.5h3" />
          <path d="M12.5 13.5L16 10l-3.5-3.5" />
          <path d="M16 10H7.5" />
        </svg>
      );
    case "plus":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M10 4.5v11M4.5 10h11" />
        </svg>
      );
    case "users":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7.5" cy="6.5" r="2.5" />
          <path d="M3 16c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4" />
          <circle cx="13.5" cy="7.5" r="2" />
          <path d="M13.5 12c2 0 3.5 1.2 3.5 3.5" />
        </svg>
      );
    case "clock":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="10" r="6.5" />
          <path d="M10 6.5v3.8l2.5 1.5" />
        </svg>
      );
    case "check":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 10.5l3.5 3.5 7.5-8" />
        </svg>
      );
    case "alert":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="10" r="7" />
          <path d="M10 6.5v4.5M10 13.5h.01" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 10h11M11 5.5L15.5 10 11 14.5" />
        </svg>
      );
    case "arrow-left":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15.5 10h-11M9 5.5L4.5 10 9 14.5" />
        </svg>
      );
    case "search":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="9" r="5" />
          <path d="M13 13l3.5 3.5" />
        </svg>
      );
    case "filter":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 5.5h13M6 10h8M8.5 14.5h3" />
        </svg>
      );
    case "edit":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z" />
        </svg>
      );
    case "trash":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 5.5h11M8 5.5V4h4v1.5M6 5.5v10a1 1 0 001 1h6a1 1 0 001-1v-10" />
        </svg>
      );
    case "calendar":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="4.5" width="13" height="12" rx="1.5" />
          <path d="M3.5 8.5h13M7 3v3M13 3v3" />
        </svg>
      );
    case "user":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="6.5" r="3" />
          <path d="M4.5 16.5c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" />
        </svg>
      );
    case "user-plus":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="6.5" r="2.5" />
          <path d="M3 16c0-2.5 2.2-4 5-4s5 1.5 5 4M15.5 7v4M13.5 9h4" />
        </svg>
      );
    case "user-minus":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="6.5" r="2.5" />
          <path d="M3 16c0-2.5 2.2-4 5-4s5 1.5 5 4M13.5 9h4" />
        </svg>
      );
    case "menu":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />
        </svg>
      );
    case "spinner":
      return (
        <svg className={`${base} animate-spin`} viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
          <path d="M17 10a7 7 0 00-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "close":
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      );
    case "question":
    default:
      return (
        <svg className={base} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10" cy="10" r="7" />
          <path d="M8 8a2 2 0 113.5 1.4c-.7.6-1.5 1-1.5 2.1M10 14h.01" />
        </svg>
      );
  }
};
