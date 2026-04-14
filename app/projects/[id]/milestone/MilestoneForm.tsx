'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function MilestoneForm({ projectId, userId }: { projectId: string, userId: string }) {
    const supabase = createClient()
    const router = useRouter()
    const [form, setForm] = useState({ title: '', description: '' })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')



    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!form.title.trim()) return
        setSaving(true)
        setError('')

        const { error } = await supabase.from('milestones').insert({
            project_id: projectId,
            user_id: userId,
            title: form.title.trim(),
            description: form.description.trim() || null,
        })

        if (error) {
            setError(error.message)
            setSaving(false)
        } else {
            router.push(`/projects/${projectId}`)
            router.refresh()
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="block text-sm font-medium mb-2">
                    Milestone title <span className="text-red-400">*</span>
                </label>
                <input
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                    placeholder="e.g. MVP launched, Auth working, First user signup"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-medium mb-2">
                    Details <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <textarea
                    rows={4}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-green"
                    placeholder="What did you build? What did you learn?"
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                />
            </div>
            {error && (
                <p className="text-sm text-red-500 bg-red-50 rounded-lg px-4 py-3">{error}</p>
            )}
            <button
                type="submit"
                disabled={saving || !form.title.trim()}
                className="w-full bg-brand-green text-white py-3 rounded-lg font-medium hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {saving ? 'Saving...' : 'Log milestone'}
            </button>
        </form>
    )
}
