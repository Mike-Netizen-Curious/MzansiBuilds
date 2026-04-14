import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProfileEditForm from './ProfileEditForm'

export default async function ProfileEditPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (!profile) redirect('/auth/login')

    return (
        <main className="max-w-lg mx-auto px-4 py-12">
            <div className="mb-8">
                <h1 className="text-2xl font-bold">Edit profile</h1>
                <p className="text-sm text-gray-500 mt-1">Update how you appear to other developers</p>
            </div>
            <ProfileEditForm profile={profile} />
        </main>
    )
}