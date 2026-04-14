import type { Milestone } from '@/lib/types'

interface Props {
    milestones: Milestone[]
}

export default function MilestoneList({ milestones }: Props) {
    if (milestones.length === 0) {
        return (
            <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-2xl">
                <p className="text-gray-400 text-sm">No milestones logged yet.</p>
                <p className="text-gray-300 text-xs mt-1">Progress updates will appear here.</p>
            </div>
        )
    }

    const sorted = [...milestones].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

    return (
        <ol className="space-y-0">
            {sorted.map((milestone, index) => (
                <li key={milestone.id} className="flex gap-4">
                    {/* Timeline spine */}
                    <div className="flex flex-col items-center flex-shrink-0">
                        <div className="w-3 h-3 rounded-full bg-brand-green mt-1 ring-4 ring-brand-light" />
                        {index < sorted.length - 1 && (
                            <div className="w-px flex-1 bg-brand-green/20 my-1 min-h-[24px]" />
                        )}
                    </div>

                    {/* Content */}
                    <div className={`flex-1 ${index < sorted.length - 1 ? 'pb-6' : 'pb-0'}`}>
                        <p className="text-xs text-gray-400 mb-1">
                            {new Date(milestone.created_at).toLocaleDateString('en-ZA', {
                                day: 'numeric', month: 'short', year: 'numeric',
                            })}
                        </p>
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">{milestone.title}</h4>
                        {milestone.description && (
                            <p className="text-sm text-gray-500 leading-relaxed">{milestone.description}</p>
                        )}
                    </div>
                </li>
            ))}
        </ol>
    )
}
