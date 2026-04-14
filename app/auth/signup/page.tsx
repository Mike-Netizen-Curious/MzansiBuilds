'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function SignupPage() {
    const supabase = createClient()
    const router = useRouter()
    const [form, setForm] = useState({ email: '', password: '', username: '', full_name: '' })
    const [error, setError] = useState('')

    async function handleSignup(e: React.FormEvent) {
        e.preventDefault()
        const { error } = await supabase.auth.signUp({
            email: form.email,
            password: form.password,
            options: {
                data: { username: form.username, full_name: form.full_name }
            }
        })
        if (error) return setError(error.message)
        router.push('/feed')
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-white px-4">
            <div className="w-full max-w-md">
                <h1 className="text-2xl font-bold text-brand-black mb-2">Join MzansiBuilds</h1>
                <p className="text-gray-500 mb-8">Build in public. Inspire others.</p>
                <form onSubmit={handleSignup} className="space-y-4">
                    <input
                        className="w-full border border-black rounded-lg px-4 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-brand-green"
                        placeholder="Full name" value={form.full_name}
                        onChange={e => setForm({ ...form, full_name: e.target.value })} required
                    />
                    <input
                        className="w-full border border-black rounded-lg px-4 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-brand-green"
                        placeholder="Username" value={form.username}
                        onChange={e => setForm({ ...form, username: e.target.value })} required
                    />
                    <input type="email"
                        className="w-full border border-black rounded-lg px-4 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-brand-green"
                        placeholder="Email" value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })} required
                    />
                    <input type="password"
                        className="w-full border border-black rounded-lg px-4 py-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-brand-green"
                        placeholder="Password" value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })} required
                    />
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button type="submit"
                        className="w-full bg-brand-green text-white rounded-lg py-3 font-medium hover:bg-brand-dark transition-colors">
                        Create account
                    </button>
                </form>
                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account? <a href="/auth/login" className="text-brand-green font-medium">Sign in</a>
                </p>
            </div>
        </main>
    )
}