-- 010 — Exámenes de opción múltiple por lección (opcionales).
--
-- • `lesson_quizzes`: preguntas + respuesta correcta. Solo el staff lee/escribe la
--   tabla; los alumnos NUNCA la leen directo (no verían las respuestas).
-- • `get_lesson_quiz(lesson_id)`: devuelve el examen SIN respuestas correctas.
-- • `submit_lesson_quiz(lesson_id, answers)`: califica en el servidor, guarda el
--   intento y, si aprueba, marca la lección como completada.
-- • `quiz_attempts`: historial de intentos; cada alumno ve solo los suyos.
-- • Un alumno no puede marcar a mano como completada una lección de examen:
--   solo `submit_lesson_quiz` (al aprobar) o el staff.
--
-- Forma de `questions` (jsonb array):
--   [{ "id": "q_1", "text": "¿…?", "explanation": "…",
--      "correct_option_id": "o_2",
--      "options": [{ "id": "o_1", "text": "…" }, { "id": "o_2", "text": "…" }] }]

-- ---------- lesson_quizzes ----------
create table public.lesson_quizzes (
  lesson_id uuid primary key references public.lessons (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  pass_percent smallint not null default 70,
  show_correct_answers boolean not null default true,
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lesson_quizzes_pass_percent_check check (pass_percent between 1 and 100),
  constraint lesson_quizzes_questions_array_check check (jsonb_typeof(questions) = 'array')
);

create index lesson_quizzes_course_id_idx on public.lesson_quizzes (course_id);

create trigger lesson_quizzes_set_updated_at
before update on public.lesson_quizzes
for each row execute function public.set_updated_at();

create or replace function public.lesson_quizzes_enforce_course_match()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.lessons l
    where l.id = new.lesson_id
      and l.course_id = new.course_id
  ) then
    raise exception 'lesson_quizzes.course_id debe coincidir con el curso de la lección';
  end if;
  return new;
end;
$$;

create trigger lesson_quizzes_enforce_course_match
before insert or update of lesson_id, course_id on public.lesson_quizzes
for each row execute function public.lesson_quizzes_enforce_course_match();

alter table public.lesson_quizzes enable row level security;

create policy lesson_quizzes_staff_all
  on public.lesson_quizzes for all
  using (public.is_course_staff())
  with check (public.is_course_staff());

revoke all on public.lesson_quizzes from anon;
grant select, insert, update, delete on public.lesson_quizzes to authenticated;
grant all on public.lesson_quizzes to postgres, service_role;

-- ---------- quiz_attempts ----------
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  score integer not null,
  total integer not null,
  percent smallint not null,
  passed boolean not null,
  pass_percent smallint not null,
  answers jsonb not null default '{}'::jsonb,
  results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index quiz_attempts_user_lesson_idx
  on public.quiz_attempts (user_id, lesson_id, created_at desc);
create index quiz_attempts_course_id_idx on public.quiz_attempts (course_id);

alter table public.quiz_attempts enable row level security;

-- Lectura: cada quien sus intentos; el staff, todos. Sin políticas de escritura:
-- los intentos solo se crean con `submit_lesson_quiz`.
create policy quiz_attempts_select_own_or_staff
  on public.quiz_attempts for select
  using (user_id = auth.uid() or public.is_course_staff());

revoke all on public.quiz_attempts from anon, authenticated;
grant select on public.quiz_attempts to authenticated;
grant all on public.quiz_attempts to postgres, service_role;

-- ---------- Acceso a un examen (interno) ----------
create or replace function public.quiz_lesson_access(p_lesson_id uuid)
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_course_id uuid;
  v_lesson_status public.lesson_status;
  v_course_status public.course_status;
  v_is_preview boolean;
begin
  if v_uid is null then
    raise exception 'Inicia sesión para hacer el examen.' using errcode = '42501';
  end if;

  select l.course_id, l.status, c.status, l.is_preview
    into v_course_id, v_lesson_status, v_course_status, v_is_preview
  from public.lessons l
  join public.courses c on c.id = l.course_id
  where l.id = p_lesson_id;

  if v_course_id is null then
    raise exception 'Examen no encontrado.' using errcode = 'P0002';
  end if;

  if public.is_course_staff() then
    return v_course_id;
  end if;

  if v_lesson_status = 'published'::public.lesson_status
     and v_course_status = 'published'::public.course_status
     and (v_is_preview or public.has_course_access(v_uid, v_course_id)) then
    return v_course_id;
  end if;

  raise exception 'No tienes acceso a este examen.' using errcode = '42501';
end;
$$;

revoke execute on function public.quiz_lesson_access(uuid) from public, anon, authenticated;

-- ---------- Examen para el alumno (sin respuestas) ----------
create or replace function public.get_lesson_quiz(p_lesson_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_quiz public.lesson_quizzes%rowtype;
begin
  perform public.quiz_lesson_access(p_lesson_id);

  select * into v_quiz from public.lesson_quizzes where lesson_id = p_lesson_id;
  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'lesson_id', v_quiz.lesson_id,
    'pass_percent', v_quiz.pass_percent,
    'show_correct_answers', v_quiz.show_correct_answers,
    'questions', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', q.value ->> 'id',
          'text', q.value ->> 'text',
          'options', coalesce((
            select jsonb_agg(
              jsonb_build_object('id', o.value ->> 'id', 'text', o.value ->> 'text')
              order by o.ordinality
            )
            from jsonb_array_elements(
              case when jsonb_typeof(q.value -> 'options') = 'array'
                   then q.value -> 'options' else '[]'::jsonb end
            ) with ordinality as o(value, ordinality)
          ), '[]'::jsonb)
        )
        order by q.ordinality
      )
      from jsonb_array_elements(v_quiz.questions) with ordinality as q(value, ordinality)
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.get_lesson_quiz(uuid) from public, anon;
grant execute on function public.get_lesson_quiz(uuid) to authenticated;

