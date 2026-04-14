'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function NotificationBell({ userId }: { userId: string }) {
    const supabase = createClient()
    const [unreadCount, setUnreadCount] = useState(0)

    useEffect(() => {
        const fetchCount = async () => {
            const { count } = await supabase
                .from('notifications')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', userId)
                .eq('is_read', false)
            setUnreadCount(count || 0)
        }

        fetchCount()

        const channel = supabase
            .channel('realtime-notifs')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'notifications',
                filter: `user_id=eq.${userId}`
            }, () => fetchCount())
            .subscribe()

        return () => { supabase.removeChannel(channel) }
    }, [userId, supabase])

    return (
        <Link href="/notifications" className="hover:text-brand-green transition-colors">
            <span className="text-sm">Alerts</span>
            {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-brand-green text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-brand-black">
                    {unreadCount}
                </span>
            )}
        </Link>
    )
}