-- Change detection for the Kestra search-sync flow (kestra/flows/search-sync.yml).
--
-- Search documents are joins and aggregates over many tables, most without an
-- updated_at, and rows are hard-deleted. So instead of a timestamp window, each
-- run builds every document and compares it with what was last synced. That
-- catches inserts, updates (including in joined tables) and deletes exactly.
--
-- documents() must produce the same documents as the seeders in ./seeds.
--
-- Everything is a function rather than a view: function bodies create no
-- dependencies, so they never block pg_restore --clean or schema changes.
-- Installed by scripts/stack-init.ts, which fills in {{ACTIVE_TERMS}}.

create schema if not exists search_sync;

create table if not exists search_sync.synced (
   index_name text not null,
   doc_id text not null,
   hash text, -- null forces a re-send
   primary key (index_name, doc_id)
);

create table if not exists search_sync.pending (
   index_name text not null,
   doc_id text not null,
   doc jsonb, -- null means delete
   hash text,
   primary key (index_name, doc_id)
);

create or replace function search_sync.is_placeholder(name text) returns boolean
language sql immutable as $$
   select coalesce(lower(btrim(name)), '') in (
      '', 'staff', 'tba', 'tbd', 'to be announced', 'to be determined',
      'instructor tba', 'instructor tbd'
   )
$$;

-- node-postgres hands bigint and numeric to the seeders as strings, so the
-- indexed documents contain strings for them. Match that.
create or replace function search_sync.stringify(doc jsonb, variadic keys text[])
returns jsonb language sql immutable as $$
   select doc || coalesce(
      jsonb_object_agg(k, to_jsonb(doc ->> k)), '{}'
   ) from unnest(keys) k
$$;

create or replace function search_sync.documents(idx text)
returns table (doc_id text, doc jsonb) language plpgsql as $$
begin
   case idx
   when 'companies' then
      refresh materialized view public.meili_companies_m_idx;
      return query
      select c.company_id::text, search_sync.stringify(
         to_jsonb(c),
         'total_reviews', 'positions_reviewed', 'total_submissions',
         'avg_compensation', 'median_compensation', 'omega_score',
         'satisfaction_score', 'trust_score', 'integrity_score', 'growth_score',
         'work_life_score', 'avg_rating_overall', 'pct_would_recommend',
         'pct_description_accurate', 'avg_days_per_week', 'pct_overtime_required'
      )
      from public.meili_companies_m_idx c;

   when 'professors' then
      refresh materialized view public.meili_professors_m_idx;
      return query
      select p.id::text, search_sync.stringify(
         to_jsonb(p),
         'avg_rating', 'avg_difficulty', 'weighted_score',
         'total_sections_taught', 'total_courses_taught', 'total_terms_active'
      )
      from public.meili_professors_m_idx p
      where not search_sync.is_placeholder(p.name)
         and p.most_recent_term::text = any ('{{{ACTIVE_TERMS}}}'::text[]);

   when 'sections' then
      refresh materialized view public.meili_sections_m_idx;
      return query
      select distinct on (s.term, s.crn)
         s.term || '_' || s.crn,
         to_jsonb(s) || jsonb_build_object(
            'id', s.term || '_' || s.crn,
            'credits', trim_scale(s.credits::numeric),
            'instructors', (
               select coalesce(jsonb_agg(i order by i ->> 'id'), '[]')
               from jsonb_array_elements(s.instructors::jsonb) i
               where not search_sync.is_placeholder(i ->> 'name')
            )
         )
      from public.meili_sections_m_idx s
      where s.term = any ('{{{ACTIVE_TERMS}}}'::text[])
      order by s.term, s.crn, s::text;

   when 'courses' then
      return query
      with prereq as (
         select p.course_id,
            jsonb_agg(c.subject_id || ' ' || c.course_number order by c.subject_id, c.course_number) as codes,
            string_agg(c.subject_id || ' ' || c.course_number, ' ' order by c.subject_id, c.course_number) as codes_text
         from public.course_prerequisites p
         join public.course c on c.id = p.prerequisite_course_id
         group by p.course_id
      ), coreq as (
         select p.course_id,
            jsonb_agg(c.subject_id || ' ' || c.course_number order by c.subject_id, c.course_number) as codes,
            string_agg(c.subject_id || ' ' || c.course_number, ' ' order by c.subject_id, c.course_number) as codes_text
         from public.course_corequisites p
         join public.course c on c.id = p.corequisite_course_id
         group by p.course_id
      )
      select c.id::text, jsonb_build_object(
         'id', c.id,
         'subject_id', c.subject_id,
         'course_number', c.course_number,
         'title', c.title,
         'description', c.description,
         'credits', trim_scale(c.credits::numeric),
         'credit_range', c.credit_range,
         'course', c.subject_id || ' ' || c.course_number,
         'repeat_status', c.repeat_status,
         'restrictions', c.restrictions,
         'writing_intensive', c.writing_intensive,
         'subject_name', s.name,
         'college_id', g.id,
         'college_name', g.name,
         'prerequisites', coalesce(prereq.codes, '[]'),
         'corequisites', coalesce(coreq.codes, '[]'),
         'searchableText', concat_ws(' ',
            c.subject_id || ' ' || c.course_number,
            nullif(c.title, ''), nullif(c.description, ''), nullif(s.name, ''),
            prereq.codes_text, coreq.codes_text
         )
      )
      from public.course c
      join public.subject s on s.id = c.subject_id
      join public.college g on g.id = s.college_id
      left join prereq on prereq.course_id = c.id
      left join coreq on coreq.course_id = c.id;

   when 'submissions' then
      return query
      select s.id::text, jsonb_build_object(
         'id', s.id,
         'year', s.year,
         'coop_year', s.coop_year,
         'coop_cycle', s.coop_cycle,
         'program_level', s.program_level,
         'work_hours', s.work_hours,
         'compensation', s.compensation,
         'other_compensation', s.other_compensation,
         'details', s.details,
         'company_id', c.id,
         'company_name', c.name,
         'position_id', p.id,
         'position_name', p.name,
         'city', l.city,
         'state', l.state,
         'state_code', l.state_code
      )
      from public.submission s
      left join public.position p on p.id = s.position_id
      left join public.location l on l.id = s.location_id
      left join public.company c on c.id = p.company_id;

   when 'positions' then
      return query
      select p.id::text, jsonb_build_object(
         'position_id', p.id,
         'position_name', p.name,
         'company_id', p.company_id,
         'company_name', c.name
      )
      from public.position p
      join public.company c on c.id = p.company_id;

   when 'locations' then
      return query
      select l.id::text, jsonb_build_object(
         'location_id', l.id,
         'city', l.city,
         'state', l.state,
         'state_code', l.state_code,
         'label', l.city || ', ' || l.state_code
      )
      from public.location l;
   end case;
