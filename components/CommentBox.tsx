'use client'
import { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { CommentWithProfile } from '@/lib/types'

interface Props {
    projectId: string
    currentUserId: string | null
}

export default function CommentBox({ projectId, currentUserId }: Props) {
    const [comments, setComments] = useState<CommentWithProfile[]>([])
    const [newComment, setNewComment] = useState('')
    const [loading, setLoading] = useState(true)
    const [posting, setPosting] = useState(false)

    // FIX: Always use useRef for DOM elements, not useMemo
    const bottomRef = useRef<HTMLDivElement>(null)

    // Memoize the client to ensure it's stable across renders
    const supabase = useMemo(() => createClient(), [])

    const loadComments = useCallback(async () => {
        const { data } = await supabase
            .from('comments')
            .select('*, profiles(username, full_name)')
            .eq('project_id', projectId)
            .order('created_at', { ascending: true })

        setComments((data as CommentWithProfile[]) ?? [])
        setLoading(false)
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

    // Auto-scroll logic
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [comments])

    const handlePost = async () => {
        const trimmed = newComment.trim()
        if (!trimmed || !currentUserId || posting) return

        setPosting(true)
        const { error } = await supabase.from('comments').insert({
            project_id: projectId,
            user_id: currentUserId,
            content: trimmed,
        })

        if (!error) setNewComment('')
        setPosting(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handlePost()
        }
    }

    if (loading) return <LoadingSkeleton />

    return (
        <div>
            {comments.length === 0 ? (
                <p className="text-sm text-gray-400 mb-6">No comments yet — start the conversation.</p>
            ) : (
                <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-1">
                    {comments.map((comment) => (
                        <CommentItem key={comment.id} comment={comment} />
                    ))}
                    <div ref={bottomRef} />
                </div>
            )}

            {currentUserId ? (
                <div className="flex gap-3 items-end">
                    <textarea
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Write a comment… (Enter to post)"
                        rows={2}
                        className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green resize-none text-black"
                    />
                    <button
                        onClick={handlePost}
                        disabled={!newComment.trim() || posting}
                        className="bg-brand-green text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-brand-dark transition-colors disabled:opacity-40"
                    >
                        {posting ? '...' : 'Post'}
                    </button>
                </div>
            ) : (
                <SignInPrompt />
            )}
        </div>
    )
}

// Sub-components for cleaner code
function CommentItem({ comment }: { comment: CommentWithProfile }) {
    // useMemo for initials so we don't re-calculate on every small render
    const initials = useMemo(() => {
        const name = comment.profiles?.full_name || comment.profiles?.username || '?'
        return name.slice(0, 2).toUpperCase()
    }, [comment.profiles])

    return (
        <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-light text-brand-dark flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {initials}
            </div>
            <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-semibold text-gray-900">
                        {comment.profiles?.full_name || comment.profiles?.username}
                    </span>
                    <span className="text-xs text-gray-400">
                        {new Date(comment.created_at).toLocaleDateString('en-ZA', {
                            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                        })}
                    </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
            </div>
        </div>
    )
}

function LoadingSkeleton() {
    return (
        <div className="space-y-3">
            {[1, 2].map(i => (
                <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 bg-gray-100 rounded-xl h-12" />
                </div>
            ))}
        </div>
    )
}

function SignInPrompt() {
    return (
        <p className="text-sm text-gray-400 border border-dashed border-gray-200 rounded-xl p-4 text-center">
            <a href="/auth/login" className="text-brand-green font-medium hover:underline">Sign in</a> to join the discussion.
        </p>
    )
}