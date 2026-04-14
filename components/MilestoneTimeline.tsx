export default function MilestoneTimeline({ milestones }: { milestones: any[] }) {
    if (milestones.length === 0) return (
        <div className="text-center py-8 border border-dashed border-gray-200 rounded-xl">
            <p className="text-sm text-gray-400">No milestones logged yet</p>
        </div>
    )

    return (
        <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-4 top-0 bottom-0 w-px bg-brand-light" />
            <div className="space-y-6">
                {milestones.map((m, i) => (
                    <div key={m.id} className="flex gap-4 relative">
                        {/* Dot */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${i === milestones.length - 1
                            ? 'bg-brand-green text-white'
                            : 'bg-brand-light border-2 border-brand-green'
                            }`}>
                            <span style={{ fontSize: 12 }}>✓</span>
                        </div>
                        <div className="flex-1 pb-2">
                            <div className="flex items-start justify-between">
                                <p className="font-semibold text-sm">{m.title}</p>
                                <span className="text-xs text-gray-400 ml-4 flex-shrink-0">
                                    {new Date(m.created_at).toLocaleDateString('en-ZA', {
                                        day: 'numeric', month: 'short', year: 'numeric'
                                    })}
                                </span>
                            </div>
                            {m.description && (
                                <p className="text-sm text-gray-500 mt-1 leading-relaxed">{m.description}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}