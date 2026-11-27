'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Zap, 
  Lock, 
  Mail, 
  ArrowRight, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Search, 
  User, 
  Users, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  LogIn 
} from 'lucide-react';

interface QuickAthlete {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  position?: string;
  team_name?: string;
}

export default function LoginPage() {
  const router = useRouter();

  // Mode: 'quick' (automatic athlete connect) or 'password' (standard login)
  const [mode, setMode] = useState<'quick' | 'password'>('quick');

  // Quick connect states
  const [athletes, setAthletes] = useState<QuickAthlete[]>([]);
  const [loadingAthletes, setLoadingAthletes] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [directEmail, setDirectEmail] = useState('');
  const [lastAthlete, setLastAthlete] = useState<QuickAthlete | null>(null);

  // Standard password login states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load athletes list and last connected athlete
  useEffect(() => {
    // Check saved athlete in localStorage
    try {
      const saved = localStorage.getItem('time_ifal_last_athlete');
      if (saved) {
        setLastAthlete(JSON.parse(saved));
      }
    } catch {}

    // Fetch registered athletes for quick connection
    fetch('/api/auth/quick-connect')
      .then(async (res) => {
        if (!res.ok) throw new Error('Falha ao carregar atletas');
        return res.json();
      })
      .then((data) => {
        if (data.athletes && Array.isArray(data.athletes)) {
          setAthletes(data.athletes);
        }
      })
      .catch((err) => {
        console.warn('Could not load athletes list:', err);
      })
      .finally(() => {
        setLoadingAthletes(false);
      });
  }, []);

  const handleSaveLastAthlete = (user: any, position?: string, team_name?: string) => {
    try {
      const toSave = {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
        position,
        team_name,
      };
      localStorage.setItem('time_ifal_last_athlete', JSON.stringify(toSave));
    } catch {}
  };

  // Perform quick connect by athlete ID or direct email
  const handleQuickConnect = async (params: { userId?: string; email?: string; athleteObj?: QuickAthlete }) => {
    setErrorMessage(null);
    const targetId = params.userId || (params.athleteObj ? params.athleteObj.id : 'email_target');
    setConnectingId(targetId);

    try {
      const res = await fetch('/api/auth/quick-connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: params.userId,
          email: params.email,
        }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        throw new Error(data.error || 'Erro ao conectar atleta.');
      }

      // Save last used athlete
      handleSaveLastAthlete(
        data.user, 
        params.athleteObj?.position || data.profile?.preferred_position,
        params.athleteObj?.team_name
      );

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao conectar atleta.');
      setConnectingId(null);
    }
  };

  // Standard password login
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        throw new Error(
          data.error ||
          (res.status >= 500
            ? 'Erro no servidor ao autenticar. Tente novamente mais tarde.'
            : 'Falha ao autenticar.')
        );
      }

      handleSaveLastAthlete(data.user, data.profile?.preferred_position);

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao realizar login.');
    } finally {
      setLoading(false);
    }
  };

  // Filtered athlete list based on search
  const filteredAthletes = athletes.filter((ath) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      ath.name.toLowerCase().includes(q) ||
      ath.email.toLowerCase().includes(q) ||
      (ath.position && ath.position.toLowerCase().includes(q)) ||
      (ath.team_name && ath.team_name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-[#070908] text-white flex flex-col justify-center items-center px-4 py-10 selection:bg-emerald-500 selection:text-black">
      {/* Background radial accent */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-3 group mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 p-0.5 shadow-neon flex items-center justify-center">
              <div className="w-full h-full bg-[#0a0d0b] rounded-[14px] flex items-center justify-center">
                <Zap className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-2xl tracking-wider text-white">TIME</span>
                <span className="font-black text-2xl tracking-wider text-emerald-400">IFAL</span>
              </div>
              <p className="text-[10px] tracking-widest text-emerald-500/80 font-bold uppercase">
                Vôlei de Alto Rendimento
              </p>
            </div>
          </Link>
          <h2 className="text-xl font-black text-white uppercase tracking-wider">
            Acessar Plataforma
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Conecte sua conta de atleta diretamente para acompanhar suas avaliações
          </p>
        </div>

        {/* Card Container */}
        <div className="athletic-card rounded-3xl p-6 sm:p-7 border border-emerald-950/80 shadow-2xl">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 bg-black/60 rounded-2xl border border-emerald-950/80 mb-6">
            <button
              type="button"
              onClick={() => { setMode('quick'); setErrorMessage(null); }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                mode === 'quick'
                  ? 'bg-emerald-500 text-black shadow-neon'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Conexão Rápida</span>
            </button>
            <button
              type="button"
              onClick={() => { setMode('password'); setErrorMessage(null); }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                mode === 'password'
                  ? 'bg-emerald-500 text-black shadow-neon'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Entrar com Senha</span>
            </button>
          </div>

          {errorMessage && (
            <div className="mb-5 p-4 rounded-xl bg-red-950/60 border border-red-500/50 flex items-start gap-3 text-red-300 text-xs animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-400" />
              <p>{errorMessage}</p>
            </div>
          )}

          {/* TAB 1: CONEXÃO RÁPIDA (AUTOMÁTICA) */}
          {mode === 'quick' && (
            <div className="space-y-4">
              {/* Card de Último Acesso (se houver) */}
              {lastAthlete && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/70 to-[#0c1811] border border-emerald-500/40 flex items-center justify-between gap-3 shadow-neon">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={lastAthlete.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(lastAthlete.name)}`}
                      alt={lastAthlete.name}
                      className="w-10 h-10 rounded-xl bg-black/40 border border-emerald-500/30 object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase font-bold text-emerald-400 block tracking-wider">
                        Último Acesso neste aparelho
                      </span>
                      <p className="text-sm font-black text-white truncate">{lastAthlete.name}</p>
                      <p className="text-[11px] text-gray-400 truncate">{lastAthlete.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={connectingId !== null}
                    onClick={() => handleQuickConnect({ userId: lastAthlete.id, athleteObj: lastAthlete })}
                    className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs tracking-wide uppercase transition-all shadow-neon flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {connectingId === lastAthlete.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <LogIn className="w-3.5 h-3.5" />
                    )}
                    <span>Entrar</span>
                  </button>
                </div>
              )}

              {/* Barra de Busca de Atletas */}
              <div>
                <label className="block text-[11px] font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Selecione sua conta de atleta
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por nome, e-mail ou posição..."
                    className="w-full bg-[#080c09] border border-emerald-950/80 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>
              </div>

              {/* Lista de Atletas Disponíveis */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-emerald-950">
                {loadingAthletes ? (
                  <div className="py-8 text-center text-xs text-gray-400 flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
                    <span>Carregando atletas...</span>
                  </div>
                ) : filteredAthletes.length === 0 ? (
                  <div className="py-6 text-center text-xs text-gray-400 bg-black/30 rounded-xl border border-emerald-950/40">
                    Nenhum atleta encontrado com esse nome.
                  </div>
                ) : (
                  filteredAthletes.map((ath) => {
                    const isConnecting = connectingId === ath.id;
                    return (
                      <button
                        key={ath.id}
                        type="button"
                        disabled={connectingId !== null}
                        onClick={() => handleQuickConnect({ userId: ath.id, athleteObj: ath })}
                        className="w-full p-2.5 rounded-xl bg-[#090d0a] hover:bg-[#0f1712] border border-emerald-950/80 hover:border-emerald-500/50 transition-all flex items-center justify-between text-left group disabled:opacity-50"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={ath.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(ath.name)}`}
                            alt={ath.name}
                            className="w-8 h-8 rounded-lg bg-black/40 border border-emerald-950 group-hover:border-emerald-500/50 object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                              {ath.name}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-gray-400 truncate">
                              {ath.position && (
                                <span className="text-emerald-500/90 font-medium">
                                  {ath.position}
                                </span>
                              )}
                              {ath.team_name && (
                                <>
                                  <span>•</span>
                                  <span className="truncate">{ath.team_name}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold flex-shrink-0 ml-2">
                          {isConnecting ? (
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                          ) : (
                            <span className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-black transition-all">
                              Conectar
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Conexão Direta por E-mail */}
              <div className="pt-3 border-t border-emerald-950/60">
                <label className="block text-[11px] font-semibold text-gray-400 mb-1.5">
                  Ou digite seu e-mail cadastrado para conectar:
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!directEmail.trim()) return;
                    handleQuickConnect({ email: directEmail.trim() });
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="email"
                      value={directEmail}
                      onChange={(e) => setDirectEmail(e.target.value)}
                      placeholder="seu.email@exemplo.com"
                      className="w-full bg-[#080c09] border border-emerald-950/80 focus:border-emerald-500 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={connectingId !== null || !directEmail.trim()}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs tracking-wider uppercase transition-all shadow-neon disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {connectingId === 'email_target' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5" />
                    )}
                    <span>Conectar</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: ENTRAR COM SENHA (SEM OPÇÃO DE RECUPERAÇÃO) */}
          {mode === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {/* E-mail */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  E-mail do Atleta
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu.email@exemplo.com"
                    required
                    className="w-full bg-[#080c09] border border-emerald-950/80 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>
              </div>

              {/* Senha (SEM LINK DE RECUPERAÇÃO) */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-[#080c09] border border-emerald-950/80 focus:border-emerald-500 rounded-xl pl-10 pr-10 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm tracking-wider uppercase shadow-neon hover:shadow-neon-strong transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                <span>{loading ? 'Entrando...' : 'Entrar no Sistema'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Footer Card */}
          <div className="mt-6 pt-5 border-t border-emerald-950/60 text-center">
            <p className="text-xs text-gray-400">
              Não tem conta ainda?{' '}
              <Link href="/cadastro" className="text-emerald-400 hover:text-emerald-300 font-bold">
                Cadastre-se aqui
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
