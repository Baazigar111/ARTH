"use client";

import { useEffect } from "react";
import { Icon } from "@/components/Icon";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6">
      <Icon name="alert" className="w-8 h-8 text-rose-600 mb-3" />
      <h2 className="text-base font-semibold text-zinc-900">Something went wrong</h2>
      <p className="text-xs text-zinc-500 mt-1.5 max-w-sm">
        An unexpected error occurred while rendering this view.
      </p>
      <button
        onClick={() => reset()}
        className="mt-5 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-md transition-colors"
      >
        Retry
      </button>
    </div>
  );
}
