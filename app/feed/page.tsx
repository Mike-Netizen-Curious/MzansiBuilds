import { createClient } from '@/lib/supabase/server'
import ProjectCard from '@/components/ProjectCard'
import Link from 'next/link'

export const revalidate = 0

export default async function FeedPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Fetching projects with all necessary relations in one go
    const { data: projects } = await supabase
        .from('projects')
        .select(`
          *,
          profiles (username, full_name, avatar_url),
          milestones (id),
          comments (id),
          collab_requests (id)
        `)
        .eq('is_completed', false)
        .order('created_at', { ascending: false })

    return (
        <main className="max-w-2xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-xl font-bold tracking-tight">Live build feed</h1>
                <Link href="/projects/new"
                    className="bg-brand-green text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-dark transition-all shadow-sm">
                    Log new build
                </Link>
            </div>

            <div className="space-y-6">
                {projects && projects.length > 0 ? (
                    projects.map(project => (
                        <ProjectCard key={project.id} project={project} currentUserId={user?.id} />
                    ))
                ) : (
                    <div className="text-center py-20 border-2 border-dashed rounded-2xl border-gray-100">
                        <p className="text-gray-400 text-sm">No active builds right now. Be the first!</p>
                    </div>
                )}
            </div>
        </main>
    )
}