# API reference

MzansiBuilds uses Supabase's auto-generated REST API via the JavaScript client.
This document describes every data operation the application performs.

---

## Authentication

All write operations require an authenticated session. Supabase uses
httpOnly cookies managed by `@supabase/ssr`.

```
Unauthenticated:  read projects, profiles, milestones, comments
Authenticated:    all of the above + write operations per RLS rules
```

---

## Profiles

### Get profile by username
```ts
supabase
  .from('profiles')
  .select('*')
  .eq('username', username)
  .single()
```

### Update own profile
```ts
supabase
  .from('profiles')
  .update({ full_name, bio, github_url, avatar_url, username })
  .eq('id', userId)
```

---

## Projects

### Get all active projects (feed)
```ts
supabase
  .from('projects')
  .select(`
    *,
    profiles (username, full_name, avatar_url),
    milestones (id),
    comments (id),
    collab_requests (id)
  `)
  .eq('is_completed', false)
  .order('created_at', { ascending: false })
```

### Get single project with relations
```ts
supabase
  .from('projects')
  .select('*, profiles(username, full_name, avatar_url)')
  .eq('id', projectId)
  .single()
```

### Create project
```ts
supabase.from('projects').insert({
  user_id, title, description,
  tech_stack, stage, support_needed, repo_url
})
```

### Update project
```ts
supabase
  .from('projects')
  .update({ title, description, tech_stack, stage, support_needed, repo_url })
  .eq('id', projectId)
```

### Delete project
```ts
supabase.from('projects').delete().eq('id', projectId)
// RLS: owner only
```

---

## Milestones

### Get milestones for a project
```ts
supabase
  .from('milestones')
  .select('*')
  .eq('project_id', projectId)
  .order('created_at', { ascending: true })
```

### Create milestone
```ts
supabase.from('milestones').insert({
  project_id, user_id, title, description
})

```

---

## Comments

### Get comments for a project
```ts
supabase
  .from('comments')
  .select('*, profiles(username, full_name)')
  .eq('project_id', projectId)
  .order('created_at', { ascending: true })
```

### Post comment
```ts
supabase.from('comments').insert({ project_id, user_id, content })
```

### Realtime subscription
```ts
supabase
  .channel(`comments-${projectId}`)
  .on('postgres_changes', {
    event: 'INSERT', schema: 'public', table: 'comments',
    filter: `project_id=eq.${projectId}`
  }, callback)
  .subscribe()
```

---

## Collaboration

### Raise hand (send request)
```ts
supabase.from('collab_requests').upsert({
  project_id, requester_id, message, status: 'pending'
}, { onConflict: 'project_id,requester_id' })
```

### Accept or decline request
```ts
supabase
  .from('collab_requests')
  .update({ status: 'accepted' | 'declined' })
  .eq('id', requestId)
```

### Add to collaborators (on accept)
```ts
supabase
  .from('project_collaborators')
  .upsert({ project_id, user_id: requesterId })
```

---

## Notifications

### Get notifications for current user
```ts
supabase
  .from('notifications')
  .select('*')
  .eq('user_id', userId)
  .order('created_at', { ascending: false })
  .limit(50)
```

### Send notification
```ts
supabase.from('notifications').insert({
  user_id, type, title, body, data
})
```

