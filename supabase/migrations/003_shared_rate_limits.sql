-- Share a rolling one-minute request budget across all app instances.
create table public.rate_limit_buckets (
  bucket text primary key,
  hits timestamptz[] not null default '{}',
  touched_at timestamptz not null default clock_timestamp()
);

create index rate_limit_buckets_touched_at_idx on public.rate_limit_buckets (touched_at);
alter table public.rate_limit_buckets enable row level security;
revoke all on public.rate_limit_buckets from public, anon, authenticated, service_role;

create function public.consume_rate_limits(p_buckets text[], p_limits integer[])
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_now timestamptz;
  v_hits timestamptz[];
  v_i integer;
begin
  if p_buckets is null or p_limits is null
    or cardinality(p_buckets) not between 1 and 2
    or cardinality(p_limits) <> cardinality(p_buckets)
    or array_ndims(p_buckets) <> 1 or array_ndims(p_limits) <> 1
    or array_lower(p_buckets, 1) <> 1 or array_lower(p_limits, 1) <> 1
    or exists (select 1 from unnest(p_buckets) k where k is null or length(k) not between 1 and 160)
    or exists (select 1 from unnest(p_limits) n where n is null or n not between 1 and 1000)
    or cardinality(p_buckets) <> (select count(distinct k) from unnest(p_buckets) k)
  then
    raise exception 'Invalid rate-limit request' using errcode = '22023';
  end if;

  -- Lock all selected buckets in a stable order. Reserve a new row if absent.
  -- A scheduled or competing cleanup might remove a stale row; retry if it did.
  for v_key in select k from unnest(p_buckets) k order by k loop
    loop
      perform 1 from public.rate_limit_buckets where bucket = v_key for update;
      exit when found;
      insert into public.rate_limit_buckets (bucket) values (v_key)
        on conflict (bucket) do nothing;
    end loop;
  end loop;

  v_now := clock_timestamp();
  for v_i in 1..cardinality(p_buckets) loop
    select coalesce(array_agg(h.hit), '{}'::timestamptz[]) into v_hits
      from public.rate_limit_buckets b
      cross join lateral unnest(b.hits) as h(hit)
      where b.bucket = p_buckets[v_i] and h.hit > v_now - interval '1 minute';
    if cardinality(v_hits) >= p_limits[v_i] then
      return false;
    end if;
  end loop;

  -- Consume all applicable limits together, or none if a bucket rejected.
  for v_i in 1..cardinality(p_buckets) loop
    update public.rate_limit_buckets b
      set hits = array_append(array(
        select h.hit from unnest(b.hits) as h(hit) where h.hit > v_now - interval '1 minute'
      ), v_now), touched_at = v_now
      where b.bucket = p_buckets[v_i];
  end loop;

  -- Incremental pruning avoids unbounded stale buckets without a cron dependency.
  if random() < 0.02 then
    delete from public.rate_limit_buckets
      where bucket in (
        select bucket from public.rate_limit_buckets
        where touched_at < v_now - interval '1 day'
        order by touched_at limit 500 for update skip locked
      );
  end if;
  return true;
end;
$$;

revoke all on function public.consume_rate_limits(text[], integer[]) from public, anon, authenticated, service_role;
grant execute on function public.consume_rate_limits(text[], integer[]) to service_role;
