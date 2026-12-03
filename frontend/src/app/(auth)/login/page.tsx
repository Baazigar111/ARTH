"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/components/Icon";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await authService.login({ email, password });
      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: res.data.access_token }),
      });
      document.cookie = `token=${res.data.access_token}; path=/; max-age=86400`;
      await refreshUser();
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white px-6 py-7 rounded-lg border border-zinc-200 shadow-sm">
      <div className="mb-6">
        <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">Sign in to your account</h1>
        <p className="text-xs text-zinc-500 mt-1">Enter your credentials to access your workspace</p>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md flex items-center gap-2">
          <Icon name="alert" className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1.5">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
            placeholder="name@company.com"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1.5">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
            placeholder="Enter password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-9 mt-2 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-md text-sm transition-colors flex items-center justify-center disabled:opacity-50"
        >
          {loading ? <Icon name="spinner" className="w-4 h-4" /> : "Continue"}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-zinc-100 text-center">
        <p className="text-xs text-zinc-500">
          New to ARTH?{" "}
          <button
            type="button"
            onClick={() => router.push("/register")}
            className="font-medium text-zinc-900 hover:underline"
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
}
