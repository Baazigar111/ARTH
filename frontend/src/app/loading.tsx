"use client";

import { Icon } from "@/components/Icon";

export default function Loading() {
  return (
    <div className="flex h-64 items-center justify-center">
      <Icon name="spinner" className="w-8 h-8 text-indigo-600 text-3xl animate-spin" />
    </div>
  );
}
