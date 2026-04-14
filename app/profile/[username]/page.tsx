import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

export const revalidate = 0

interface Project {
    id: string;
    title: string;
    description: string;
    stage: string;
    is_completed: boolean;
    profiles: { username: string };
}

const stageColour: Record<string, string> = {
    idea: 'bg-gray-100 text-gray-600',
    building: 'bg-yellow-50 text-yellow-700',
    beta: 'bg-blue-50 text-blue-700',
    completed: 'bg-brand-light text-brand-dark',
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
    const { username } = await params
    const supabase = await createClient()

    const { data: profile } = await supabase.from('profiles').select('*').eq('username', username).single()
    if (!profile) notFound()

    const { data: { user } } = await supabase.auth.getUser()

    // Fetch projects and collaborations in parallel for better performance
    const [projectsRes, collabRes] = await Promise.all([
        supabase.from('projects').select('*, profiles(username)').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('collab_requests').select('projects(*, profiles(username))').eq('requester_id', profile.id).eq('status', 'accepted')
    ])

    const projects = (projectsRes.data as Project[]) || []
    const collaborations = (collabRes.data as any[]) || []
    const inProgress = projects.filter(p => !p.is_completed)

    return (
        <main className="max-w-3xl mx-auto px-4 py-12">
            <header className="flex items-start justify-between mb-10">
                <div className="flex items-center gap-5">
                    <div className="w-20 h-20 rounded-full bg-brand-light border-2 border-brand-green flex items-center justify-center overflow-hidden">
                        {profile.avatar_url ? <Image src={profile.avatar_url} alt="Profile" width={40} height={40} className="rounded-full" /> :
                            <span className="text-brand-dark font-bold text-2xl">{(profile.username || '?').slice(0, 2).toUpperCase()}</span>}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">{profile.full_name ?? profile.username}</h1>
                        <p className="text-brand-green text-sm">@{profile.username}</p>
                    </div>
                </div>
                {user?.id === profile.id && (
                    <Link href="/profile/edit" className="text-sm border px-4 py-2 rounded-lg hover:border-brand-green">Edit profile</Link>
                )}
            </header>

            <div className="grid grid-cols-3 gap-3 mb-10">
                <StatCard label="Projects" value={projects.length} />
                <StatCard label="Shipped" value={projects.filter(p => p.is_completed).length} />
                <StatCard label="Collabs" value={collaborations.length} />
            </div>

            {inProgress.length > 0 && (
                <section className="mb-10">
                    <h2 className="font-bold mb-4">Currently building</h2>
                    <div className="grid gap-3">
                        {inProgress.map(p => <ProjectListItem key={p.id} project={p} />)}
                    </div>
                </section>
            )}

            {collaborations.length > 0 && (
                <section>
                    <h2 className="font-bold mb-4">Collaborating on</h2>
                    <div className="grid gap-3">
                        {collaborations.map(c => <ProjectListItem key={c.projects.id} project={c.projects} showOwner />)}
                    </div>
                </section>
            )}
        </main>
    )
}

const StatCard = ({ label, value }: { label: string, value: number }) => (
    <div className="bg-gray-50 rounded-xl p-4 text-center">
        <p className="text-2xl font-bold text-brand-green">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
    </div>
)

const ProjectListItem = ({ project, showOwner }: { project: Project, showOwner?: boolean }) => (
    <Link href={`/projects/${project.id}`} className="block bg-white border border-gray-100 rounded-2xl p-5 hover:border-brand-green group">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-semibold group-hover:text-brand-green">{project.title}</h3>
                {showOwner && <p className="text-xs text-gray-400">by @{project.profiles.username}</p>}
                <p className="text-sm text-gray-500 line-clamp-1 mt-1">{project.description}</p>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${stageColour[project.stage] || 'bg-gray-100'}`}>
                {project.stage}
            </span>
        </div>
    </Link>
)