// app/layout.tsx
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/navbar'
import './globals.css'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        <Navbar user={user} />
        {children}
      </body>
    </html>
  )
}