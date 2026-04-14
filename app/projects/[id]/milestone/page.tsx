import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import MilestoneForm from './MilestoneForm'

export default async function NewMilestonePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth/login')

    const { data: project } = await supabase.from('projects').select('*').eq('id', id).single()
    if (!project) notFound()

    // NEW: Check if user is an accepted collaborator
    const { data: collab } = await supabase
        .from('collab_requests')
        .select('status')
        .eq('project_id', id)
        .eq('requester_id', user.id)
        .eq('status', 'accepted')
        .single()

    const isOwner = project.user_id === user.id
    const isCollaborator = !!collab

    // ALLOW access if Owner OR Collaborator
    if (!isOwner && !isCollaborator) {
        redirect(`/projects/${id}`)
    }

    return (
        <main className="max-w-xl mx-auto px-4 py-12">
            <h1 className="text-2xl font-bold mb-8">Log a milestone</h1>
            <MilestoneForm projectId={id} userId={user.id} />
        </main>
    )
}