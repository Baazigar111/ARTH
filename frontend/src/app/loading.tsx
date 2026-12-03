"use client";

import { Icon } from "@/components/Icon";

export default function Loading() {
  return (
    <div className="flex h-64 items-center justify-center">
      <Icon name="spinner" className="w-6 h-6 text-zinc-600" />
    </div>
  );
}
