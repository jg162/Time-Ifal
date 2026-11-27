import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error: 'A recuperação manual de senha foi descontinuada. Os atletas podem conectar diretamente suas contas na tela de login.',
    },
    { status: 410 }
  );
}
