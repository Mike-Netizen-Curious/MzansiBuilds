import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image' // Added next/image

export const revalidate = 0

export default async function CelebrationWall() {
    const supabase = await createClient()

    const { data: projects } = await supabase
        .from('projects')
        .select('*, profiles(username, avatar_url)')
        .eq('is_completed', true)
        .order('completed_at', { ascending: false })

    return (
        <main className="max-w-5xl mx-auto px-4 py-12">
            <header className="text-center mb-16">
                <h1 className="text-4xl font-extrabold text-brand-black mb-2">The Celebration Wall </h1>
                <p className="text-gray-500">Showcasing the completed builds from the Mzansi dev community.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {projects?.map((project) => (
                    <Link key={project.id} href={`/projects/${project.id}`}
                        className="group relative bg-white border-2 border-brand-black rounded-2xl overflow-hidden hover:-translate-y-2 transition-all shadow-[8px_8px_0px_0px_rgba(22,163,74,1)]">

                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-[10px] uppercase tracking-widest font-bold bg-brand-light text-brand-dark px-2 py-1 rounded">
                                    Shipped
                                </span>
                                <span className="text-xs text-gray-400">
                                    {new Date(project.completed_at).toLocaleDateString()}
                                </span>
                            </div>

                            <h2 className="text-xl font-bold mb-2 group-hover:text-brand-green transition-colors">
                                {project.title}
                            </h2>
                            <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                                {project.description}
                            </p>

                            <div className="flex items-center gap-2 pt-4 border-t border-gray-50">
                                <div className="relative w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
                                    {project.profiles?.avatar_url && (
                                        <Image
                                            src={project.profiles.avatar_url}
                                            alt={project.profiles.username || 'Avatar'}
                                            fill
                                            className="object-cover"
                                        />
                                    )}
                                </div>
                                <span className="text-xs font-medium text-gray-500">
                                    by @{project.profiles?.username}
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {projects?.length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    {/* FIXED: &apos; for apostrophe */}
                    <p className="text-gray-400">The wall is empty... who&apos;s going to ship first?</p>
                </div>
            )}
        </main>
    )
}