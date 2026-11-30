import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { createTraining, getTrainingsByUserId } from '@/lib/db';
import { TrainingStatus, TrainingType, TRAINING_TYPES } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get('status') as TrainingStatus | null;
    const fundamental = searchParams.get('fundamental') || undefined;
    const month = searchParams.get('month'); // 1-12
    const year = searchParams.get('year'); // YYYY
    let startDate = searchParams.get('startDate') || undefined;
    let endDate = searchParams.get('endDate') || undefined;

    if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      if (!isNaN(m) && !isNaN(y) && m >= 1 && m <= 12) {
        const startDay = new Date(Date.UTC(y, m - 1, 1));
        const endDay = new Date(Date.UTC(y, m, 0));
        startDate = startDay.toISOString().slice(0, 10);
        endDate = endDay.toISOString().slice(0, 10);
      }
    }

    const trainings = await getTrainingsByUserId(user.id, {
      startDate,
      endDate,
      status: statusParam && ['planejado', 'realizado', 'cancelado'].includes(statusParam) ? statusParam : undefined,
      fundamental,
    });

    return NextResponse.json({ success: true, trainings });
  } catch (err: any) {
    console.error('Get trainings error:', err);
    return NextResponse.json(
      { error: err?.message || 'Erro ao buscar treinos.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const body = await request.json();
    const { title, training_date, start_time, end_time, training_types, location, description } = body || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ error: 'Informe o nome do treino.' }, { status: 400 });
    }

    if (!training_date || typeof training_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(training_date.trim())) {
      return NextResponse.json({ error: 'Data inválida. Use o formato AAAA-MM-DD.' }, { status: 400 });
    }

    if (!start_time || typeof start_time !== 'string' || !start_time.trim()) {
      return NextResponse.json({ error: 'Informe o horário de início.' }, { status: 400 });
    }

    let parsedTypes: TrainingType[] = [];
    if (Array.isArray(training_types) && training_types.length > 0) {
      parsedTypes = training_types.filter(t => typeof t === 'string' && t.trim()) as TrainingType[];
    }
    if (parsedTypes.length === 0) {
      parsedTypes = ['Treinamento técnico'];
    }

    const training = await createTraining(user.id, {
      title: title.trim(),
      training_date: training_date.trim(),
      start_time: start_time.trim(),
      end_time: end_time && typeof end_time === 'string' && end_time.trim() ? end_time.trim() : null,
      training_types: parsedTypes,
      location: location && typeof location === 'string' && location.trim() ? location.trim() : null,
      description: description && typeof description === 'string' && description.trim() ? description.trim() : null,
    });

    return NextResponse.json({
      success: true,
      message: 'Treino cadastrado com sucesso!',
      training,
    }, { status: 201 });
  } catch (err: any) {
    console.error('Create training error:', err);
    return NextResponse.json(
      { error: err?.message || 'Erro ao cadastrar treino.' },
      { status: 500 }
    );
  }
}
