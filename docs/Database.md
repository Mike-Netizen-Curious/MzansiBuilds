# Database

## Entity relationships

```
auth.users
  └── profiles (1:1)
        └── projects (1:many)
              ├── milestones (1:many)
              ├── comments (1:many)
              ├── collab_requests (1:many)
              └── project_collaborators (1:many)
                    └── profiles (many:1)

profiles
  └── notifications (1:many)
```
## UML Class Diagram
```
classDiagram
    direction LR
    class Profile {
        +uuid id (PK)
        +text username
        +text full_name
        +text bio
        +text avatar_url
        +text github_url
        +timestamptz created_at
    }

    class Project {
        +uuid id (PK)
        +uuid user_id (FK)
        +text title
        +text description
        +text[] tech_stack
        +text stage
        +text[] support_needed
        +text repo_url
        +boolean is_completed
        +timestamptz completed_at
        +timestamptz created_at
    }

    class Milestone {
        +uuid id (PK)
        +uuid project_id (FK)
        +uuid user_id (FK)
        +text title
        +text description
        +timestamptz created_at
    }

    class Comment {
        +uuid id (PK)
        +uuid project_id (FK)
        +uuid user_id (FK)
        +text content
        +timestamptz created_at
    }

    class CollabRequest {
        +uuid id (PK)
        +uuid project_id (FK)
        +uuid requester_id (FK)
        +text message
        +text status
        +timestamptz created_at
    }

    class Notification {
        +uuid id (PK)
        +uuid user_id (FK)
        +text type
        +text title
        +text body
        +jsonb data
        +boolean is_read
        +timestamptz created_at
    }

    Profile "1" -- "0..*" Project : creates
    Profile "1" -- "0..*" Milestone : logs
    Profile "1" -- "0..*" Comment : writes
    Profile "1" -- "0..*" CollabRequest : requests
    Profile "1" -- "0..*" Notification : receives

    Project "1" -- "0..*" Milestone : contains
    Project "1" -- "0..*" Comment : has
    Project "1" -- "0..*" CollabRequest : receives
```
---

## Tables

### profiles
Extends Supabase auth.users with public developer information.
Created automatically via trigger on signup.

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK, references auth.users |
| username | text | unique, auto-set from email on signup |
| full_name | text | nullable |
| bio | text | nullable |
| avatar_url | text | nullable |
| github_url | text | nullable |
| created_at | timestamptz | default now() |

---

### projects
A developer's build-in-public entry.

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → profiles |
| title | text | required |
| description | text | required |
| tech_stack | text[] | e.g. ['React','Node.js'] |
| stage | text | enum: idea, building, beta, completed |
| support_needed | text[] | e.g. ['design','funding'] |
| repo_url | text | nullable |
| is_completed | boolean | set by trigger |
| completed_at | timestamptz | set by trigger |
| created_at | timestamptz | |
| updated_at | timestamptz | |

**Trigger:** `on_project_stage_change` — when stage changes to 'completed',
automatically sets `is_completed = true` and `completed_at = now()`.

---

### milestones
Progress updates logged against a project.

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| project_id | uuid | FK → projects |
| user_id | uuid | FK → profiles (owner or collaborator) |
| title | text | required |
| description | text | nullable |
| created_at | timestamptz | |

---

### comments
Comments left on any project.

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| project_id | uuid | FK → projects |
| user_id | uuid | FK → profiles |
| content | text | required |
| created_at | timestamptz | |

---

### collab_requests
Collaboration requests sent by developers to project owners.

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| project_id | uuid | FK → projects |
| requester_id | uuid | FK → profiles |
| message | text | nullable |
| status | text | enum: pending, accepted, declined |
| created_at | timestamptz | |

Unique constraint on `(project_id, requester_id)` — one request per pair.

---

### project_collaborators
Accepted collaborators on a project. Written when a collab request is accepted.

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| project_id | uuid | FK → projects |
| user_id | uuid | FK → profiles |
| added_at | timestamptz | |

Unique constraint on `(project_id, user_id)`.

---

### notifications
In-app notifications for collab requests, acceptances, and declines.

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → profiles (recipient) |
| type | text | collab_request, collab_accepted, collab_declined |
| title | text | short heading |
| body | text | nullable — longer description |
| data | jsonb | project_id, request_id, usernames etc. |
| is_read | boolean | default false |
| created_at | timestamptz | |

---

## Row Level Security summary

