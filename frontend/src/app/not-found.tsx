import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <Icon name="question" className="w-16 h-16 text-gray-300 mb-4 text-5xl" />
      <h2 className="text-2xl font-bold text-gray-900">Page Not Found</h2>
      <p className="text-sm text-gray-500 mt-2 max-w-sm">
        The resource or page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
