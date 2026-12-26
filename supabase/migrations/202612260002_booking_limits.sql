-- Editable weekly lesson booking quotas. Existing bookings and plan assignments are preserved.
-- Booking writes, plan changes and quota changes are serialized by the same transaction lock.
begin;

-- Read-only oversight from the existing trusted server-side admin client.
grant select on public.lesson_bookings to service_role;

create table if not exists public.booking_limits (
  plan text primary key check (plan in ('standard','intensive')),
  weekly_hours smallint not null check (weekly_hours between 1 and 28),
  weekly_sessions smallint not null check (weekly_sessions between 1 and 28),
  updated_at timestamptz not null default now()
);
alter table public.booking_limits enable row level security;
revoke all on public.booking_limits from public, anon, authenticated, service_role;
insert into public.booking_limits(plan,weekly_hours,weekly_sessions)
values ('standard',4,3), ('intensive',8,4)
on conflict (plan) do nothing;

-- Only the school administrator may read the entire configuration or change it.
-- Students receive only their own plan's limits from booking_dashboard().
create or replace function public.booking_admin_limits()
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare result jsonb;
begin
  if not coalesce(public.is_admin(),false) then raise exception 'Csak az iskolavezető módosíthat vagy tekinthet meg foglalási beállításokat.'; end if;
  select jsonb_object_agg(l.plan,jsonb_build_object('hours',l.weekly_hours,'sessions',l.weekly_sessions))
    into result from public.booking_limits l;
  return result;
end;
$$;
revoke all on function public.booking_admin_limits() from public,anon;
grant execute on function public.booking_admin_limits() to authenticated;

-- Save the two plan limits together. Decreasing a limit must not invalidate any
-- pending/proposed future or approved current/future week reservation. Past
-- pending and proposed requests, declined/cancelled bookings do not count.
create or replace function public.booking_update_limits(
  p_standard_hours integer, p_standard_sessions integer,
  p_intensive_hours integer, p_intensive_sessions integer
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  local_now timestamp := now() at time zone 'Europe/Budapest';
  blocked_plan text;
begin
  if not coalesce(public.is_admin(),false) then raise exception 'Csak az iskolavezető módosíthat foglalási beállításokat.'; end if;
  if p_standard_hours is null or p_standard_sessions is null or p_intensive_hours is null or p_intensive_sessions is null
     or p_standard_hours not between 1 and 28 or p_standard_sessions not between 1 and 28
     or p_intensive_hours not between 1 and 28 or p_intensive_sessions not between 1 and 28 then
    raise exception 'A heti tanórák és alkalmak kerete egész szám legyen, 1 és 28 között.';
  end if;
  perform pg_advisory_xact_lock(7261226);
  with proposed(plan, hours, sessions) as (
    values ('standard',p_standard_hours,p_standard_sessions), ('intensive',p_intensive_hours,p_intensive_sessions)
  )
  select p.plan into blocked_plan
    from public.lesson_bookings b
    join public.mobile_profiles s on s.user_id=b.student_user_id and s.role='student'
    join proposed p on p.plan=s.booking_plan
    where b.starts_at>=date_trunc('week',local_now)
      and (b.status='approved' or (b.status in ('pending','proposed') and b.starts_at>local_now))
    group by p.plan,p.hours,p.sessions,b.student_user_id,date_trunc('week',b.starts_at)
    having sum(b.lesson_hours)>p.hours or count(*)>p.sessions
    limit 1;
  if blocked_plan is not null then
    raise exception 'A(z) % képzés meglévő foglalásai meghaladják az új heti keretet. Előbb egyeztesd az érintett időpontokat.',
      case when blocked_plan='intensive' then 'intenzív' else 'normál' end;
  end if;
  update public.booking_limits set weekly_hours=p_standard_hours,weekly_sessions=p_standard_sessions,updated_at=now() where plan='standard';
  update public.booking_limits set weekly_hours=p_intensive_hours,weekly_sessions=p_intensive_sessions,updated_at=now() where plan='intensive';
  return public.booking_admin_limits();
end;
$$;
revoke all on function public.booking_update_limits(integer,integer,integer,integer) from public,anon;
grant execute on function public.booking_update_limits(integer,integer,integer,integer) to authenticated;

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
    'limits',(select jsonb_build_object('hours',l.weekly_hours,'sessions',l.weekly_sessions) from public.booking_limits l where l.plan=me.booking_plan),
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
    select l.weekly_hours,l.weekly_sessions into hour_limit,session_limit
      from public.booking_limits l where l.plan=student.booking_plan;
    if not found then raise exception 'A heti foglalási keret nem érhető el.'; end if;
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
declare
  hour_limit integer; session_limit integer;
  local_now timestamp := now() at time zone 'Europe/Budapest';
begin
  if not coalesce(public.is_admin(),false) then raise exception 'Csak az iskolavezető módosíthat képzési típust.'; end if;
  if p_plan is null or p_plan not in ('standard','intensive') then raise exception 'Érvénytelen képzési típus.'; end if;
  perform pg_advisory_xact_lock(7261226);
  select l.weekly_hours,l.weekly_sessions into hour_limit,session_limit from public.booking_limits l where l.plan=p_plan;
  if not found then raise exception 'A heti foglalási keret nem érhető el.'; end if;
  if exists (
    select 1 from public.lesson_bookings b where b.student_user_id=p_student
      and b.starts_at>=date_trunc('week',local_now)
      and (b.status='approved' or (b.status in ('pending','proposed') and b.starts_at>local_now))
      group by date_trunc('week',b.starts_at) having sum(b.lesson_hours)>hour_limit or count(*)>session_limit
  ) then raise exception 'A meglévő foglalások meghaladják a választott képzés heti keretét.'; end if;
  update public.mobile_profiles set booking_plan=p_plan where user_id=p_student and role='student';
  if not found then raise exception 'A tanuló nem található.'; end if;
end;
$$;
revoke all on function public.booking_set_plan(uuid,text) from public,anon;
grant execute on function public.booking_set_plan(uuid,text) to authenticated;
commit;