| Table | Select | Insert | Update | Delete |
|---|---|---|---|---|
| profiles | everyone | own row | own row | — |
| projects | everyone | own row | owner + collaborators | owner only |
| milestones | everyone | owner + collaborators | — | — |
| comments | everyone | any auth user | — | — |
| collab_requests | everyone | requester only | project owner |  — |
| project_collaborators | everyone | project owner | — | project owner |
| notifications | own rows | any auth user | own rows | — |

---

## Full migration SQL

```sql
-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. TABLES
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text,
  bio text,
  avatar_url text,
  github_url text,
  created_at timestamptz default now()
);

create table projects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  description text not null,
  tech_stack text[],
  stage text not null check (stage in ('idea','building','beta','completed')),
  support_needed text[],
  repo_url text,
  is_completed boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table milestones (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references projects(id) on delete cascade not null,
  user_id uuid references profiles(id) not null,
  title text not null,
  description text,
  created_at timestamptz default now()
);

create table comments (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references projects(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);

create table collab_requests (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references projects(id) on delete cascade not null,
  requester_id uuid references profiles(id) on delete cascade not null,
  message text,
  status text default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz default now(),
  unique(project_id, requester_id)
);

create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  type text not null,
  title text not null,
  body text,
  data jsonb,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- 3. ENABLE RLS
alter table profiles enable row level security;
alter table projects enable row level security;
alter table milestones enable row level security;
alter table comments enable row level security;
alter table collab_requests enable row level security;
alter table notifications enable row level security;

-- 4. POLICIES

-- Profiles
create policy "Public profiles readable" on profiles for select using (true);
create policy "Users insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on profiles for update using (auth.uid() = id);

-- Projects
create policy "Projects readable by all" on projects for select using (true);
create policy "Users insert own projects" on projects for insert with check (auth.uid() = user_id);
create policy "Owners and collaborators can update" on projects for update to authenticated
  using (
    auth.uid() = user_id OR 
    exists (
      select 1 from collab_requests 
      where project_id = projects.id and requester_id = auth.uid() and status = 'accepted'
    )
  );
create policy "Owners can delete projects" on projects for delete using (auth.uid() = user_id);

-- Milestones
create policy "Milestones readable" on milestones for select using (true);
create policy "Collaborators can insert milestones" on milestones for insert to authenticated
  with check (
    exists (
      select 1 from projects
      where projects.id = milestones.project_id
      and (
        projects.user_id = auth.uid() OR 
        exists (
          select 1 from collab_requests 
          where project_id = projects.id and requester_id = auth.uid() and status = 'accepted'
        )
      )
    )
  );

-- Comments
create policy "Comments readable" on comments for select using (true);
create policy "Users insert comments" on comments for insert with check (auth.uid() = user_id);

-- Collab Requests
create policy "Collab requests readable" on collab_requests for select using (true);
create policy "Users insert collab requests" on collab_requests for insert with check (auth.uid() = requester_id);
create policy "Project owners update requests" on collab_requests for update using (
  auth.uid() = (select user_id from projects where id = project_id)
);

-- Notifications
create policy "Users see own notifications" on notifications for select using (auth.uid() = user_id);
create policy "Anyone can insert notifications" on notifications for insert with check (true);
create policy "Users update own notifications" on notifications for update using (auth.uid() = user_id);

-- 5. FUNCTIONS & TRIGGERS

-- Profile creation on Auth Signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-mark completion
create or replace function handle_project_completion()
returns trigger as $$
begin
    if new.stage = 'completed' then
        new.is_completed := true;
        new.completed_at := now();
    end if;
    return new;
end;
$$ language plpgsql;

create trigger on_project_completed
    before update on projects
    for each row execute procedure handle_project_completion();

-- Collab Notifications
create or replace function notify_collab_request()
returns trigger as $$
declare
    project_owner_id uuid;
    p_title text;
    r_name text;
begin
    select user_id, title into project_owner_id, p_title from projects where id = new.project_id;
    select username into r_name from profiles where id = new.requester_id;

    insert into notifications (user_id, type, title, body, data)
    values (
        project_owner_id,
        'collab_request',
        'New Collab Request',
        r_name || ' wants to help with ' || p_title,
        jsonb_build_object(
            'request_id', new.id,
            'project_id', new.project_id,
            'project_title', p_title,
            'requester_id', new.requester_id
        )
    );
    return new;
end;
$$ language plpgsql;

create trigger on_collab_request_created
    after insert on collab_requests
    for each row execute procedure notify_collab_request();
```