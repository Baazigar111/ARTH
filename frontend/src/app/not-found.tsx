import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <Icon name="question" className="w-9 h-9 text-zinc-400 mb-3" />
      <h2 className="text-base font-semibold text-zinc-900">Page not found</h2>
      <p className="text-xs text-zinc-500 mt-1.5 max-w-sm">
        The resource you requested does not exist or has been removed.
      </p>
      <Link
        href="/dashboard"
        className="mt-5 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-md transition-colors"
      >
        Back to overview
      </Link>
    </div>
  );
}
