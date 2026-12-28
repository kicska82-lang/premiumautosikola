-- Anonymous-by-design reporting; session IDs are random, purpose-limited pseudonyms.
-- No IP, full URL, user agent, form fields, or user account IDs are stored here.
create table if not exists public.site_traffic (
  day date not null,
  session_id uuid not null,
  source text not null check(source in ('Google','Facebook','Instagram','Egyéb kereső','Egyéb hivatkozás','Közvetlen / ismeretlen')),
  path text not null check(length(path)<=85 and (path in ('/','/kepzesek','/arlista','/kreta-ejogsi','/ajandekutalvany','/kepzesi-mutatok','/forgalmi-helyzetek','/jelentkezes','/erdeklodes') or path ~ '^/kepzesek/[a-z0-9-]{1,70}$')),
  event text not null check(event in ('page','enrollment','callback','phone','email')),
  primary key(day,session_id,path,event)
);
alter table public.site_traffic enable row level security;
revoke all on public.site_traffic from public, anon, authenticated;
grant select,insert,delete on public.site_traffic to service_role;
create or replace function public.record_site_traffic(p_session uuid,p_source text,p_path text,p_event text)
returns void language plpgsql security invoker set search_path='' as $$
declare today date := (now() at time zone 'Europe/Budapest')::date;
begin
 delete from public.site_traffic where day < today-89;
 insert into public.site_traffic(day,session_id,source,path,event)
 values(today,p_session,p_source,p_path,p_event)
 on conflict (day,session_id,path,event) do nothing;
end; $$;
revoke all on function public.record_site_traffic(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.record_site_traffic(uuid,text,text,text) to service_role;
create or replace function public.site_traffic_report(p_days integer default 30)
returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 delete from public.site_traffic where day < (now() at time zone 'Europe/Budapest')::date-89;
 return (with bounds as (
 select (now() at time zone 'Europe/Budapest')::date today,
 greatest(1,least(90,coalesce(p_days,30))) days
 ), filtered as (
 select t.* from public.site_traffic t,bounds b where t.day between b.today-b.days+1 and b.today
 ), days as (
 select day,count(distinct session_id) filter(where event='page') visits,count(*) filter(where event='page') views from filtered group by day
 ), pp as (
 select path,count(*) views from filtered where event='page' group by path order by views desc,path limit 12
 ), src as (
 select distinct on(day,session_id) day,session_id,source
 from filtered where event='page' order by day,session_id,source
 ), ss as (
 select source,count(*) visits from src group by source order by visits desc,source
 )
 select jsonb_build_object(
 'visits',(select count(*) from src),
 'pageViews',(select count(*) from filtered where event='page'),
 'enrollment',(select count(distinct (day,session_id)) from filtered where event='enrollment'),
 'callback',(select count(distinct (day,session_id)) from filtered where event='callback'),
 'phone',(select count(distinct (day,session_id)) from filtered where event='phone'),
 'email',(select count(distinct (day,session_id)) from filtered where event='email'),
 'days',coalesce((select jsonb_agg(jsonb_build_object('day',g.day,'visits',coalesce(d.visits,0),'pageViews',coalesce(d.views,0)) order by g.day)
 from bounds b cross join lateral generate_series(b.today-b.days+1,b.today,interval '1 day') as g(day) left join days d on d.day=g.day::date),'[]'::jsonb),
 'pages',coalesce((select jsonb_agg(to_jsonb(pp) order by views desc,path) from pp),'[]'::jsonb),
 'sources',coalesce((select jsonb_agg(to_jsonb(ss) order by visits desc,source) from ss),'[]'::jsonb)
 ) );
end; $$;
revoke all on function public.site_traffic_report(integer) from public,anon,authenticated;
grant execute on function public.site_traffic_report(integer) to service_role;
