'use client';

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "../../../context/SessionContext";

export default function LoginPage() {
	return (
		<Suspense fallback={<div className="p-6 text-center">Loading…</div>}>
			<LoginForm />
		</Suspense>
	);
}

function LoginForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { login } = useSession();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		setLoading(true);
		try {
			await login({ email, password });
			const next = searchParams.get("next") || "/";
			router.replace(next);
		} catch (err: any) {
			setError(err?.message || "Login failed");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center p-4 bg-[var(--background)]">
			<form onSubmit={onSubmit} className="w-full max-w-sm rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-secondary)] p-8 shadow-xl space-y-5">
				<div>
					<h1 className="text-2xl font-extrabold text-[var(--foreground)]" style={{ fontFamily: 'var(--font-serif)' }}>Welcome back.</h1>
					<p className="text-sm text-[var(--color-muted-foreground)] mt-1">Sign in to continue to Sync.</p>
				</div>
				
				<div className="space-y-1.5">
					<label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">Email</label>
					<input
						type="email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						required
						className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--background)] px-4 py-2.5 text-sm transition-colors focus:border-[var(--color-primary)] focus:outline-none"
						placeholder="you@example.com"
					/>
				</div>
				
				<div className="space-y-1.5">
					<label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">Password</label>
					<input
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						required
						className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--background)] px-4 py-2.5 text-sm transition-colors focus:border-[var(--color-primary)] focus:outline-none"
						placeholder="••••••••"
					/>
				</div>

				{error ? <p className="text-sm text-red-600 font-medium bg-red-50 p-3 rounded-xl">{error}</p> : null}
				
				<button
					type="submit"
					disabled={loading}
					className="w-full rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-bold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary)]/90 disabled:opacity-60 transition-all shadow-md"
				>
					{loading ? "Signing in..." : "Sign in"}
				</button>

				<p className="text-center text-sm text-[var(--color-muted-foreground)] pt-2">
					Don't have an account?{" "}
					<Link href="/signup" className="font-bold text-[var(--color-primary)] hover:underline">
						Sign up
					</Link>
				</p>
			</form>
		</div>
	);
}


