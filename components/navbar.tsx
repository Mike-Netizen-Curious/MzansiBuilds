'use client'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import NotificationBell from './NotificationBell'
import Link from 'next/link'

export default function Navbar({ user }: { user: any }) {
    const supabase = createClient()
    const router = useRouter()

    return (
        <nav className="bg-brand-black text-white px-4 py-3 sticky top-0 z-50">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
                <Link href="/" className="font-bold text-lg text-brand-green">MzansiBuilds</Link>

                <div className="flex items-center gap-4 text-sm">
                    <Link href="/feed" className="hover:text-brand-green transition-colors">Feed</Link>
                    <Link href="/wall" className="hover:text-brand-green transition-colors">Wall</Link>

                    {user ? (
                        <>
                            <NotificationBell userId={user.id} />


                            <Link
                                href={`/profile/${user.user_metadata?.username || user.username || 'me'}`}
                                className="hover:text-brand-green transition-colors"
                            >
                                Profile
                            </Link>

                            <button
                                onClick={async () => { await supabase.auth.signOut(); router.push('/') }}
                                className="text-gray-400 hover:text-white transition-colors ml-2"
                            >
                                Sign out
                            </button>
                        </>
                    ) : (
                        <Link href="/auth/login" className="bg-brand-green text-white px-3 py-1.5 rounded-lg hover:bg-brand-dark transition-colors">
                            Sign in
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    )
}