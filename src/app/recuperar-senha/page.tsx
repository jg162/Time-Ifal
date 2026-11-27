'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Zap, ArrowRight, ShieldCheck } from 'lucide-react';

export default function RecoverPasswordPage() {
  const router = useRouter();

  useEffect(() => {
    // Redireciona automaticamente para o login com conexão rápida
    router.replace('/login');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#070908] text-white flex flex-col justify-center items-center px-4 py-12 selection:bg-emerald-500 selection:text-black">
      <div className="w-full max-w-md text-center p-8 rounded-3xl bg-[#0a0f0c] border border-emerald-950/80 shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-black flex items-center justify-center mx-auto mb-4 shadow-neon">
          <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
        </div>
        <h2 className="text-xl font-black text-white uppercase tracking-wider mb-2">
          Conexão Automática de Atletas
        </h2>
        <p className="text-xs text-gray-400 mb-6 leading-relaxed">
          A recuperação de senha foi substituída pela conexão direta de conta. Você não precisa mais memorizar ou redefinir senhas.
        </p>
        <Link
          href="/login"
          className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm tracking-wider uppercase shadow-neon transition-all flex items-center justify-center gap-2"
        >
          <span>Conectar Minha Conta</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
