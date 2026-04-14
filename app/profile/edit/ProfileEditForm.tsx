'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface Profile {
    id: string;
    username: string;
    full_name: string | null;
    bio: string | null;
    github_url: string | null;
    avatar_url: string | null;
}

export default function ProfileEditForm({ profile }: { profile: Profile }) {
    const supabase = createClient()
    const router = useRouter()
    const [form, setForm] = useState({ ...profile })
    const [status, setStatus] = useState({ saving: false, error: '' })

    const updateField = (field: keyof Profile, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }))
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        setStatus({ saving: true, error: '' })

        const { error: err } = await supabase
            .from('profiles')
            .update({
                ...form,
                username: form.username.trim().toLowerCase().replace(/\s/g, ''),
                updated_at: new Date().toISOString()
            })
            .eq('id', profile.id)

        if (err) {
            setStatus({
                saving: false,
                error: err.message.includes('unique') ? 'Username taken.' : err.message
            })
        } else {
            router.refresh()
            router.push(`/profile/${form.username}`)
        }
    }

    return (
        <form onSubmit={handleSave} className="max-w-md mx-auto space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                <div className="w-16 h-16 rounded-full bg-brand-light border-2 border-brand-green flex items-center justify-center overflow-hidden">
                    {form.avatar_url ? <Image src={form.avatar_url} alt="Profile" width={40} height={40} className="rounded-full" /> : <span className="font-bold">?</span>}
                </div>
                <div className="flex-1 text-sm">
                    <label className="block font-medium">Avatar URL</label>
                    <input className="w-full mt-1 bg-transparent border-b border-gray-300 outline-none"
                        value={form.avatar_url || ''} onChange={e => updateField('avatar_url', e.target.value)} />
                </div>
            </div>

            <div className="space-y-4">
                <Input label="Username" value={form.username} onChange={v => updateField('username', v)} required />
                <Input label="Full Name" value={form.full_name || ''} onChange={v => updateField('full_name', v)} />

                <div>
                    <label className="block text-sm font-medium mb-1">Bio</label>
                    <textarea className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-green outline-none"
                        rows={3} value={form.bio || ''} onChange={e => updateField('bio', e.target.value)} />
                </div>
            </div>

            {status.error && <p className="text-sm text-red-500">{status.error}</p>}

            <button disabled={status.saving} className="w-full bg-brand-green text-white py-3 rounded-xl font-bold hover:bg-brand-dark transition-colors disabled:opacity-50">
                {status.saving ? 'Saving...' : 'Save Profile'}
            </button>
        </form>
    )
}

function Input({ label, value, onChange, required = false }: { label: string, value: string, onChange: (v: string) => void, required?: boolean }) {
    return (
        <div>
            <label className="block text-sm font-medium mb-1">{label} {required && '*'}</label>
            <input required={required} value={value} onChange={e => onChange(e.target.value)}
                className="w-full border rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-brand-green outline-none" />
        </div>
    )
}