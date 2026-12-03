export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="w-7 h-7 rounded-md bg-zinc-900 flex items-center justify-center text-white text-xs font-semibold">
            A
          </span>
          <span className="font-semibold text-base text-zinc-900 tracking-tight">ARTH</span>
        </div>
        {children}
      </div>
    </div>
  );
}
