'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import ConfirmModal from '@/components/ConfirmModal';
import {
  Training,
  TrainingType,
  TrainingStatus,
  TRAINING_TYPES,
  User,
} from '@/lib/types';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  CheckCircle2,
  Ban,
  Trash2,
  Pencil,
  AlertCircle,
  X,
  List,
  Target,
  Activity,
  History,
  Sparkles,
  Filter,
  CheckCheck,
  TrendingUp,
  FileText,
  RotateCcw,
} from 'lucide-react';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const WEEKDAY_NAMES = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const STATUS_CONFIG: Record<TrainingStatus, { label: string; badgeClass: string; dotClass: string }> = {
  planejado: {
    label: 'Planejado',
    badgeClass: 'bg-emerald-950/70 text-emerald-400 border border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  },
  realizado: {
    label: 'Realizado',
    badgeClass: 'bg-green-600 text-black border border-green-500 font-bold',
    dotClass: 'bg-green-400',
  },
  cancelado: {
    label: 'Cancelado',
    badgeClass: 'bg-red-950/60 text-red-400 border border-red-500/30',
    dotClass: 'bg-red-400',
  },
};

type ViewMode = 'calendario' | 'lista' | 'historico';

interface TrainingFormState {
  title: string;
  training_date: string;
  start_time: string;
  end_time: string;
  training_types: TrainingType[];
  location: string;
  description: string;
}

const DEFAULT_FORM: TrainingFormState = {
  title: '',
  training_date: new Date().toISOString().slice(0, 10),
  start_time: '14:00',
  end_time: '',
  training_types: ['Treinamento técnico'],
  location: '',
  description: '',
};

interface CompletionFormState {
  completion_date: string;
  actual_duration: string;
  worked_fundamentals: string[];
  completion_description: string;
  feedback_notes: string;
  difficulties: string;
  goals_achieved: string;
}

const DEFAULT_COMPLETION: CompletionFormState = {
  completion_date: new Date().toISOString().slice(0, 10),
  actual_duration: '90',
  worked_fundamentals: [],
  completion_description: '',
  feedback_notes: '',
  difficulties: '',
  goals_achieved: '',
};

export default function TreinosPage() {
  const router = useRouter();

  // App & User state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Train data
  const [trainings, setTrainings] = useState<Training[]>([]);

  // Navigation & View state
  const [viewMode, setViewMode] = useState<ViewMode>('calendario');
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => new Date().toISOString().slice(0, 10));

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTraining, setEditingTraining] = useState<Training | null>(null);
  const [formState, setFormState] = useState<TrainingFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Details Modal
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);

  // Complete Workout Modal
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completingTraining, setCompletingTraining] = useState<Training | null>(null);
  const [completionForm, setCompletionForm] = useState<CompletionFormState>(DEFAULT_COMPLETION);

  // Delete Confirm Modal
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // History filters
  const [historyPeriod, setHistoryPeriod] = useState<string>('todos');
  const [historyFundamental, setHistoryFundamental] = useState<string>('todos');

  // Toast notification
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Initial Load
  useEffect(() => {
    async function loadInitialData() {
      try {
        const authRes = await fetch('/api/auth/me');
        if (!authRes.ok) {
          router.push('/login');
          return;
        }
        const authData = await authRes.json();
        setCurrentUser(authData.user);

        await fetchTrainings();
      } catch (err) {
        console.error('Failed to load user in treinos page:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, [router]);

  async function fetchTrainings() {
    try {
      const res = await fetch('/api/trainings');
      if (res.ok) {
        const data = await res.json();
        setTrainings(data.trainings || []);
      }
    } catch (err) {
      console.error('Error fetching trainings:', err);
    }
  }

  // Current year & month for calendar
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0-indexed

  // Prev / Next / Today month handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(today.toISOString().slice(0, 10));
  };

  // Calendar Grid Calculation (Monday as first day of week)
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    // 0 = Sunday, 1 = Monday... We want Monday = 0
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const daysInMonth = lastDayOfMonth.getDate();
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();

    const cells: {
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
      trainings: Training[];
    }[] = [];

    const todayStr = new Date().toISOString().slice(0, 10);

    // 1. Previous month trailing days
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const prevDate = new Date(Date.UTC(currentYear, currentMonth - 1, dayNum));
      const dateStr = prevDate.toISOString().slice(0, 10);
      cells.push({
        dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDateStr,
        trainings: trainings.filter((t) => t.training_date === dateStr),
      });
    }

    // 2. Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const thisDate = new Date(Date.UTC(currentYear, currentMonth, day));
      const dateStr = thisDate.toISOString().slice(0, 10);
      cells.push({
        dateStr,
        dayNumber: day,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDateStr,
        trainings: trainings.filter((t) => t.training_date === dateStr),
      });
    }

    // 3. Next month leading days to complete grid (multiples of 7)
    const remainingCells = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remainingCells; day++) {
      const nextDate = new Date(Date.UTC(currentYear, currentMonth + 1, day));
      const dateStr = nextDate.toISOString().slice(0, 10);
      cells.push({
        dateStr,
        dayNumber: day,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDateStr,
        trainings: trainings.filter((t) => t.training_date === dateStr),
      });
    }

    return cells;
  }, [currentYear, currentMonth, trainings, selectedDateStr]);

  // Train list for selected date
  const selectedDateTrainings = useMemo(() => {
    return trainings.filter((t) => t.training_date === selectedDateStr);
  }, [trainings, selectedDateStr]);

  // Histórico calculations & filters
  const completedTrainings = useMemo(() => {
    let list = trainings.filter((t) => t.status === 'realizado');

    // Filter by period
    if (historyPeriod !== 'todos') {
      const now = new Date();
      if (historyPeriod === '7dias') {
        const d7 = new Date();
        d7.setDate(now.getDate() - 7);
        list = list.filter((t) => new Date(t.training_date) >= d7);
      } else if (historyPeriod === 'mes') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        list = list.filter((t) => new Date(t.training_date) >= startOfMonth);
      } else if (historyPeriod === '3meses') {
        const d90 = new Date();
        d90.setDate(now.getDate() - 90);
        list = list.filter((t) => new Date(t.training_date) >= d90);
      } else if (historyPeriod === 'ano') {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        list = list.filter((t) => new Date(t.training_date) >= startOfYear);
      }
    }

    // Filter by fundamental
    if (historyFundamental !== 'todos') {
      const fLower = historyFundamental.toLowerCase();
      list = list.filter((t) =>
        t.training_types.some((tt) => tt.toLowerCase() === fLower) ||
        (t.worked_fundamentals && t.worked_fundamentals.some((wf) => wf.toLowerCase().includes(fLower)))
      );
    }

    // Sort newest to oldest
    return list.sort((a, b) => {
      const dateA = a.completion_date || a.training_date;
      const dateB = b.completion_date || b.training_date;
      return dateB.localeCompare(dateA);
    });
  }, [trainings, historyPeriod, historyFundamental]);

  // Real statistics
  const stats = useMemo(() => {
    const totalCompleted = trainings.filter((t) => t.status === 'realizado');
    const totalMinutes = totalCompleted.reduce((acc, t) => acc + (t.actual_duration || 0), 0);

    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const durationLabel = hours > 0 ? `${hours}h ${mins > 0 ? `${mins}m` : ''}` : `${mins} min`;

    // Fundamento mais trabalhado
    const countMap: Record<string, number> = {};
    totalCompleted.forEach((t) => {
      const items = (t.worked_fundamentals && t.worked_fundamentals.length > 0)
        ? t.worked_fundamentals
        : t.training_types;
      items.forEach((item) => {
        countMap[item] = (countMap[item] || 0) + 1;
      });
    });

    let topFundamental = 'Nenhum ainda';
    let maxCount = 0;
    Object.entries(countMap).forEach(([fund, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topFundamental = fund;
      }
    });

    // Treinos este mês
    const currentMonthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
    const thisMonthCompleted = totalCompleted.filter((t) => t.training_date.startsWith(currentMonthPrefix)).length;

    return {
      count: totalCompleted.length,
      durationLabel: totalMinutes > 0 ? durationLabel : '0 min',
      topFundamental: maxCount > 0 ? `${topFundamental} (${maxCount}x)` : '—',
      thisMonthCount: thisMonthCompleted,
    };
  }, [trainings, currentYear, currentMonth]);

  // Modal Handlers
  const handleOpenAddModal = (dateStr?: string) => {
    setEditingTraining(null);
    setFormState({
      ...DEFAULT_FORM,
      training_date: dateStr || selectedDateStr || new Date().toISOString().slice(0, 10),
    });
    setFormError(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (t: Training) => {
    setEditingTraining(t);
    setFormState({
      title: t.title,
      training_date: t.training_date,
      start_time: t.start_time,
      end_time: t.end_time || '',
      training_types: t.training_types.length > 0 ? t.training_types : ['Treinamento técnico'],
      location: t.location || '',
      description: t.description || '',
    });
    setFormError(null);
    setShowAddModal(true);
  };

  const handleToggleFormType = (type: TrainingType) => {
    setFormState((prev) => {
      const exists = prev.training_types.includes(type);
      if (exists) {
        if (prev.training_types.length === 1) return prev; // At least one
        return { ...prev, training_types: prev.training_types.filter((t) => t !== type) };
      }
      return { ...prev, training_types: [...prev.training_types, type] };
    });
  };

  const handleSaveTraining = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formState.title.trim()) {
      setFormError('Informe o nome do treinamento.');
      return;
    }
    if (!formState.training_date) {
      setFormError('Selecione uma data para o treino.');
      return;
    }
    if (!formState.start_time) {
      setFormError('Informe o horário de início.');
      return;
    }
    if (formState.training_types.length === 0) {
      setFormError('Selecione pelo menos um tipo de treinamento.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingTraining) {
        // UPDATE
        const res = await fetch(`/api/trainings/${editingTraining.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formState.title,
            training_date: formState.training_date,
            start_time: formState.start_time,
            end_time: formState.end_time || null,
            training_types: formState.training_types,
            location: formState.location || null,
            description: formState.description || null,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erro ao atualizar treino.');

        showToast('Treino atualizado com sucesso!');
        if (selectedTraining && selectedTraining.id === editingTraining.id) {
          setSelectedTraining(data.training);
        }
      } else {
        // CREATE
        const res = await fetch('/api/trainings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formState.title,
            training_date: formState.training_date,
            start_time: formState.start_time,
            end_time: formState.end_time || null,
            training_types: formState.training_types,
            location: formState.location || null,
            description: formState.description || null,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erro ao cadastrar treino.');

        showToast('Treino cadastrado com sucesso!');
        setSelectedDateStr(formState.training_date);
      }

      await fetchTrainings();
      setShowAddModal(false);
    } catch (err: any) {
      setFormError(err.message || 'Erro ao salvar treino.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Status Change Handlers
  const handleUpdateStatus = async (trainingId: string, newStatus: TrainingStatus) => {
    try {
      const res = await fetch(`/api/trainings/${trainingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao alterar status.');

      showToast(`Treino ${newStatus === 'cancelado' ? 'cancelado' : 'atualizado'} com sucesso!`);
      await fetchTrainings();
      if (selectedTraining && selectedTraining.id === trainingId) {
        setSelectedTraining(data.training);
      }
    } catch (err: any) {
      showToast(err.message || 'Erro ao atualizar situação.', 'error');
    }
  };

  // Complete Training Handler
  const handleOpenCompleteModal = (t: Training) => {
    setCompletingTraining(t);
    setCompletionForm({
      completion_date: t.completion_date || t.training_date,
      actual_duration: t.actual_duration ? String(t.actual_duration) : '90',
      worked_fundamentals: (t.worked_fundamentals && t.worked_fundamentals.length > 0)
        ? t.worked_fundamentals
        : t.training_types,
      completion_description: t.completion_description || '',
      feedback_notes: t.feedback_notes || '',
      difficulties: t.difficulties || '',
      goals_achieved: t.goals_achieved || '',
    });
    setShowCompleteModal(true);
  };

  const handleToggleWorkedFundamental = (type: string) => {
    setCompletionForm((prev) => {
      const exists = prev.worked_fundamentals.includes(type);
      if (exists) {
        return { ...prev, worked_fundamentals: prev.worked_fundamentals.filter((f) => f !== type) };
      }
      return { ...prev, worked_fundamentals: [...prev.worked_fundamentals, type] };
    });
  };

  const handleSaveCompletion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingTraining) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/trainings/${completingTraining.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'realizado',
          completion_date: completionForm.completion_date,
          actual_duration: completionForm.actual_duration ? parseInt(completionForm.actual_duration, 10) : null,
          worked_fundamentals: completionForm.worked_fundamentals,
          completion_description: completionForm.completion_description,
          feedback_notes: completionForm.feedback_notes,
          difficulties: completionForm.difficulties,
          goals_achieved: completionForm.goals_achieved,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao registrar conclusão.');

      showToast('Treino marcado como realizado! Registro gravado.');
      await fetchTrainings();
      setShowCompleteModal(false);
      if (selectedTraining && selectedTraining.id === completingTraining.id) {
        setSelectedTraining(data.training);
      }
    } catch (err: any) {
      showToast(err.message || 'Erro ao registrar realização.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Handler
  const handleDeleteTraining = async () => {
    if (!deletingId) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/trainings/${deletingId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao excluir treino.');

      showToast('Treino excluído com sucesso.');
      await fetchTrainings();
      if (selectedTraining && selectedTraining.id === deletingId) {
        setSelectedTraining(null);
      }
      setDeletingId(null);
    } catch (err: any) {
      showToast(err.message || 'Erro ao excluir.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070908] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-emerald-400 tracking-wider uppercase">
            Carregando Calendário de Treinos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070908] text-white selection:bg-emerald-500 selection:text-black">
      <Sidebar
        currentUser={currentUser}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:pl-72 flex flex-col min-h-screen pb-20 lg:pb-12">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          currentUser={currentUser}
          title="Calendário de Treinos"
          subtitle="Planejamento e acompanhamento das suas sessões de treinamento"
        />

        {/* Toast Alert */}
        {toastMessage && (
          <div className="fixed top-20 right-4 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border text-sm font-bold ${
              toastMessage.type === 'success'
                ? 'bg-[#0e1712] border-emerald-500/50 text-emerald-300 shadow-neon'
                : 'bg-red-950/90 border-red-500/50 text-red-200'
            }`}>
              {toastMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              )}
              <span>{toastMessage.text}</span>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <CalendarIcon className="w-5 h-5 text-emerald-400" />
                <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
                  Calendário de Treinos
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-gray-400">
                Organize seus treinos de quadra, musculação e fundamentos do voleibol
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleOpenAddModal()}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs sm:text-sm tracking-wide uppercase shadow-neon transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <PlusCircle className="w-4 h-4 stroke-[2.5]" />
                <span>Adicionar treino</span>
              </button>
            </div>
          </div>

          {/* View Mode Tabs */}
          <div className="flex items-center gap-2 p-1 bg-[#0a0f0c] border border-emerald-950/80 rounded-2xl w-full sm:w-fit">
            <button
              type="button"
              onClick={() => setViewMode('calendario')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'calendario'
                  ? 'bg-emerald-500 text-black shadow-neon'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Calendário</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('lista')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'lista'
                  ? 'bg-emerald-500 text-black shadow-neon'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
              <span>Lista de Treinos</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('historico')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'historico'
                  ? 'bg-emerald-500 text-black shadow-neon'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Histórico de Treinos</span>
              {stats.count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  viewMode === 'historico' ? 'bg-black/40 text-black' : 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {stats.count}
                </span>
              )}
            </button>
          </div>

          {/* ========================================================================= */}
          {/* VIEW 1: CALENDÁRIO MENSAL */}
          {/* ========================================================================= */}
          {viewMode === 'calendario' && (
            <div className="space-y-6">
              {/* Calendar Container Card */}
              <div className="athletic-card rounded-3xl p-4 sm:p-6 border border-emerald-950/80 shadow-2xl">
                {/* Month Navigator Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-emerald-950/60">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg sm:text-2xl font-black text-white tracking-wider capitalize">
                      {MONTH_NAMES[currentMonth]} <span className="text-emerald-400">{currentYear}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={handleToday}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-900/40 transition-colors uppercase tracking-wider"
                    >
                      Hoje
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      className="p-2 rounded-xl bg-[#070908] border border-emerald-950/80 hover:border-emerald-500/40 text-gray-300 hover:text-white transition-colors"
                      aria-label="Mês anterior"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className="p-2 rounded-xl bg-[#070908] border border-emerald-950/80 hover:border-emerald-500/40 text-gray-300 hover:text-white transition-colors"
                      aria-label="Próximo mês"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Status Legend */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 mb-4 px-1">
                  <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Legenda:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-neon" />
                    <span>Planejado</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                    <span>Realizado</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span>Cancelado</span>
                  </div>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                  {/* Weekday headers */}
                  {WEEKDAY_NAMES.map((name) => (
                    <div
                      key={name}
                      className="text-center py-2 text-xs font-bold text-gray-400 uppercase tracking-wider bg-black/20 rounded-lg"
                    >
                      {name}
                    </div>
                  ))}

                  {/* Day Cells */}
                  {calendarCells.map((cell) => {
                    const isSelected = cell.dateStr === selectedDateStr;
                    return (
                      <div
                        key={cell.dateStr}
                        onClick={() => setSelectedDateStr(cell.dateStr)}
                        className={`min-h-[78px] sm:min-h-[110px] p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          cell.isCurrentMonth
                            ? 'bg-[#090e0b] hover:bg-[#0f1712]'
                            : 'bg-black/20 opacity-40 hover:opacity-70'
                        } ${
                          cell.isToday
                            ? 'border-emerald-500 shadow-[0_0_15px_rgba(0,230,118,0.2)]'
                            : isSelected
                            ? 'border-emerald-400 bg-[#0f1712]'
                            : 'border-emerald-950/60 hover:border-emerald-500/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs sm:text-sm font-black font-mono rounded-md px-1.5 py-0.5 ${
                              cell.isToday
                                ? 'bg-emerald-500 text-black font-black'
                                : isSelected
                                ? 'text-emerald-400'
                                : 'text-gray-300'
                            }`}
                          >
                            {cell.dayNumber}
                          </span>

                          {cell.trainings.length > 0 && (
                            <span className="text-[10px] font-bold text-gray-400 hidden sm:inline">
                              {cell.trainings.length} {cell.trainings.length === 1 ? 'treino' : 'treinos'}
                            </span>
                          )}
                        </div>

                        {/* Train indicators inside cell */}
                        <div className="space-y-1 mt-1 overflow-hidden">
                          {cell.trainings.slice(0, 2).map((t) => (
                            <div
                              key={t.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTraining(t);
                              }}
                              className={`text-[10px] sm:text-[11px] truncate px-1.5 py-0.5 rounded-md flex items-center gap-1 font-semibold transition-transform hover:scale-[1.02] ${
                                t.status === 'realizado'
                                  ? 'bg-green-950/80 text-green-300 border border-green-500/40'
                                  : t.status === 'cancelado'
                                  ? 'bg-red-950/60 text-red-300 border border-red-500/30 line-through opacity-80'
                                  : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                              }`}
                              title={`${t.title} (${t.start_time})`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${STATUS_CONFIG[t.status].dotClass}`} />
                              <span className="hidden sm:inline font-mono">{t.start_time}</span>
                              <span className="truncate">{t.title}</span>
                            </div>
                          ))}

                          {cell.trainings.length > 2 && (
                            <div className="text-[9px] sm:text-[10px] text-emerald-400 font-bold px-1">
                              +{cell.trainings.length - 2} mais
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Day Workouts Details Panel */}
              <div className="athletic-card rounded-3xl p-5 sm:p-6 border border-emerald-950/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-emerald-950/60 gap-3">
                  <div className="flex items-center gap-2.5">
                    <CalendarDays className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-base sm:text-lg font-bold text-white">
                        Treinos em {selectedDateStr.split('-').reverse().join('/')}
                      </h4>
                      <p className="text-xs text-gray-400">
                        {selectedDateTrainings.length} {selectedDateTrainings.length === 1 ? 'treino registrado' : 'treinos registrados'} para esta data
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenAddModal(selectedDateStr)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500 hover:text-black font-bold text-xs uppercase tracking-wider transition-all self-start sm:self-auto"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Treino neste dia</span>
                  </button>
                </div>

                {selectedDateTrainings.length === 0 ? (
                  <div className="text-center py-10 bg-black/30 rounded-2xl border border-emerald-950/40 space-y-3">
                    <CalendarIcon className="w-10 h-10 text-gray-600 mx-auto stroke-1" />
                    <p className="text-sm font-semibold text-gray-300">
                      Você ainda não possui treinos cadastrados nesta data.
                    </p>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                      Clique no botão abaixo para planejar um treino de ataque, saque, levantamento ou condicionamento.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenAddModal(selectedDateStr)}
                      className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black font-bold text-xs uppercase tracking-wider transition-all"
                    >
                      Cadastrar Treino
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {selectedDateTrainings.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTraining(t)}
                        className="p-4 rounded-2xl bg-[#090e0b] hover:bg-[#0f1712] border border-emerald-950/80 hover:border-emerald-500/50 transition-all cursor-pointer group flex flex-col justify-between shadow-lg"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold ${STATUS_CONFIG[t.status].badgeClass}`}>
                              {STATUS_CONFIG[t.status].label}
                            </span>
                            <div className="flex items-center gap-1 text-xs text-emerald-400 font-mono font-bold">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{t.start_time}{t.end_time ? ` - ${t.end_time}` : ''}</span>
                            </div>
                          </div>

                          <h5 className="text-sm sm:text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                            {t.title}
                          </h5>

                          {t.location && (
                            <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                              <MapPin className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                              <span className="truncate">{t.location}</span>
                            </div>
                          )}

                          {t.description && (
                            <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">
                              {t.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-emerald-950/60 flex items-center justify-between text-xs">
                          <div className="flex flex-wrap gap-1">
                            {t.training_types.slice(0, 2).map((type) => (
                              <span key={type} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-500/20">
                                {type}
                              </span>
                            ))}
                            {t.training_types.length > 2 && (
                              <span className="text-[10px] text-gray-500">+{t.training_types.length - 2}</span>
                            )}
                          </div>

                          <span className="text-emerald-400 text-xs font-bold group-hover:translate-x-0.5 transition-transform">
                            Ver detalhes →
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* VIEW 2: LISTA DE TREINOS */}
          {/* ========================================================================= */}
          {viewMode === 'lista' && (
            <div className="athletic-card rounded-3xl p-5 sm:p-6 border border-emerald-950/80 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-emerald-950/60 gap-3">
                <div>
                  <h3 className="text-lg font-bold text-white">Todos os Treinos Agendados</h3>
                  <p className="text-xs text-gray-400">Total de {trainings.length} treinos no seu planejamento</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenAddModal()}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-neon flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <PlusCircle className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Novo Treino</span>
                </button>
              </div>

              {trainings.length === 0 ? (
                <div className="text-center py-12 bg-black/20 rounded-2xl border border-emerald-950/40 space-y-3">
                  <CalendarIcon className="w-12 h-12 text-gray-600 mx-auto stroke-1" />
                  <p className="text-base font-bold text-white">Você ainda não possui treinos cadastrados.</p>
                  <p className="text-xs text-gray-400 max-w-md mx-auto">
                    Organize seus treinamentos semanais e marque-os como realizados conforme concluir suas atividades.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenAddModal()}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 text-black font-extrabold text-xs tracking-wider uppercase shadow-neon"
                  >
                    Adicionar meu primeiro treino
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {trainings.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTraining(t)}
                      className="p-4 rounded-2xl bg-[#090e0b] hover:bg-[#0f1712] border border-emerald-950/80 hover:border-emerald-500/50 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-black/40 border border-emerald-950 flex flex-col items-center justify-center flex-shrink-0">
                          <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono">
                            {MONTH_NAMES[parseInt(t.training_date.split('-')[1], 10) - 1]?.slice(0, 3)}
                          </span>
                          <span className="text-base font-black text-white font-mono leading-none">
                            {t.training_date.split('-')[2]}
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold ${STATUS_CONFIG[t.status].badgeClass}`}>
                              {STATUS_CONFIG[t.status].label}
                            </span>
                            <span className="text-xs text-gray-400 font-mono font-semibold flex items-center gap-1">
                              <Clock className="w-3 h-3 text-emerald-400" />
                              {t.start_time}{t.end_time ? ` - ${t.end_time}` : ''}
                            </span>
                          </div>

                          <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                            {t.title}
                          </h4>

                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            {t.location && (
                              <span className="text-xs text-gray-400 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-gray-500" /> {t.location}
                              </span>
                            )}
                            {t.training_types.map((type) => (
                              <span key={type} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-500/20">
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <span className="text-xs text-emerald-400 font-bold group-hover:translate-x-1 transition-transform">
                          Ver detalhes →
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* VIEW 3: HISTÓRICO DE TREINAMENTOS REALIZADOS */}
          {/* ========================================================================= */}
          {viewMode === 'historico' && (
            <div className="space-y-6">
              {/* Real Stats Banner */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 rounded-2xl bg-[#0a0f0c] border border-emerald-950/80">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                    Treinos Realizados
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono mt-0.5 block">
                    {stats.count}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-1 block">Total acumulado</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0a0f0c] border border-emerald-950/80">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                    Tempo Efetivo
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-white font-mono mt-0.5 block">
                    {stats.durationLabel}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-1 block">Horas em quadra/treino</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0a0f0c] border border-emerald-950/80">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                    Mais Trabalhado
                  </span>
                  <span className="text-sm sm:text-base font-black text-emerald-300 truncate mt-1.5 block">
                    {stats.topFundamental}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-1 block">Foco principal</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0a0f0c] border border-emerald-950/80">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                    Neste Mês
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-sky-400 font-mono mt-0.5 block">
                    {stats.thisMonthCount}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-1 block">Sessões concluídas</span>
                </div>
              </div>

              {/* Filters Bar */}
              <div className="athletic-card rounded-2xl p-4 border border-emerald-950/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Filtros:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Period Filter */}
                  <select
                    value={historyPeriod}
                    onChange={(e) => setHistoryPeriod(e.target.value)}
                    className="bg-[#070908] border border-emerald-950/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="todos">Todos os períodos</option>
                    <option value="7dias">Últimos 7 dias</option>
                    <option value="mes">Este mês</option>
                    <option value="3meses">Últimos 3 meses</option>
                    <option value="ano">Este ano</option>
                  </select>

                  {/* Fundamental Filter */}
                  <select
                    value={historyFundamental}
                    onChange={(e) => setHistoryFundamental(e.target.value)}
                    className="bg-[#070908] border border-emerald-950/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 max-w-[200px]"
                  >
                    <option value="todos">Todos os fundamentos</option>
                    {TRAINING_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Completed Workouts List */}
              <div className="athletic-card rounded-3xl p-5 sm:p-6 border border-emerald-950/80 shadow-2xl space-y-4">
                <div className="pb-3 border-b border-emerald-950/60">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">
                    Histórico de Treinos ({completedTrainings.length})
                  </h3>
                </div>

                {completedTrainings.length === 0 ? (
                  <div className="text-center py-12 bg-black/20 rounded-2xl border border-emerald-950/40 space-y-3">
                    <History className="w-12 h-12 text-gray-600 mx-auto stroke-1" />
                    <p className="text-base font-bold text-white">Seu histórico de treinos aparecerá aqui.</p>
                    <p className="text-xs text-gray-400 max-w-md mx-auto">
                      Assim que você marcar seus treinamentos agendados como "realizados", eles serão catalogados nesta área com duração e observações.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {completedTrainings.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTraining(t)}
                        className="p-5 rounded-2xl bg-[#090e0b] hover:bg-[#0f1712] border border-emerald-950/80 hover:border-emerald-500/50 transition-all cursor-pointer group space-y-3 shadow-lg"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500" />
                            <h4 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                              {t.title}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2 text-xs font-mono">
                            <span className="text-gray-400">
                              Realizado em: {t.completion_date ? t.completion_date.split('-').reverse().join('/') : t.training_date.split('-').reverse().join('/')}
                            </span>
                            {t.actual_duration && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">
                                {t.actual_duration} min
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Fundamentals Tag List */}
                        {t.worked_fundamentals && t.worked_fundamentals.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {t.worked_fundamentals.map((f) => (
                              <span
                                key={f}
                                className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                              >
                                {f}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Description & Observations */}
                        {t.completion_description && (
                          <div className="p-3 rounded-xl bg-black/40 border border-emerald-950/60 text-xs text-gray-300 leading-relaxed">
                            <span className="font-bold text-emerald-400 block mb-0.5">Atividades realizadas:</span>
                            {t.completion_description}
                          </div>
                        )}

                        {/* Personal Notes / Feedback */}
                        {t.feedback_notes && (
                          <p className="text-xs text-gray-400 italic">
                            "{t.feedback_notes}"
                          </p>
                        )}

                        <div className="pt-2 flex items-center justify-between text-xs text-gray-500">
                          <span>Data planejada original: {t.training_date.split('-').reverse().join('/')}</span>
                          <span className="text-emerald-400 font-bold group-hover:translate-x-1 transition-transform">
                            Consultar registro completo →
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <BottomNav />

      {/* ========================================================================= */}
      {/* MODAL 1: CADASTRAR / EDITAR TREINO */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-xl bg-[#0a0f0c] border border-emerald-950/80 rounded-3xl p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5 pb-3 border-b border-emerald-950/60">
              <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-emerald-400" />
                {editingTraining ? 'Editar Treinamento' : 'Cadastrar Treino'}
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                {editingTraining
                  ? 'Atualize as informações do seu treino planejado'
                  : 'Preencha os detalhes da sua próxima sessão de treinamento'}
              </p>
            </div>

            {formError && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 flex items-center gap-2.5 text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleSaveTraining} className="space-y-4">
              {/* Nome do Treino */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                  Nome do treino *
                </label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="Ex: Treino de ataque e saque"
                  className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              {/* Data & Horários */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Data *
                  </label>
                  <input
                    type="date"
                    required
                    value={formState.training_date}
                    onChange={(e) => setFormState({ ...formState, training_date: e.target.value })}
                    className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Início *
                  </label>
                  <input
                    type="time"
                    required
                    value={formState.start_time}
                    onChange={(e) => setFormState({ ...formState, start_time: e.target.value })}
                    className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Término (opcional)
                  </label>
                  <input
                    type="time"
                    value={formState.end_time}
                    onChange={(e) => setFormState({ ...formState, end_time: e.target.value })}
                    className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>
              </div>

              {/* Tipos de Treinamento (Multi-select) */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                  Tipos de Treinamento (selecione um ou mais) *
                </label>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-[#070908] border border-emerald-950/80">
                  {TRAINING_TYPES.map((type) => {
                    const isSelected = formState.training_types.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleToggleFormType(type)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-emerald-500 text-black shadow-neon scale-[1.02]'
                            : 'bg-[#0a0f0c] text-gray-400 border border-emerald-950/80 hover:text-white hover:border-emerald-500/30'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Local */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                  Local do treinamento (opcional)
                </label>
                <input
                  type="text"
                  value={formState.location}
                  onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  placeholder="Ex: Ginásio Poliesportivo do IFAL, Quadra 1"
                  className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              {/* Descrição e observações */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                  Descrição e observações (opcional)
                </label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Ex: Treinamento focado em precisão de ataque na paralela e variação de saque viagem..."
                  className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors resize-none leading-relaxed"
                />
              </div>

              {/* Buttons */}
              <div className="pt-3 border-t border-emerald-950/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider shadow-neon transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Salvando...' : editingTraining ? 'Atualizar Treino' : 'Salvar Treino'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: DETALHES DO TREINO */}
      {/* ========================================================================= */}
      {selectedTraining && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-xl bg-[#0a0f0c] border border-emerald-950/80 rounded-3xl p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedTraining(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header info */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-extrabold ${STATUS_CONFIG[selectedTraining.status].badgeClass}`}>
                  {STATUS_CONFIG[selectedTraining.status].label}
                </span>
                <span className="text-xs text-gray-400 font-mono">
                  {selectedTraining.training_date.split('-').reverse().join('/')}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white">
                {selectedTraining.title}
              </h3>

              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-300 mt-2 font-mono">
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <Clock className="w-4 h-4" />
                  {selectedTraining.start_time}{selectedTraining.end_time ? ` às ${selectedTraining.end_time}` : ''}
                </span>
                {selectedTraining.location && (
                  <span className="flex items-center gap-1.5 text-gray-400">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    {selectedTraining.location}
                  </span>
                )}
              </div>
            </div>

            {/* Types */}
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                Fundamentos / Tipos de Treinamento:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedTraining.training_types.map((type) => (
                  <span
                    key={type}
                    className="px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-950/70 text-emerald-300 border border-emerald-500/30"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>

            {/* Planned description */}
            {selectedTraining.description && (
              <div className="p-4 rounded-2xl bg-[#070908] border border-emerald-950/80">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                  Planejamento e Orientações:
                </span>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {selectedTraining.description}
                </p>
              </div>
            )}

            {/* Completion details if status === 'realizado' */}
            {selectedTraining.status === 'realizado' && (
              <div className="p-4 rounded-2xl bg-gradient-to-b from-[#0e1712] to-[#070908] border border-green-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-green-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Registro de Treino Realizado
                  </span>
                  {selectedTraining.actual_duration && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-green-500 text-black">
                      {selectedTraining.actual_duration} minutos efetivos
                    </span>
                  )}
                </div>

                {selectedTraining.completion_date && selectedTraining.completion_date !== selectedTraining.training_date && (
                  <p className="text-xs text-gray-400">
                    Realizado em data diferente da planejada: <strong className="text-white">{selectedTraining.completion_date.split('-').reverse().join('/')}</strong>
                  </p>
                )}

                {selectedTraining.worked_fundamentals && selectedTraining.worked_fundamentals.length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Fundamentos trabalhados:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedTraining.worked_fundamentals.map((f) => (
                        <span key={f} className="px-2 py-0.5 rounded-md text-[10px] bg-green-950/80 text-green-300 border border-green-500/30">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTraining.completion_description && (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">O que foi realizado:</span>
                    <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">{selectedTraining.completion_description}</p>
                  </div>
                )}

                {selectedTraining.feedback_notes && (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Observações pessoais:</span>
                    <p className="text-xs text-gray-300 italic whitespace-pre-wrap">"{selectedTraining.feedback_notes}"</p>
                  </div>
                )}

                {selectedTraining.difficulties && (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Dificuldades encontradas:</span>
                    <p className="text-xs text-amber-300/90 leading-relaxed whitespace-pre-wrap">{selectedTraining.difficulties}</p>
                  </div>
                )}

                {selectedTraining.goals_achieved && (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Objetivos alcançados:</span>
                    <p className="text-xs text-green-300 leading-relaxed whitespace-pre-wrap">{selectedTraining.goals_achieved}</p>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 border-t border-emerald-950/60 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleOpenEditModal(selectedTraining);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#070908] hover:bg-[#0e1712] border border-emerald-950/80 hover:border-emerald-500/40 text-xs font-bold text-white transition-all flex items-center gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Editar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeletingId(selectedTraining.id)}
                  className="px-3.5 py-2 rounded-xl bg-red-950/30 hover:bg-red-950/60 border border-red-500/20 text-xs font-bold text-red-400 transition-all flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {selectedTraining.status !== 'realizado' && (
                  <button
                    type="button"
                    onClick={() => handleOpenCompleteModal(selectedTraining)}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider shadow-neon transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                    <span>Marcar como realizado</span>
                  </button>
                )}

                {selectedTraining.status === 'planejado' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedTraining.id, 'cancelado')}
                    className="px-3.5 py-2 rounded-xl bg-black border border-gray-800 text-gray-400 hover:text-red-400 hover:border-red-500/40 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Cancelar</span>
                  </button>
                )}

                {selectedTraining.status === 'cancelado' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedTraining.id, 'planejado')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-950/50 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reativar treino</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: REGISTRO DE TREINO REALIZADO */}
      {/* ========================================================================= */}
      {showCompleteModal && completingTraining && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-xl bg-[#0a0f0c] border border-emerald-950/80 rounded-3xl p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowCompleteModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pb-3 border-b border-emerald-950/60">
              <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Conclusão de Treinamento</span>
              <h3 className="text-lg sm:text-xl font-black text-white">
                Registrar Realização: {completingTraining.title}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Registre a duração e seus apontamentos técnicos para o histórico esportivo
              </p>
            </div>

            <form onSubmit={handleSaveCompletion} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Data da Realização
                  </label>
                  <input
                    type="date"
                    required
                    value={completionForm.completion_date}
                    onChange={(e) => setCompletionForm({ ...completionForm, completion_date: e.target.value })}
                    className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Duração Efetiva (minutos) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={completionForm.actual_duration}
                    onChange={(e) => setCompletionForm({ ...completionForm, actual_duration: e.target.value })}
                    placeholder="Ex: 90"
                    className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Fundamentos Trabalhados */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                  Fundamentos efetivamente trabalhados:
                </label>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-[#070908] border border-emerald-950/80">
                  {TRAINING_TYPES.map((type) => {
                    const isSelected = completionForm.worked_fundamentals.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleToggleWorkedFundamental(type)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-green-500 text-black shadow-neon scale-[1.02]'
                            : 'bg-[#0a0f0c] text-gray-400 border border-emerald-950/80 hover:text-white'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Descrição do que foi realizado */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                  Descrição das atividades realizadas
                </label>
                <textarea
                  rows={2}
                  value={completionForm.completion_description}
                  onChange={(e) => setCompletionForm({ ...completionForm, completion_description: e.target.value })}
                  placeholder="Ex: Séries de saque forçado, contra-ataque pelas pontas e jogo em 3 sets..."
                  className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Observações Pessoais */}
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                  Observações pessoais sobre seu desempenho
                </label>
                <textarea
                  rows={2}
                  value={completionForm.feedback_notes}
                  onChange={(e) => setCompletionForm({ ...completionForm, feedback_notes: e.target.value })}
                  placeholder="Ex: Boa impulsão hoje, passe consistente na linha de 3 metros..."
                  className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Dificuldades & Objetivos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Dificuldades encontradas
                  </label>
                  <input
                    type="text"
                    value={completionForm.difficulties}
                    onChange={(e) => setCompletionForm({ ...completionForm, difficulties: e.target.value })}
                    placeholder="Ex: Bloqueio triplo adversário, cansaço no 3º set"
                    className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Objetivos alcançados
                  </label>
                  <input
                    type="text"
                    value={completionForm.goals_achieved}
                    onChange={(e) => setCompletionForm({ ...completionForm, goals_achieved: e.target.value })}
                    placeholder="Ex: 85% de acerto no saque viagem"
                    className="w-full bg-[#070908] border border-emerald-950/80 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-emerald-950/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCompleteModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-400 text-black font-extrabold text-xs uppercase tracking-wider shadow-neon transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Salvando...' : 'Salvar Realização'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deletingId !== null}
        title="Excluir Treino"
        message="Tem certeza que deseja excluir permanentemente este treinamento do seu calendário?"
        confirmText="Excluir Treino"
        cancelText="Cancelar"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteTraining}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
