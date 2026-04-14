import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import MilestoneTimeline from '@/components/MilestoneTimeline'
import CommentSection from '@/components/CommentSection'

export const revalidate = 0

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: project } = await supabase
        .from('projects')
        .select('*, profiles(username, full_name, avatar_url)')
        .eq('id', id)
        .single()

    if (!project) notFound()

    // NEW: Check if user is an accepted collaborator
    const { data: collabRecord } = await supabase
        .from('collab_requests')
        .select('status')
        .eq('project_id', id)
        .eq('requester_id', user?.id)
        .eq('status', 'accepted')
        .single()

    const isOwner = user?.id === project.user_id
    const isCollaborator = !!collabRecord
    const canEdit = isOwner || isCollaborator

    const { data: milestones } = await supabase
        .from('milestones')
        .select('*')
        .eq('project_id', id)
        .order('created_at', { ascending: true })

    return (
        <main className="max-w-2xl mx-auto px-4 py-10">
            <div className="flex items-start justify-between mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <a href={`/profile/${project.profiles?.username}`}
                            className="text-sm text-brand-green font-medium hover:underline">
                            @{project.profiles?.username}
                        </a>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${project.stage === 'completed' ? 'bg-brand-light text-brand-dark' :
                            project.stage === 'beta' ? 'bg-blue-50 text-blue-700' :
                                project.stage === 'building' ? 'bg-yellow-50 text-yellow-700' :
                                    'bg-gray-100 text-gray-600'
                            }`}>{project.stage}</span>
                    </div>
                    <h1 className="text-2xl font-bold">{project.title}</h1>
                </div>

                {/* Show buttons if Owner OR accepted Collaborator */}
                {canEdit && (
                    <div className="flex gap-2 flex-shrink-0">
                        <a href={`/projects/${id}/edit`}
                            className="text-sm border border-gray-200 px-3 py-1.5 rounded-lg hover:border-brand-green hover:text-brand-green transition-colors">
                            Edit
                        </a>
                        {!project.is_completed && (
                            <a href={`/projects/${id}/milestone`}
                                className="text-sm bg-brand-green text-white px-3 py-1.5 rounded-lg hover:bg-brand-dark transition-colors">
                                + Milestone
                            </a>
                        )}
                    </div>
                )}
            </div>

            <p className="text-gray-600 leading-relaxed mb-6">{project.description}</p>

            {project.tech_stack?.length > 0 && (
                <div className="flex gap-2 flex-wrap mb-4">
                    {project.tech_stack.map((t: string) => (
                        <span key={t} className="bg-gray-50 text-gray-600 text-xs px-3 py-1 rounded-full border border-gray-100">
                            {t}
                        </span>
                    ))}
                </div>
            )}

            {project.repo_url && (
                <a href={project.repo_url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-brand-green hover:underline mb-6 block">
                    View repository →
                </a>
            )}

            <div className="mb-10">
                <h2 className="font-bold text-base mb-4">Progress timeline</h2>
                <MilestoneTimeline milestones={milestones || []} />
            </div>

            <CommentSection projectId={id} userId={user?.id ?? null} />
        </main>
    )
}