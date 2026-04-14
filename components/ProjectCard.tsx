'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import StageBadge from './StageBadge'
import ReactMarkdown from 'react-markdown'

export default function ProjectCard({ project, currentUserId }: any) {
    const supabase = createClient()
    const [comments, setComments] = useState<any[]>([])
    const [showComments, setShowComments] = useState(false)
    const [newComment, setNewComment] = useState('')
    const [handRaised, setHandRaised] = useState(false)

    async function loadComments() {
        const { data } = await supabase
            .from('comments')
            .select('*, profiles(username)')
            .eq('project_id', project.id)
            .order('created_at', { ascending: true })
        setComments(data || [])
        setShowComments(true)
    }

    async function postComment() {
        if (!newComment.trim() || !currentUserId) return
        await supabase.from('comments').insert({
            project_id: project.id,
            user_id: currentUserId,
            content: newComment
        })
        setNewComment('')
        loadComments()
    }

    async function raiseHand() {
        if (!currentUserId) return
        await supabase.from('collab_requests').upsert({
            project_id: project.id,
            requester_id: currentUserId,
            message: 'I would love to collaborate on this!'
        })
        setHandRaised(true)
    }

    const p = project.profiles
    const initials = (p?.full_name || p?.username || '?').slice(0, 2).toUpperCase()

    return (
        <article className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-brand-green transition-colors shadow-sm">
            <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-brand-light flex items-center justify-center text-brand-dark text-sm font-bold flex-shrink-0 border border-brand-green/10">
                    {initials}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        {/* Darker User Name: text-gray-900 */}
                        <a href={`/profile/${p?.username}`} className="font-bold text-sm text-gray-900 hover:text-brand-green transition-colors">
                            {p?.full_name || p?.username}
                        </a>
                        <StageBadge stage={project.stage} />
                    </div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 font-medium mt-0.5">
                        {new Date(project.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                </div>
            </div>

            <a href={`/projects/${project.id}`}>
                {/* Darker Project Title: text-gray-900 */}
                <h2 className="font-extrabold text-lg text-gray-900 mb-2 hover:text-brand-green transition-colors leading-tight">
                    {project.title}
                </h2>
            </a>

            <div className="prose prose-sm text-gray-700 max-w-none line-clamp-3 mb-4">
                <ReactMarkdown>
                    {project.description}
                </ReactMarkdown>
            </div>

            {project.tech_stack?.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mb-3">
                    {project.tech_stack.map((t: string) => (
                        <span key={t} className="bg-gray-100 text-gray-700 text-[10px] font-bold uppercase px-2.5 py-1 rounded-md border border-gray-200">
                            {t}
                        </span>
                    ))}
                </div>
            )}

            {project.support_needed?.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mb-4">
                    <span className="text-[10px] font-bold uppercase text-gray-400 self-center">Needs:</span>
                    {project.support_needed.map((s: string) => (
                        <span key={s} className="bg-brand-light text-brand-dark text-[10px] font-bold uppercase px-2.5 py-1 rounded-md">
                            {s}
                        </span>
                    ))}
                </div>
            )}

            <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                <button onClick={showComments ? () => setShowComments(false) : loadComments}
                    className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-brand-green transition-colors uppercase tracking-wide">

                    {project.comments?.length || 0} comments
                </button>

                {currentUserId && currentUserId !== project.user_id && (
                    <button onClick={raiseHand} disabled={handRaised}
                        className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide transition-colors ${handRaised ? 'text-brand-green' : 'text-gray-500 hover:text-brand-green'
                            }`}>
                        <span>✋</span>
                        {handRaised ? 'Hand raised!' : 'Raise hand'}
                    </button>
                )}

                <div className="ml-auto flex items-center gap-4">
                    <a
                        href={`/projects/${project.id}/milestone`}
                        className="text-[10px] font-bold uppercase text-gray-400 hover:text-brand-green transition-colors flex items-center gap-1"
                    >
                        {project.milestones?.length || 0} milestones
                    </a>

                    {currentUserId === project.user_id && (
                        <a
                            href={`/projects/${project.id}/edit`}
                            className="text-[10px] font-bold uppercase text-gray-400 hover:text-brand-green transition-colors flex items-center gap-1 border-l border-gray-100 pl-4"
                        >
                            Edit ✎
                        </a>
                    )}
                </div>
            </div>

            {showComments && (
                <div className="mt-5 space-y-3 pt-4 border-t border-gray-50">
                    {comments.map(c => (
                        <div key={c.id} className="flex gap-2 items-start">
                            <div className="w-7 h-7 rounded-full bg-brand-light flex items-center justify-center text-[10px] text-brand-dark font-bold flex-shrink-0 border border-brand-green/20">
                                {c.profiles?.username?.slice(0, 2).toUpperCase()}
                            </div>
                            {/* Darker Comment Bubble and Text: text-gray-800 on bg-gray-100 */}
                            <div className="bg-gray-100 rounded-2xl rounded-tl-none px-4 py-2.5 text-sm flex-1 border border-gray-200 shadow-sm">
                                <span className="font-bold text-[11px] uppercase text-brand-dark block mb-0.5">
                                    {c.profiles?.username}
                                </span>
                                <span className="text-gray-800 leading-snug font-medium">
                                    {c.content}
                                </span>
                            </div>
                        </div>
                    ))}
                    {currentUserId && (
                        <div className="flex gap-2 mt-4">
                            <input value={newComment} onChange={e => setNewComment(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && postComment()}
                                placeholder="Write a comment..."
                                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green bg-gray-50 transition-all" />
                            <button onClick={postComment}
                                className="bg-brand-green text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide hover:bg-brand-dark transition-all shadow-md active:scale-95">
                                Post
                            </button>
                        </div>
                    )}
                </div>
            )}
        </article>
    )
}