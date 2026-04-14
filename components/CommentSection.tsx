'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Comment {
    id: string
    created_at: string
    content: string
    profiles: {
        username: string
        full_name: string | null
    } | null
}

export default function CommentSection({ projectId, userId }: { projectId: string, userId: string | null }) {
    const supabase = createClient()
    const [comments, setComments] = useState<Comment[]>([])
    const [text, setText] = useState('')
    const [posting, setPosting] = useState(false)

    // Memoize loadComments to prevent it from being recreated on every render
    const loadComments = useCallback(async () => {
        const { data } = await supabase
            .from('comments')
            .select('*, profiles(username, full_name)')
            .eq('project_id', projectId)
            .order('created_at', { ascending: true })

        setComments((data as unknown as Comment[]) || [])
    }, [projectId, supabase])

    useEffect(() => {
        // Defining it as async inside ensures it's treated as a side effect
        const init = async () => {
            await loadComments();
        };

        init();

        const channel = supabase
            .channel(`comments-${projectId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'comments',
                filter: `project_id=eq.${projectId}`
            }, () => loadComments())
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [projectId, loadComments, supabase]);

    async function post() {
        if (!text.trim() || !userId || posting) return
        setPosting(true)

        const { error } = await supabase.from('comments').insert({
            project_id: projectId,
            user_id: userId,
            content: text.trim()
        })

        if (!error) {
            setText('')
        } else {
            console.error("Error posting comment:", error.message)
        }

        setPosting(false)
    }

    return (
        <section className="mt-8 border-t pt-8">
            <h2 className="font-bold text-base mb-6">Comments ({comments.length})</h2>

            <div className="space-y-6 mb-8">
                {comments.map(c => (
                    <div key={c.id} className="flex gap-4">
                        <div className="w-9 h-9 rounded-full bg-brand-light flex items-center justify-center text-brand-dark text-xs font-bold flex-shrink-0 border border-brand-green/20">
                            {(c.profiles?.full_name || c.profiles?.username || '?').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-baseline gap-2">
                                <span className="text-sm font-semibold text-gray-900">
                                    {c.profiles?.full_name || `@${c.profiles?.username}`}
                                </span>
                                <span className="text-[10px] text-gray-400 uppercase tracking-tight">
                                    {new Date(c.created_at).toLocaleString('en-ZA', {
                                        day: 'numeric',
                                        month: 'short',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1 leading-relaxed">{c.content}</p>
                        </div>
                    </div>
                ))}

                {comments.length === 0 && (
                    <p className="text-sm text-gray-400 italic">No comments yet. Start the conversation!</p>
                )}
            </div>

            {userId ? (
                <div className="flex gap-3 items-start">
                    <textarea
                        rows={2}
                        value={text}
                        onChange={e => setText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); post() } }}
                        placeholder="Add a comment... (Enter to post)"
                        className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:ring-2 focus:ring-brand-green outline-none transition-all"
                    />
                    <button
                        onClick={post}
                        disabled={posting || !text.trim()}
                        className="bg-brand-green text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-brand-dark transition-all disabled:opacity-50 disabled:grayscale"
                    >
                        {posting ? '...' : 'Post'}
                    </button>
                </div>
            ) : (
                <div className="bg-gray-50 rounded-xl p-4 text-center border border-dashed border-gray-200">
                    <p className="text-sm text-gray-500">
                        <a href="/auth/login" className="text-brand-green font-bold hover:underline">Sign in</a> to join the discussion.
                    </p>
                </div>
            )}
        </section>
    )
}