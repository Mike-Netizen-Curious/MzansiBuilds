const stageStyles: Record<string, string> = {
    idea: 'bg-gray-100 text-gray-600',
    building: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    beta: 'bg-blue-50 text-blue-700 border border-blue-200',
    completed: 'bg-brand-light text-brand-dark border border-brand-green',
}

export default function StageBadge({ stage }: { stage: string }) {
    return (
        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${stageStyles[stage] || stageStyles.idea}`}>
            {stage.charAt(0).toUpperCase() + stage.slice(1)}
        </span>
    )
}