end
$$;

-- Works out what has to change in an index and returns the query that reads the
-- changed documents back, one column per field. With resend, every document is
-- sent again, which repairs an index modified behind the sync's back.
drop function if exists search_sync.plan(text, boolean);
create function search_sync.plan(idx text, resend boolean default false)
returns table (upserts bigint, deletes bigint, delete_ids text, upsert_sql text)
language plpgsql as $$
begin
   delete from search_sync.pending where index_name = idx;

   insert into search_sync.pending (index_name, doc_id, doc, hash)
   select idx, coalesce(d.doc_id, s.doc_id), d.doc, d.hash
   from (
      select x.doc_id, x.doc, md5(x.doc::text) as hash
      from search_sync.documents(idx) x
   ) d
   full join (
      select y.doc_id, y.hash from search_sync.synced y where y.index_name = idx
   ) s on s.doc_id = d.doc_id
   where d.doc_id is null
      or resend
      or s.hash is distinct from d.hash;

   return query
   select
      count(*) filter (where p.doc is not null),
      count(*) filter (where p.doc is null),
      (jsonb_agg(p.doc_id) filter (where p.doc is null))::text,
      format(
         'select %s from search_sync.pending where index_name = %L and doc is not null',
         (
            select string_agg(format('doc -> %L as %I', k, k), ', ')
            from jsonb_object_keys((
               select q.doc from search_sync.pending q
               where q.index_name = idx and q.doc is not null limit 1
            )) k
         ),
         idx
      )
   from search_sync.pending p
   where p.index_name = idx;
end
$$;

-- Called only after Meilisearch accepted the changes, so a failed run is simply
-- picked up again by the next one.
create or replace function search_sync.commit(idx text)
returns void language plpgsql as $$
begin
   insert into search_sync.synced (index_name, doc_id, hash)
   select index_name, doc_id, hash from search_sync.pending
   where index_name = idx and doc is not null
   on conflict (index_name, doc_id) do update set hash = excluded.hash;

   delete from search_sync.synced s using search_sync.pending p
   where p.index_name = idx and p.doc is null
      and s.index_name = idx and s.doc_id = p.doc_id;

   delete from search_sync.pending where index_name = idx;
end
$$;
