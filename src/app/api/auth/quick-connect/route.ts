import { NextRequest, NextResponse } from 'next/server';
import { getAllUsersForQuickConnect, getUserById, getUserByEmail, getProfileByUserId } from '@/lib/db';
import { signToken, setAuthCookie } from '@/lib/auth';
import { ensureSeedData } from '@/lib/seed';

export async function GET() {
  try {
    await ensureSeedData();
    const athletes = await getAllUsersForQuickConnect();
    return NextResponse.json({ success: true, athletes });
  } catch (err: any) {
    console.error('Quick connect GET athletes error:', err);
    return NextResponse.json(
      { error: 'Erro ao carregar lista de atletas.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureSeedData();
    const body = await request.json();
    const { userId, email } = body || {};

    if (!userId && !email) {
      return NextResponse.json(
        { error: 'Selecione um atleta ou informe seu e-mail para conectar.' },
        { status: 400 }
      );
    }

    let user = null;
    if (userId) {
      user = await getUserById(userId);
    }
    if (!user && email) {
      user = await getUserByEmail(email.trim().toLowerCase());
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Atleta não encontrado com os dados informados. Verifique ou faça seu cadastro.' },
        { status: 404 }
      );
    }

    const token = signToken(user);
    const profile = await getProfileByUserId(user.id);

    const response = NextResponse.json({
      success: true,
      message: `Conectado com sucesso como ${user.name}!`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
      },
      profile,
    });

    setAuthCookie(response, token);
    return response;
  } catch (err: any) {
    console.error('Quick connect login error:', err);
    return NextResponse.json(
      { error: 'Erro interno ao conectar atleta. Tente novamente.' },
      { status: 500 }
    );
  }
}