-- ---------- Enviar respuestas: califica en el servidor ----------
create or replace function public.submit_lesson_quiz(p_lesson_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_course_id uuid;
  v_quiz public.lesson_quizzes%rowtype;
  v_answers jsonb := coalesce(p_answers, '{}'::jsonb);
  v_q jsonb;
  v_selected text;
  v_correct text;
  v_is_correct boolean;
  v_total integer := 0;
  v_score integer := 0;
  v_percent integer;
  v_passed boolean;
  v_results jsonb := '[]'::jsonb;
  v_attempt_id uuid;
  v_created_at timestamptz;
begin
  v_course_id := public.quiz_lesson_access(p_lesson_id);

  select * into v_quiz from public.lesson_quizzes where lesson_id = p_lesson_id;
  if not found then
    raise exception 'Este examen todavía no tiene preguntas.' using errcode = 'P0002';
  end if;

  if jsonb_typeof(v_answers) <> 'object' then
    v_answers := '{}'::jsonb;
  end if;

  for v_q in
    select q.value
    from jsonb_array_elements(v_quiz.questions) with ordinality as q(value, ordinality)
    order by q.ordinality
  loop
    v_total := v_total + 1;
    v_selected := v_answers ->> (v_q ->> 'id');
    v_correct := v_q ->> 'correct_option_id';
    v_is_correct := v_selected is not null and v_selected = v_correct;
    if v_is_correct then
      v_score := v_score + 1;
    end if;

    v_results := v_results || jsonb_build_array(
      jsonb_strip_nulls(
        jsonb_build_object(
          'question_id', v_q ->> 'id',
          'selected_option_id', v_selected,
          'is_correct', v_is_correct,
          'correct_option_id',
            case when v_quiz.show_correct_answers then v_correct end,
          'explanation',
            case when v_quiz.show_correct_answers
                 then nullif(trim(coalesce(v_q ->> 'explanation', '')), '') end
        )
      )
    );
  end loop;

  if v_total = 0 then
    raise exception 'Este examen todavía no tiene preguntas.' using errcode = 'P0002';
  end if;

  v_percent := round(v_score * 100.0 / v_total);
  v_passed := v_percent >= v_quiz.pass_percent;

  insert into public.quiz_attempts (
    user_id, course_id, lesson_id, score, total, percent, passed,
    pass_percent, answers, results
  )
  values (
    v_uid, v_course_id, p_lesson_id, v_score, v_total, v_percent, v_passed,
    v_quiz.pass_percent, v_answers, v_results
  )
  returning id, created_at into v_attempt_id, v_created_at;

  if v_passed then
    -- Permiso de un solo uso (dura esta transacción) para el trigger de progreso.
    perform set_config('app.quiz_grading', 'on', true);
    insert into public.lesson_progress (
      user_id, course_id, lesson_id, status, progress_percentage,
      last_opened_at, completed_at
    )
    values (
      v_uid, v_course_id, p_lesson_id, 'completed'::public.lesson_progress_status, 100,
      now(), now()
    )
    on conflict (user_id, course_id, lesson_id) do update
      set status = 'completed'::public.lesson_progress_status,
          progress_percentage = 100,
          last_opened_at = now(),
          completed_at = coalesce(public.lesson_progress.completed_at, now());
  end if;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'score', v_score,
    'total', v_total,
    'percent', v_percent,
    'passed', v_passed,
    'pass_percent', v_quiz.pass_percent,
    'results', v_results,
    'created_at', v_created_at
  );
end;
$$;

revoke execute on function public.submit_lesson_quiz(uuid, jsonb) from public, anon;
grant execute on function public.submit_lesson_quiz(uuid, jsonb) to authenticated;

-- ---------- Lección de examen: solo se completa aprobando ----------
create or replace function public.lesson_progress_guard_quiz()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Un alumno no puede "mover" una fila de progreso a otra lección o curso
  -- (p. ej. pasar una lección completada al examen).
  if tg_op = 'UPDATE'
     and auth.uid() is not null
     and not public.is_course_staff()
     and (new.lesson_id is distinct from old.lesson_id
          or new.course_id is distinct from old.course_id
          or new.user_id is distinct from old.user_id) then
    raise exception 'No se puede cambiar la lección de un registro de progreso.'
      using errcode = '42501';
  end if;

  if new.status::text = 'completed'
     and (tg_op = 'INSERT' or old.status::text is distinct from 'completed')
     and auth.uid() is not null
     and coalesce(current_setting('app.quiz_grading', true), '') <> 'on'
     and not public.is_course_staff()
     and exists (
       select 1 from public.lessons l
       where l.id = new.lesson_id and l.file_type::text = 'quiz'
     ) then
    raise exception 'Esta lección se completa al aprobar el examen.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke execute on function public.lesson_progress_guard_quiz() from public, anon, authenticated;

create trigger lesson_progress_guard_quiz
before insert or update on public.lesson_progress
for each row execute function public.lesson_progress_guard_quiz();
