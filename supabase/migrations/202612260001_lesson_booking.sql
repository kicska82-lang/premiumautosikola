-- Practical lesson booking: all writes use authenticated, transactional RPCs.
-- Budapest wall-clock times are stored without timezone; the weekly quota is Monday–Sunday.
begin;
alter table public.mobile_profiles add column if not exists booking_plan text not null default 'standard'
  check (booking_plan in ('standard', 'intensive'));

create table if not exists public.lesson_bookings (
  id uuid primary key default gen_random_uuid(),
  student_user_id uuid not null references public.mobile_profiles(user_id),
  instructor_user_id uuid not null references public.mobile_profiles(user_id),
  starts_at timestamp not null,
  requested_at timestamp not null,
  lesson_hours smallint not null check (lesson_hours between 1 and 2),
  status text not null check (status in ('pending','approved','proposed','declined','cancelled')),
  is_test boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (starts_at::date = (starts_at + lesson_hours * interval '50 minutes' - interval '1 second')::date)
);
create index if not exists lesson_bookings_student_idx on public.lesson_bookings(student_user_id, starts_at);
create index if not exists lesson_bookings_instructor_idx on public.lesson_bookings(instructor_user_id, starts_at);
alter table public.lesson_bookings enable row level security;
revoke all on public.lesson_bookings from public, anon, authenticated;

-- Private helper: tests may use an explicitly marked test account, and real students
-- must have current access, an active contract and an active assigned instructor.
create or replace function public.booking_pair_valid(s uuid, i uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.mobile_instructor_students a
    join public.mobile_profiles p on p.user_id=a.student_user_id
    join public.mobile_profiles q on q.user_id=a.instructor_user_id
    left join public.training_contracts c on c.id=p.student_contract_id
    where a.student_user_id=s and a.instructor_user_id=i
      and p.role='student' and p.is_active and p.premium_active
      and (p.is_test_account or c.status='active')
      and q.role='instructor' and q.is_active
  );
$$;
revoke all on function public.booking_pair_valid(uuid,uuid) from public, anon, authenticated;

-- Dashboard only returns the signed-in user's own requests or requests for their assigned students.
create or replace function public.booking_dashboard()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare me public.mobile_profiles%rowtype; result jsonb;
begin
  select * into me from public.mobile_profiles where user_id=auth.uid() and is_active;
  if not found or (me.role='student' and not me.premium_active) then
    raise exception 'A foglalási hozzáférés nem aktív.';
  end if;
  select jsonb_build_object(
    'plan',me.booking_plan,
    'test',me.is_test_account,
    'today',(now() at time zone 'Europe/Budapest')::date,
    'instructors',coalesce((
      select jsonb_agg(jsonb_build_object('id',p.user_id,'name',p.display_name,
        'availability',coalesce(w.availability,'[]'::jsonb)) order by p.display_name)
      from public.mobile_instructor_students a
      join public.mobile_profiles p on p.user_id=a.instructor_user_id
      left join public.instructors w on w.id::text=p.source_instructor_key and w.status='published'
      where a.student_user_id=me.user_id and me.role='student'
        and public.booking_pair_valid(me.user_id,p.user_id)
    ),'[]'::jsonb),
    'bookings',coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',b.id,'start',b.starts_at,'original',b.requested_at,'hours',b.lesson_hours,
        'status',b.status,'student',s.display_name,'instructor',i.display_name,'test',b.is_test
      ) order by b.starts_at,b.id)
      from public.lesson_bookings b
      join public.mobile_profiles s on s.user_id=b.student_user_id
      join public.mobile_profiles i on i.user_id=b.instructor_user_id
      where ((me.role='student' and b.student_user_id=me.user_id)
          or (me.role='instructor' and b.instructor_user_id=me.user_id))
        and public.booking_pair_valid(b.student_user_id,b.instructor_user_id)
        and b.starts_at>=date_trunc('week',now() at time zone 'Europe/Budapest')-interval '4 weeks'
    ),'[]'::jsonb)
  ) into result;
  return result;
end;
$$;
revoke all on function public.booking_dashboard() from public,anon;
grant execute on function public.booking_dashboard() to authenticated;

