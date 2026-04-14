'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function RaiseHandBtn({ project, currentUserId, currentUsername }: {
    project: any, currentUserId: string, currentUsername: string
}) {
    const supabase = createClient()
    const [status, setStatus] = useState<'idle' | 'pending' | 'accepted' | 'declined'>('idle')
    const [loading, setLoading] = useState(false)

    async function raiseHand() {
        if (!currentUserId || loading) return
        setLoading(true)

        // Insert collab request
        const { data: req, error } = await supabase
            .from('collab_requests')
            .upsert({
                project_id: project.id,
                requester_id: currentUserId,
                message: `@${currentUsername} wants to collaborate on your project!`,
                status: 'pending'
            }, { onConflict: 'project_id,requester_id' })
            .select()
            .single()

        if (!error) {
            // Notify the project owner
            await supabase.from('notifications').insert({
                user_id: project.user_id,
                type: 'collab_request',
                title: 'New collaboration request',
                body: `@${currentUsername} raised their hand on "${project.title}"`,
                data: {
                    project_id: project.id,
                    project_title: project.title,
                    requester_id: currentUserId,
                    requester_username: currentUsername,
                    request_id: req?.id
                }
            })
            setStatus('pending')
        }
        setLoading(false)
    }

    if (status === 'pending') return (
        <span className="flex items-center gap-1.5 text-sm text-yellow-600 font-medium">
            ✋ Request sent
        </span>
    )
    if (status === 'accepted') return (
        <span className="flex items-center gap-1.5 text-sm text-brand-green font-medium">
            ✓ Accepted!
        </span>
    )

    return (
        <button onClick={raiseHand} disabled={loading}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-green transition-colors disabled:opacity-50">
            ✋ {loading ? 'Sending...' : 'Raise hand'}
        </button>
    )
}