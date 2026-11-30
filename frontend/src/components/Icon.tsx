import React from "react";

export const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "w-4 h-4" }) => {
  return (
    <span className={`inline-flex items-center justify-center font-bold text-xs select-none ${className}`}>
      {name === "dashboard" && "⊞"}
      {name === "projects" && "📁"}
      {name === "tasks" && "✓"}
      {name === "logout" && "➔"}
      {name === "plus" && "+"}
      {name === "users" && "👥"}
      {name === "todo" && "📋"}
      {name === "clock" && "⏳"}
      {name === "check" && "✔"}
      {name === "alert" && "⚠"}
      {name === "arrow-right" && "→"}
      {name === "arrow-left" && "←"}
      {name === "search" && "🔍"}
      {name === "filter" && "☵"}
      {name === "edit" && "✎"}
      {name === "trash" && "🗑"}
      {name === "calendar" && "📅"}
      {name === "user" && "👤"}
      {name === "user-plus" && "+👤"}
      {name === "user-minus" && "-👤"}
      {name === "spinner" && "↻"}
      {name === "close" && "✕"}
      {name === "question" && "?"}
    </span>
  );
};
