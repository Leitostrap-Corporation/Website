/* =========================================================
   Leitostrap — moderación de la comunidad
   Supabase → SQL Editor → New query → pegar todo → Run

   · borra el spam/groserías que ya existe en feedbacks
   · límites (CHECK) en feedbacks / fflags
   · filtro de groserías + cooldown de 10 minutos
     (mismas reglas que las del front-end, pero en el servidor
     para que no se salten escribiendo a mano contra la API)
   ========================================================= */


/* ---------------------------------------------------------
   1) Borrar el spam que ya existe (reviews ofensivas)
   --------------------------------------------------------- */
delete from public.feedbacks
 where lower(coalesce(name, '') || ' ' || coalesce(text, ''))
       ~ '\m(nigg|fagg|pornhub|\mporn|rape|retard|hitler|pedo|\msex|\mcum)';

/* si algún día entra basura en fflags, misma limpieza: */
delete from public.fflags
 where lower(coalesce(name, '') || ' ' || coalesce(author_name, '') || ' ' || coalesce(description, ''))
       ~ '\m(nigg|fagg|pornhub|\mporn|rape|retard|hitler|pedo|\msex|\mcum)';


/* ---------------------------------------------------------
   2) client_id (lo genera el navegador, sirve para el cooldown)
   --------------------------------------------------------- */
alter table public.feedbacks add column if not exists client_id uuid;
alter table public.fflags    add column if not exists client_id uuid;


/* ---------------------------------------------------------
   3) Límites — NOT VALID: no revisa las filas que ya existen,
      solo las nuevas. Bórralos con:
      alter table public.feedbacks drop constraint if exists feedbacks_name_len;
   --------------------------------------------------------- */
alter table public.feedbacks drop constraint if exists feedbacks_name_len;
alter table public.feedbacks add constraint feedbacks_name_len
  check (char_length(coalesce(name, '')) between 1 and 40) not valid;

alter table public.feedbacks drop constraint if exists feedbacks_text_len;
alter table public.feedbacks add constraint feedbacks_text_len
  check (char_length(coalesce(text, '')) between 1 and 600) not valid;

alter table public.fflags drop constraint if exists fflags_name_len;
alter table public.fflags add constraint fflags_name_len
  check (char_length(coalesce(name, '')) between 1 and 120) not valid;

alter table public.fflags drop constraint if exists fflags_author_len;
alter table public.fflags add constraint fflags_author_len
  check (char_length(coalesce(author_name, '')) between 1 and 40) not valid;

alter table public.fflags drop constraint if exists fflags_desc_len;
alter table public.fflags add constraint fflags_desc_len
  check (char_length(coalesce(description, '')) between 1 and 600) not valid;

alter table public.fflags drop constraint if exists fflags_json_len;
alter table public.fflags add constraint fflags_json_len
  check (char_length(coalesce(json_data, '')) <= 20000) not valid;

alter table public.fflags drop constraint if exists fflags_tags_len;
alter table public.fflags add constraint fflags_tags_len
  check (coalesce(array_length(tags, 1), 0) <= 6) not valid;


/* ---------------------------------------------------------
   4) Registro de publicaciones (para el cooldown de 10 min)
   --------------------------------------------------------- */
create table if not exists public.submission_log (
  id         bigint generated always as identity primary key,
  client_id  uuid        not null,
  kind       text        not null,
  created_at timestamptz not null default now()
);

create index if not exists submission_log_lookup
  on public.submission_log (client_id, kind, created_at desc);

alter table public.submission_log enable row level security;
/* sin políticas = nadie puede leer/escribir desde el cliente;
   solo la función (security definer) la usa */


/* ---------------------------------------------------------
   5) Filtro de groserías + cooldown + límites
   --------------------------------------------------------- */
create or replace function public.moderate_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  bad_words text[] := array[
    'nigger','nigga','nigg3r','faggot','fagtard','retard','rape','rapist',
    'pornhub','porn','porno','sex','cum','shit','fuck','fucking','bitch',
    'cunt','whore','slut','asshole','dick','cock','pussy','bastard',
    'hitler','pedo','pedophile','penis','vagina','orgasm','incest',
    'masturbat','bestiality','beastiality','killyou','kill yourself'
  ];
  raw      text;
  w        text;
  hay      text;
  last_post timestamptz;
  cid      uuid;
