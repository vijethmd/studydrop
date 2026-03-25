create or replace function public.seed_studydrop_demo(target_user uuid)
returns void
language plpgsql
security definer
as $$
declare
  os_folder uuid;
  dbms_folder uuid;
begin
  insert into public.folders (user_id, name, color, icon)
  values
    (target_user, 'OS', '#4C9B8B', 'os'),
    (target_user, 'DBMS', '#E5A86A', 'dbms'),
    (target_user, 'CN', '#5F7ADB', 'cn'),
    (target_user, 'AI', '#D46A8B', 'ai'),
    (target_user, 'Maths', '#6DAA5C', 'maths'),
    (target_user, 'Projects', '#2C8C99', 'projects'),
    (target_user, 'Personal', '#8C6BCB', 'personal')
  on conflict do nothing;

  select id into os_folder from public.folders where user_id = target_user and name = 'OS' limit 1;
  select id into dbms_folder from public.folders where user_id = target_user and name = 'DBMS' limit 1;

  insert into public.notes (
    user_id,
    folder_id,
    type,
    content,
    reminder_title,
    reminder_datetime,
    reminder_priority,
    reminder_status,
    tags,
    is_pinned,
    is_favorite
  )
  values
    (
      target_user,
      os_folder,
      'text',
      'Revise process synchronization before tomorrow''s class. #exam #important',
      null,
      null,
      null,
      null,
      array['#exam', '#important'],
      true,
      true
    ),
    (
      target_user,
      os_folder,
      'reminder',
      'Finish deadlock prevention notes and review examples.',
      'OS revision block',
      timezone('utc', now()) + interval '1 day',
      'high',
      'pending',
      array['#assignment'],
      false,
      false
    ),
    (
      target_user,
      dbms_folder,
      'link',
      'https://supabase.com/docs/guides/database/joins-and-nesting',
      null,
      null,
      null,
      null,
      array['#reference'],
      false,
      false
    )
  on conflict do nothing;
end;
$$;

comment on function public.seed_studydrop_demo(uuid)
is 'Call with a signed-in user id to create a demo workspace for StudyDrop.';
