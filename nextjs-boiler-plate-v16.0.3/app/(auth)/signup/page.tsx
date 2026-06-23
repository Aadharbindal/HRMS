'use client';

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signup } from "../../../lib/auth/authService";
import { useSession } from "../../../context/SessionContext";

export default function SignupPage() {
	const router = useRouter();
	const { signup } = useSession();
	const [formData, setFormData] = useState({
		firstName: "",
		lastName: "",
		email: "",
		password: "",
		role: "Employee",
	});
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		setLoading(true);
		try {
			await signup(formData);
			router.replace("/");
		} catch (err: any) {
			setError(err?.message || "Registration failed");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center p-4 bg-[var(--background)]">
			<form onSubmit={onSubmit} className="w-full max-w-sm rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-secondary)] p-8 shadow-xl space-y-5">
				<div>
					<h1 className="text-2xl font-extrabold text-[var(--foreground)]" style={{ fontFamily: 'var(--font-serif)' }}>Join Sync.</h1>
					<p className="text-sm text-[var(--color-muted-foreground)] mt-1">Create your account to get started.</p>
				</div>
				
				<div className="grid grid-cols-2 gap-4">
					<div className="space-y-1.5">
						<label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">First Name</label>
						<input
							type="text"
							name="firstName"
							value={formData.firstName}
							onChange={handleChange}
							required
							className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--background)] px-4 py-2.5 text-sm transition-colors focus:border-[var(--color-primary)] focus:outline-none"
							placeholder="John"
						/>
					</div>
					<div className="space-y-1.5">
						<label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">Last Name</label>
						<input
							type="text"
							name="lastName"
							value={formData.lastName}
							onChange={handleChange}
							required
							className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--background)] px-4 py-2.5 text-sm transition-colors focus:border-[var(--color-primary)] focus:outline-none"
							placeholder="Doe"
						/>
					</div>
				</div>

				<div className="space-y-1.5">
					<label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">Email</label>
					<input
						type="email"
						name="email"
						value={formData.email}
						onChange={handleChange}
						required
						className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--background)] px-4 py-2.5 text-sm transition-colors focus:border-[var(--color-primary)] focus:outline-none"
						placeholder="you@example.com"
					/>
				</div>
				
				<div className="space-y-1.5">
					<label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">Password</label>
					<input
						type="password"
						name="password"
						value={formData.password}
						onChange={handleChange}
						required
						className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--background)] px-4 py-2.5 text-sm transition-colors focus:border-[var(--color-primary)] focus:outline-none"
						placeholder="••••••••"
					/>
				</div>

				<div className="space-y-1.5">
					<label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">Role</label>
					<select
						name="role"
						value={formData.role}
						onChange={handleChange}
						className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--background)] px-4 py-2.5 text-sm transition-colors focus:border-[var(--color-primary)] focus:outline-none"
					>
						<option value="Employee">Employee</option>
						<option value="Manager">Manager</option>
						<option value="HR">HR</option>
						<option value="Admin">Admin</option>
					</select>
				</div>

				{error ? <p className="text-sm text-red-600 font-medium bg-red-50 p-3 rounded-xl">{error}</p> : null}
				
				<button
					type="submit"
					disabled={loading}
					className="w-full rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-bold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary)]/90 disabled:opacity-60 transition-all shadow-md"
				>
					{loading ? "Creating account..." : "Sign up"}
				</button>

				<p className="text-center text-sm text-[var(--color-muted-foreground)] pt-2">
					Already have an account?{" "}
					<Link href="/login" className="font-bold text-[var(--color-primary)] hover:underline">
						Sign in
					</Link>
				</p>
			</form>
		</div>
	);
}