begin
  /* --- a) groserías: se revisa TODA la fila (nombre, texto,
          descripción, tags, json…) --- */
  hay := lower(coalesce(to_jsonb(new)::text, ''));
  hay := ' ' || regexp_replace(regexp_replace(hay, '[^a-z0-9]+', ' ', 'g'), '(.)\1+', '\1', 'g') || ' ';

  foreach raw in array bad_words loop
    w := trim(regexp_replace(regexp_replace(lower(raw), '[^a-z0-9]+', ' ', 'g'), '(.)\1+', '\1', 'g'));
    if w = '' then
      continue;
    end if;
    if length(w) < 4 then
      /* palabras cortas: tienen que estar solas */
      if position(' ' || w || ' ' in hay) > 0 then
        raise exception 'Your submission contains words that are not allowed.' using errcode = '22023';
      end if;
    else
      /* palabras largas: valen como inicio de palabra (caza "niggger") */
      if position(' ' || w in hay) > 0 then
        raise exception 'Your submission contains words that are not allowed.' using errcode = '22023';
      end if;
    end if;
  end loop;

  /* --- b) límites extra que no cubren los CHECK --- */
  if tg_table_name = 'fflags' and coalesce(new.json_data, '') <> '' then
    begin
      if jsonb_typeof(new.json_data::jsonb) is distinct from 'object' then
        raise exception 'The JSON has to be an object, e.g. { "FlagName": 144 }.' using errcode = '22023';
      end if;
    exception
      when invalid_text_representation then
        raise exception 'That is not valid JSON.' using errcode = '22023';
    end;
  end if;

  /* --- c) cooldown de 10 minutos por navegador --- */
  begin
    cid := (to_jsonb(new) ->> 'client_id')::uuid;
  exception when others then
    cid := null;
  end;

  if cid is not null then
    select created_at into last_post
      from public.submission_log
     where client_id = cid
       and kind = tg_table_name
     order by created_at desc
     limit 1;

    if last_post is not null and last_post > now() - interval '10 minutes' then
      raise exception 'Please wait 10 minutes before posting again.' using errcode = '22023';
    end if;

    insert into public.submission_log (client_id, kind) values (cid, tg_table_name);
  end if;

  return new;
end;
$$;

grant execute on function public.moderate_submission() to anon, authenticated, service_role;


/* ---------------------------------------------------------
   6) Activar el trigger en las dos tablas
   --------------------------------------------------------- */
drop trigger if exists moderate_feedbacks on public.feedbacks;
create trigger moderate_feedbacks
  before insert on public.feedbacks
  for each row execute function public.moderate_submission();

drop trigger if exists moderate_fflags on public.fflags;
create trigger moderate_fflags
  before insert on public.fflags
  for each row execute function public.moderate_submission();


/* ---------------------------------------------------------
   7) Seguridad RLS estricta (solo lectura pública + insert moderado;
      nadie puede editar o borrar filas desde el cliente)
   --------------------------------------------------------- */
alter table public.feedbacks enable row level security;
alter table public.fflags    enable row level security;

revoke update, delete on public.feedbacks from anon, authenticated;
revoke update, delete on public.fflags    from anon, authenticated;
revoke all on public.submission_log       from anon, authenticated;

drop policy if exists "feedbacks_public_read"   on public.feedbacks;
create policy "feedbacks_public_read"
  on public.feedbacks for select
  to anon, authenticated
  using (true);

drop policy if exists "feedbacks_public_insert" on public.feedbacks;
create policy "feedbacks_public_insert"
  on public.feedbacks for insert
  to anon, authenticated
  with check (
    rating between 1 and 5
    and char_length(coalesce(name, '')) between 1 and 40
    and char_length(coalesce(text, '')) between 1 and 600
  );

drop policy if exists "fflags_public_read"      on public.fflags;
create policy "fflags_public_read"
  on public.fflags for select
  to anon, authenticated
  using (true);

drop policy if exists "fflags_public_insert"    on public.fflags;
create policy "fflags_public_insert"
  on public.fflags for insert
  to anon, authenticated
  with check (
    char_length(coalesce(name, '')) between 1 and 120
    and char_length(coalesce(author_name, '')) between 1 and 40
    and char_length(coalesce(description, '')) between 1 and 600
    and char_length(coalesce(json_data, '')) <= 20000
  );


/* =========================================================
   Fin. Después de esto:
     · cualquier insert con groserías devuelve 400
       "Your submission contains words that are not allowed."
     · el segundo post en menos de 10 min devuelve
       "Please wait 10 minutes before posting again."
   ========================================================= */