-- One atomic write path: protects against simultaneous requests and approvals.
-- Proposed/pending requests reserve the student's quota; proposed/approved reserve
-- the instructor's time. Pending requests also prevent duplicate student overlaps.
create or replace function public.booking_action(
  p_action text, p_id uuid default null, p_instructor uuid default null,
  p_start timestamp default null, p_hours integer default null
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare
  me public.mobile_profiles%rowtype; student public.mobile_profiles%rowtype;
  b public.lesson_bookings%rowtype; s uuid; i uuid; t timestamp; h integer; next_status text;
  week_start timestamp; hour_limit integer; session_limit integer; booked_hours integer; booked_count integer;
  local_now timestamp := now() at time zone 'Europe/Budapest';
begin
  perform pg_advisory_xact_lock(7261226);
  select * into me from public.mobile_profiles where user_id=auth.uid() and is_active;
  if not found then raise exception 'A foglalási hozzáférés nem aktív.'; end if;
  if p_action='request' then
    if me.role<>'student' or p_id is not null or p_instructor is null then raise exception 'Érvénytelen foglalási kérés.'; end if;
    s:=me.user_id; i:=p_instructor; t:=p_start; h:=p_hours; next_status:='pending';
  else
    select * into b from public.lesson_bookings where id=p_id;
    if not found then raise exception 'A foglalás nem található.'; end if;
    s:=b.student_user_id; i:=b.instructor_user_id; t:=b.starts_at; h:=b.lesson_hours;
    if not ((me.role='instructor' and me.user_id=i) or (me.role='student' and me.user_id=s)) then
      raise exception 'A foglalás nem található.';
    end if;
    if b.status not in ('pending','proposed','approved') then raise exception 'Ez a kérés már le van zárva.'; end if;
    if b.starts_at<=local_now then raise exception 'A múltbeli időpont már nem módosítható.'; end if;
    if p_action='approve' and me.role='instructor' and b.status='pending' then next_status:='approved';
    elsif p_action='propose' and me.role='instructor' and b.status in ('pending','proposed') then
      t:=p_start; next_status:='proposed';
    elsif p_action='accept' and me.role='student' and b.status='proposed' then next_status:='approved';
    elsif p_action='decline' and ((me.role='instructor' and b.status in ('pending','proposed')) or (me.role='student' and b.status='proposed')) then next_status:='declined';
    elsif p_action='cancel' then next_status:='cancelled';
    else raise exception 'Ez a művelet nem engedélyezett.'; end if;
  end if;
  if not public.booking_pair_valid(s,i) then raise exception 'Nincs aktív tanulói hozzáférés vagy oktatói hozzárendelés.'; end if;
  select * into student from public.mobile_profiles where user_id=s;
  if next_status in ('pending','approved','proposed') then
    if t is null or h is null or h not between 1 and 2 or t<=local_now
      or t>local_now+interval '90 days' or t::date<>(t+h*interval '50 minutes'-interval '1 second')::date
      or date_trunc('minute',t)<>t then
      raise exception 'Válassz jövőbeli, legfeljebb 90 napon belüli időpontot és 1–2 tanórát, egy napon belül.';
    end if;
    week_start:=date_trunc('week',t);
    hour_limit:=case when student.booking_plan='intensive' then 8 else 4 end;
    session_limit:=case when student.booking_plan='intensive' then 4 else 3 end;
    select coalesce(sum(x.lesson_hours),0),count(*) into booked_hours,booked_count
      from public.lesson_bookings x
      where x.student_user_id=s and x.id is distinct from p_id
        and x.starts_at>=week_start and x.starts_at<week_start+interval '7 days'
        and (x.status='approved' or (x.status in ('pending','proposed') and x.starts_at>local_now));
    if booked_hours+h>hour_limit or booked_count+1>session_limit then
      raise exception 'A heti keret túllépése: legfeljebb % tanóra és % alkalom.', hour_limit,session_limit;
    end if;
    if exists (select 1 from public.lesson_bookings x
      where x.id is distinct from p_id and x.is_test=student.is_test_account
        and (x.status='approved' or (x.status in ('pending','proposed') and x.starts_at>local_now))
        and (x.student_user_id=s or (x.instructor_user_id=i and x.status in ('approved','proposed')))
        and x.starts_at<t+h*interval '50 minutes' and t<x.starts_at+x.lesson_hours*interval '50 minutes') then
      raise exception 'Az időpont egy másik foglalással ütközik. Válassz másik időpontot.';
    end if;
  end if;
  if p_action='request' then
    insert into public.lesson_bookings(student_user_id,instructor_user_id,starts_at,requested_at,lesson_hours,status,is_test)
      values(s,i,t,t,h,next_status,student.is_test_account) returning id into p_id;
  else
    update public.lesson_bookings set starts_at=t,status=next_status,updated_at=now() where id=p_id;
  end if;
  return p_id;
end;
$$;
revoke all on function public.booking_action(text,uuid,uuid,timestamp,integer) from public,anon;
grant execute on function public.booking_action(text,uuid,uuid,timestamp,integer) to authenticated;

create or replace function public.booking_set_plan(p_student uuid,p_plan text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Csak az iskolavezető módosíthat képzési típust.'; end if;
  if p_plan is null or p_plan not in ('standard','intensive') then raise exception 'Érvénytelen képzési típus.'; end if;
  perform pg_advisory_xact_lock(7261226);
  if p_plan='standard' and exists (
    select 1 from public.lesson_bookings b where b.student_user_id=p_student
      and b.starts_at>=date_trunc('week',now() at time zone 'Europe/Budapest')
      and (b.status='approved' or (b.status in ('pending','proposed') and b.starts_at>now() at time zone 'Europe/Budapest'))
      group by date_trunc('week',b.starts_at) having sum(b.lesson_hours)>4 or count(*)>3
  ) then raise exception 'A meglévő foglalások meghaladják a normál heti keretet.'; end if;
  update public.mobile_profiles set booking_plan=p_plan where user_id=p_student and role='student';
  if not found then raise exception 'A tanuló nem található.'; end if;
end;
$$;
revoke all on function public.booking_set_plan(uuid,text) from public,anon;
grant execute on function public.booking_set_plan(uuid,text) to authenticated;
commit;
