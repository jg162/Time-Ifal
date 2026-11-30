'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Calendar, 
  Sparkles, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  Dumbbell, 
  BarChart3 
} from 'lucide-react';

const STORAGE_KEY = 'seen_feature_training_calendar_v1';

export function NewFeatureNotification() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const hasSeen = localStorage.getItem(STORAGE_KEY);
      if (!hasSeen) {
        // Exibe suavemente logo após o carregamento inicial da página
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 500);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignora erro caso o localStorage esteja bloqueado pelo navegador
    }
  }, []);

  const handleDismiss = (redirectTo?: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // fallback
    }
    setIsOpen(false);
    if (redirectTo) {
      router.push(redirectTo);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-lg bg-[#0c100e] border border-emerald-500/40 rounded-2xl p-6 sm:p-7 shadow-[0_0_50px_rgba(16,185,129,0.2)] text-white overflow-hidden animate-scaleIn"
        role="dialog"
        aria-modal="true"
      >
        {/* Efeito sutil de luz verde no fundo */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Botão fechar (X) */}
        <button
          onClick={() => handleDismiss()}
          className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800/60 transition-colors"
          title="Fechar aviso"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge Novidade */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          Nova Funcionalidade
        </div>

        {/* Cabeçalho */}
        <div className="flex items-start gap-3.5 mb-3">
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Calendário de Treinos
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
              Organização completa para atletas do TIME IFAL
            </p>
          </div>
        </div>

        {/* Descrição */}
        <p className="text-sm text-neutral-300 leading-relaxed mb-4">
          Foi adicionada uma nova funcionalidade no site! Agora cada atleta pode planejar, 
          registrar e acompanhar suas atividades de treino de voleibol em um calendário individual e interativo.
        </p>

        {/* Lista de destaques */}
        <div className="space-y-2.5 mb-6 bg-neutral-900/60 border border-neutral-800/80 rounded-xl p-3.5 sm:p-4">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span><strong>Calendário Mensal & Lista:</strong> Visualize treinos planejados, realizados ou cancelados no celular e computador.</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-200">
            <Dumbbell className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span><strong>13 Fundamentos de Vôlei:</strong> Registre ataque, saque, recepção, levantamento, defesa e muito mais.</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-200">
            <BarChart3 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span><strong>Histórico & Conclusão:</strong> Registre tempo efetivo, dificuldades, metas atingidas e consulte métricas reais.</span>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5">
          <button
            onClick={() => handleDismiss()}
            className="w-full sm:w-auto px-4 py-2.5 text-xs sm:text-sm font-semibold text-neutral-400 hover:text-white rounded-xl hover:bg-neutral-800/70 transition-colors"
          >
            Entendido, fechar
          </button>
          <button
            onClick={() => handleDismiss('/treinos')}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Conhecer Calendário</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
