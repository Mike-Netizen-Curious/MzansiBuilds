import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EditProjectForm from './EditProjectForm'

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth/login')

    const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single()

    // Check collab status
    const { data: collab } = await supabase
        .from('collab_requests')
        .select('status')
        .eq('project_id', id)
        .eq('requester_id', user.id)
        .eq('status', 'accepted')
        .single()

    const isOwner = project?.user_id === user.id
    const isCollaborator = !!collab

    // If neither owner nor collaborator, kick them out
    if (!project || (!isOwner && !isCollaborator)) {
        redirect(`/projects/${id}`)
    }

    return <EditProjectForm project={project} isOwner={isOwner} />
}