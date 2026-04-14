'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const STAGES = ['idea', 'building', 'beta', 'completed']
const SUPPORT = ['frontend', 'backend', 'design', 'marketing', 'funding', 'testing', 'mentorship']

interface ProjectData {
    id: string
    title: string
    description: string
    tech_stack: string[]
    stage: string
    support_needed: string[]
    is_completed: boolean
    completed_at?: string
}

export default function EditProjectForm({ project, isOwner }: { project: ProjectData, isOwner: boolean }) {
    const supabase = createClient()
    const router = useRouter()
    const [loading, setLoading] = useState({ saving: false, deleting: false })

    const [form, setForm] = useState({
        ...project,
        tech_stack_str: (project.tech_stack || []).join(', ')
    })

    const toggleSupport = (opt: string) => {
        const current = form.support_needed || []
        setForm({ ...form, support_needed: current.includes(opt) ? current.filter(s => s !== opt) : [...current, opt] })
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        setLoading(prev => ({ ...prev, saving: true }))

        // Create a clean object for Supabase without the temporary string field
        const { tech_stack_str, ...updateData } = form;

        const { error } = await supabase.from('projects').update({
            ...updateData,
            tech_stack: tech_stack_str.split(',').map(s => s.trim()).filter(Boolean),
            is_completed: form.stage === 'completed',
            completed_at: form.stage === 'completed' && !project.is_completed ? new Date().toISOString() : project.completed_at,
            updated_at: new Date().toISOString()
        }).eq('id', project.id)

        if (error) {
            alert(error.message)
            setLoading(prev => ({ ...prev, saving: false }))
        } else {
            router.refresh()
            router.push(`/projects/${project.id}`)
        }
    }

    async function handleDelete() {
        if (!confirm('Delete permanently?')) return
        setLoading(prev => ({ ...prev, deleting: true }))
        await supabase.from('projects').delete().eq('id', project.id)
        router.push('/feed')
    }

    return (
        <main className="max-w-2xl mx-auto px-4 py-12">
            <div className="flex justify-between mb-8">
                <h1 className="text-2xl font-bold">Edit project</h1>
                <button onClick={() => router.back()} className="text-sm text-gray-400">← Cancel</button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                <Input
                    label="Project title"
                    value={form.title}
                    onTextChange={v => setForm({ ...form, title: v })}
                    required
                />

                <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <textarea
                        className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-brand-green outline-none"
                        rows={4}
                        value={form.description}
                        onChange={e => setForm({ ...form, description: e.target.value })}
                        required
                    />
                </div>

                <Input
                    label="Tech stack (comma separated)"
                    value={form.tech_stack_str}
                    onTextChange={v => setForm({ ...form, tech_stack_str: v })}
                />

                <Selection label="Stage" items={STAGES} active={form.stage} onClick={v => setForm({ ...form, stage: v })} />

                <Selection label="Support needed" items={SUPPORT} active={form.support_needed} onClick={toggleSupport} isMulti />

                <div className="flex gap-3 pt-4">
                    <button
                        type="submit"
                        disabled={loading.saving}
                        className="flex-1 bg-brand-green text-white py-3 rounded-lg font-medium disabled:opacity-50 hover:bg-brand-dark transition-colors"
                    >
                        {loading.saving ? 'Saving...' : 'Save changes'}
                    </button>
                    {isOwner && (
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={loading.deleting}
                            className="px-6 border border-red-200 text-red-500 rounded-lg text-sm hover:bg-red-50 transition-colors"
                        >
                            {loading.deleting ? '...' : 'Delete'}
                        </button>
                    )}
                </div>
            </form>
        </main>
    )
}

// --- Helpers with explicit types to stop redlining ---

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    onTextChange: (value: string) => void;
}

const Input = ({ label, onTextChange, ...props }: InputProps) => (
    <div>
        <label className="block text-sm font-medium mb-2">{label}</label>
        <input
            className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-brand-green outline-none"
            {...props}
            onChange={e => onTextChange(e.target.value)}
        />
    </div>
)

interface SelectionProps {
    label: string;
    items: string[];
    active: string | string[];
    onClick: (value: string) => void;
    isMulti?: boolean;
}

const Selection = ({ label, items, active, onClick, isMulti }: SelectionProps) => (
    <div>
        <label className="block text-sm font-medium mb-2">{label}</label>
        <div className="flex gap-2 flex-wrap">
            {items.map((item) => {
                const isSelected = isMulti
                    ? (active as string[]).includes(item)
                    : active === item;

                return (
                    <button
                        type="button"
                        key={item}
                        onClick={() => onClick(item)}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-all ${isSelected
                                ? 'bg-brand-green text-white border-brand-green shadow-sm'
                                : 'border-gray-200 text-gray-500 hover:border-gray-400'
                            }`}
                    >
                        {item.charAt(0).toUpperCase() + item.slice(1)}
                    </button>
                )
            })}
        </div>
    </div>
)