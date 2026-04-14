'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Notification {
    id: string
    user_id: string
    type: 'collab_request' | 'collab_accepted' | 'collab_declined'
    title: string
    body: string
    is_read: boolean
    created_at: string
    data: {
        request_id?: string
        project_id?: string
        project_title?: string
        requester_id?: string
    }
}

export default function NotificationsPage() {
    const supabase = createClient()
    const [notifs, setNotifs] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            setLoading(true)
            // 1. Get current session
            const { data: { user }, error: authError } = await supabase.auth.getUser()

            if (authError || !user) {
                console.error("Auth error:", authError)
                setLoading(false)
                return
            }

            // 2. Fetch notifications for THIS user
            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            if (error) {
                console.error("Fetch error:", error.message)
            } else {
                setNotifs((data as Notification[]) || [])

                // 3. Mark all as read immediately after loading
                if (data && data.length > 0) {
                    await supabase
                        .from('notifications')
                        .update({ is_read: true })
                        .eq('user_id', user.id)
                        .eq('is_read', false)
                }
            }
            setLoading(false)
        }
        load()
    }, [supabase])

    async function handleResponse(notif: Notification, accept: boolean) {
        const { request_id, project_id, project_title, requester_id } = notif.data
        if (!request_id || !requester_id) return

        // Update the request status
        const { error: updateError } = await supabase.from('collab_requests')
            .update({ status: accept ? 'accepted' : 'declined' })
            .eq('id', request_id)

        if (updateError) {
            alert("Error updating request")
            return
        }

        // Notify the requester
        await supabase.from('notifications').insert({
            user_id: requester_id,
            type: accept ? 'collab_accepted' : 'collab_declined',
            title: accept ? 'Request Accepted!' : 'Request Declined',
            body: accept
                ? `You are now a collaborator on "${project_title}".`
                : `Your request for "${project_title}" was declined.`,
            data: { project_id }
        })

        // Remove from current view
        setNotifs(prev => prev.filter(n => n.id !== notif.id))
    }

    if (loading) return (
        <div className="max-w-2xl mx-auto py-12 px-4 text-center text-gray-400">
            Loading your alerts...
        </div>
    )

    return (
        <main className="max-w-2xl mx-auto py-12 px-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-8">Alerts</h1>

            <div className="space-y-4">
                {notifs.map((n) => (
                    <div key={n.id} className={`p-5 rounded-2xl border transition-all ${n.is_read ? 'bg-white border-gray-100' : 'bg-brand-light/20 border-brand-green/30 shadow-sm'}`}>
                        <div className="flex justify-between items-start gap-4">
                            <div>
                                <h3 className="font-bold text-gray-900 text-sm mb-1">{n.title}</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">{n.body}</p>
                                <p className="text-[10px] text-gray-400 mt-2 uppercase font-bold tracking-wider">
                                    {new Date(n.created_at).toLocaleDateString()}
                                </p>
                            </div>

                            {n.type === 'collab_request' && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleResponse(n, true)}
                                        className="bg-brand-green text-white text-xs px-4 py-2 rounded-lg font-bold hover:bg-brand-dark transition-colors"
                                    >
                                        Accept
                                    </button>
                                    <button
                                        onClick={() => handleResponse(n, false)}
                                        className="bg-white border border-red-100 text-red-500 text-xs px-4 py-2 rounded-lg font-bold hover:bg-red-50 transition-colors"
                                    >
                                        Decline
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {notifs.length === 0 && (
                    <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                        <p className="text-gray-400 text-sm">No notifications yet. Build something and they will come!</p>
                    </div>
                )}
            </div>
        </main>
    )
}