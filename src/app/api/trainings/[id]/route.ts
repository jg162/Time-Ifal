import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getTrainingById, updateTraining, deleteTraining } from '@/lib/db';
import { TrainingStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

type Ctx = { params: { id: string } };

export async function GET(request: NextRequest, { params }: Ctx) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const training = await getTrainingById(params.id, user.id);
    if (!training) {
      return NextResponse.json({ error: 'Treino não encontrado.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, training });
  } catch (err: any) {
    console.error('Get training by id error:', err);
    return NextResponse.json(
      { error: err?.message || 'Erro ao buscar treino.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const existing = await getTrainingById(params.id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Treino não encontrado ou você não tem permissão para alterá-lo.' }, { status: 404 });
    }

    const body = await request.json();
    const {
      title,
      training_date,
      start_time,
      end_time,
      training_types,
      location,
      description,
      status,
      completion_date,
      actual_duration,
      worked_fundamentals,
      completion_description,
      feedback_notes,
      difficulties,
      goals_achieved,
    } = body || {};

    if (title !== undefined && (!title || typeof title !== 'string' || !title.trim())) {
      return NextResponse.json({ error: 'O nome do treino não pode ficar vazio.' }, { status: 400 });
    }

    if (training_date !== undefined && (!training_date || typeof training_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(training_date.trim()))) {
      return NextResponse.json({ error: 'Data inválida.' }, { status: 400 });
    }

    if (start_time !== undefined && (!start_time || typeof start_time !== 'string' || !start_time.trim())) {
      return NextResponse.json({ error: 'O horário de início não pode ficar vazio.' }, { status: 400 });
    }

    if (status !== undefined && !['planejado', 'realizado', 'cancelado'].includes(status)) {
      return NextResponse.json({ error: 'Situação de treino inválida.' }, { status: 400 });
    }

    const updated = await updateTraining(params.id, user.id, {
      title,
      training_date,
      start_time,
      end_time,
      training_types: Array.isArray(training_types) ? training_types : undefined,
      location,
      description,
      status: status as TrainingStatus | undefined,
      completion_date,
      actual_duration: actual_duration !== undefined ? (actual_duration !== null && actual_duration !== '' ? Number(actual_duration) : null) : undefined,
      worked_fundamentals: Array.isArray(worked_fundamentals) ? worked_fundamentals : undefined,
      completion_description,
      feedback_notes,
      difficulties,
      goals_achieved,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Falha ao atualizar treino.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Treino atualizado com sucesso!',
      training: updated,
    });
  } catch (err: any) {
    console.error('Update training error:', err);
    return NextResponse.json(
      { error: err?.message || 'Erro ao atualizar treino.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const existing = await getTrainingById(params.id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Treino não encontrado ou você não tem permissão para excluí-lo.' }, { status: 404 });
    }

    const success = await deleteTraining(params.id, user.id);
    if (!success) {
      return NextResponse.json({ error: 'Não foi possível excluir o treino.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Treino excluído com sucesso.',
    });
  } catch (err: any) {
    console.error('Delete training error:', err);
    return NextResponse.json(
      { error: err?.message || 'Erro ao excluir treino.' },
      { status: 500 }
    );
  }
}
