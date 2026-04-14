'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false })
const STAGES = ['idea', 'building', 'beta', 'completed']
const SUPPORT_OPTIONS = ['frontend', 'backend', 'design', 'marketing', 'funding', 'testing', 'mentorship']

export default function NewProjectPage() {
    const supabase = createClient()
    const router = useRouter()
    const [form, setForm] = useState({
        title: '', description: '', tech_stack: '', stage: 'idea',
        support_needed: [] as string[], repo_url: ''
    })

    function toggleSupport(item: string) {
        setForm(f => ({
            ...f,
            support_needed: f.support_needed.includes(item)
                ? f.support_needed.filter(s => s !== item)
                : [...f.support_needed, item]
        }))
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return router.push('/auth/login')

        const { error } = await supabase.from('projects').insert({
            user_id: user.id,
            title: form.title,
            description: form.description,
            tech_stack: form.tech_stack.split(',').map(s => s.trim()).filter(Boolean),
            stage: form.stage,
            support_needed: form.support_needed,
            repo_url: form.repo_url || null,
        })
        if (!error) router.push('/feed')
    }

    return (
        <main className="max-w-2xl mx-auto px-4 py-12">
            {/* FIXED: &apos; for apostrophe */}
            <h1 className="text-2xl font-bold mb-8">Share what you&apos;re building</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium mb-2">Project title</label>
                    <input className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm"
                        value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <MDEditor
                        value={form.description}
                        onChange={val => setForm({ ...form, description: val || '' })}
                        preview="edit"
                        height={200}
                        data-color-mode="light"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-2">Tech stack (comma separated)</label>
                    <input className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm"
                        placeholder="React, Node.js, PostgreSQL"
                        value={form.tech_stack} onChange={e => setForm({ ...form, tech_stack: e.target.value })} />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-2">Stage</label>
                    <div className="flex gap-2 flex-wrap">
                        {STAGES.map(s => (
                            <button type="button" key={s}
                                onClick={() => setForm({ ...form, stage: s })}
                                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${form.stage === s
                                    ? 'bg-brand-green text-white border-brand-green'
                                    : 'border-gray-200 text-gray-600 hover:border-brand-green'
                                    }`}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-2">Support needed</label>
                    <div className="flex gap-2 flex-wrap">
                        {SUPPORT_OPTIONS.map(opt => (
                            <button type="button" key={opt}
                                onClick={() => toggleSupport(opt)}
                                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${form.support_needed.includes(opt)
                                    ? 'bg-brand-light text-brand-dark border-brand-green'
                                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                                    }`}>
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-2">Repo URL (optional)</label>
                    <input className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm"
                        placeholder="https://github.com/..."
                        value={form.repo_url} onChange={e => setForm({ ...form, repo_url: e.target.value })} />
                </div>
                <button type="submit"
                    className="w-full bg-brand-green text-white rounded-lg py-3 font-medium hover:bg-brand-dark transition-colors">
                    Post to feed
                </button>
            </form>
        </main>
    )
}