import StageBadge from '@/components/StageBadge'
import type { ProjectWithRelations } from '@/lib/types'

interface Props {
    project: ProjectWithRelations
}

export default function CelebrationCard({ project }: Props) {
    const initials = (
        project.profiles?.full_name || project.profiles?.username || '?'
    ).slice(0, 2).toUpperCase()

    return (
        <article className="bg-white border border-brand-green/30 rounded-2xl p-5 hover:border-brand-green hover:bg-brand-light/30 transition-all group">
            {/* Builder */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {initials}
                </div>
                <div className="flex-1 min-w-0">
                    <a
                        href={`/profile/${project.profiles?.username}`}
                        className="font-semibold text-sm text-gray-900 hover:text-brand-green transition-colors block truncate"
                    >
                        {project.profiles?.full_name || project.profiles?.username}
                    </a>
                    <p className="text-xs text-gray-400 truncate">@{project.profiles?.username}</p>
                </div>
                <span className="text-xl flex-shrink-0" aria-label="Celebration">🎉</span>
            </div>

            {/* Project */}
            <a href={`/projects/${project.id}`} className="block">
                <h3 className="font-bold text-base mb-2 group-hover:text-brand-dark transition-colors line-clamp-1">
                    {project.title}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-3">{project.description}</p>
            </a>

            {/* Tech stack */}
            {project.tech_stack && project.tech_stack.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mb-3">
                    {project.tech_stack.slice(0, 3).map((tech) => (
                        <span
                            key={tech}
                            className="text-xs bg-brand-light text-brand-dark px-2.5 py-0.5 rounded-full"
                        >
                            {tech}
                        </span>
                    ))}
                    {project.tech_stack.length > 3 && (
                        <span className="text-xs text-gray-400 self-center">
                            +{project.tech_stack.length - 3}
                        </span>
                    )}
                </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-brand-green/10">
                <StageBadge stage="completed" />
                {project.completed_at && (
                    <p className="text-xs text-gray-400">
                        {new Date(project.completed_at).toLocaleDateString('en-ZA', {
                            day: 'numeric', month: 'short', year: 'numeric',
                        })}
                    </p>
                )}
            </div>
        </article>
    )
}
