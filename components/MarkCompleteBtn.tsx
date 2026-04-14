'use client'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function MarkCompleteButton({ projectId }: { projectId: string }) {
    const supabase = createClient()
    const router = useRouter()

    async function handleComplete() {
        const confirmed = confirm(
            'Mark this project as completed? It will move to the Celebration Wall.'
        )
        if (!confirmed) return

        await supabase
            .from('projects')
            .update({
                is_completed: true,
                stage: 'completed',
                completed_at: new Date().toISOString()
            })
            .eq('id', projectId)

        router.push('/wall')
    }

    return (
        <button
            onClick={handleComplete}
            className="w-full bg-brand-green text-white py-3 rounded-lg font-medium hover:bg-brand-dark transition-colors"
        >
            Mark as completed
        </button>
    )
}