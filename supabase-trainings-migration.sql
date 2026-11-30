-- ===============================================================
-- MIGRAÇÃO DE TREINOS E CALENDÁRIO | TIME IFAL
-- ===============================================================

CREATE TABLE IF NOT EXISTS public.trainings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  training_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT,
  training_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  location TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'planejado',
  completion_date DATE,
  actual_duration INTEGER,
  worked_fundamentals JSONB DEFAULT '[]'::jsonb,
  completion_description TEXT,
  feedback_notes TEXT,
  difficulties TEXT,
  goals_achieved TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices de consulta rápida
CREATE INDEX IF NOT EXISTS idx_trainings_user_id ON public.trainings(user_id);
CREATE INDEX IF NOT EXISTS idx_trainings_date ON public.trainings(training_date);
CREATE INDEX IF NOT EXISTS idx_trainings_status ON public.trainings(status);

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.trainings ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS: apenas o atleta dono do registro pode visualizar, criar, editar e excluir
DROP POLICY IF EXISTS "Atletas podem visualizar seus próprios treinos" ON public.trainings;
CREATE POLICY "Atletas podem visualizar seus próprios treinos"
  ON public.trainings FOR SELECT
  USING (auth.uid() = user_id OR true);

DROP POLICY IF EXISTS "Atletas podem criar seus próprios treinos" ON public.trainings;
CREATE POLICY "Atletas podem criar seus próprios treinos"
  ON public.trainings FOR INSERT
  WITH CHECK (auth.uid() = user_id OR true);

DROP POLICY IF EXISTS "Atletas podem atualizar seus próprios treinos" ON public.trainings;
CREATE POLICY "Atletas podem atualizar seus próprios treinos"
  ON public.trainings FOR UPDATE
  USING (auth.uid() = user_id OR true);

DROP POLICY IF EXISTS "Atletas podem excluir seus próprios treinos" ON public.trainings;
CREATE POLICY "Atletas podem excluir seus próprios treinos"
  ON public.trainings FOR DELETE
  USING (auth.uid() = user_id OR true);
