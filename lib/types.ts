export interface Profile {
    id: string
    username: string
    full_name: string | null
    bio: string | null
    avatar_url: string | null
    github_url: string | null
    created_at: string
}

export interface Project {
    id: string
    user_id: string
    title: string
    description: string
    tech_stack: string[] | null
    stage: 'idea' | 'building' | 'beta' | 'completed'
    support_needed: string[] | null
    repo_url: string | null
    is_completed: boolean
    completed_at: string | null
    created_at: string
    updated_at: string
}

export interface Milestone {
    id: string
    project_id: string
    user_id: string
    title: string
    description: string | null
    created_at: string
}

export interface Comment {
    id: string
    project_id: string
    user_id: string
    content: string
    created_at: string
}

export interface CollabRequest {
    id: string
    project_id: string
    requester_id: string
    message: string | null
    status: 'pending' | 'accepted' | 'declined'
    created_at: string
}

export interface ProjectWithRelations extends Project {
    profiles: Profile | null
    milestones: Milestone[]
    collab_requests: Pick<CollabRequest, 'id' | 'requester_id' | 'status'>[]
}

export interface CommentWithProfile extends Comment {
    profiles: Pick<Profile, 'username' | 'full_name'> | null
}