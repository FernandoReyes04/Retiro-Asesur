import React, { useRef, useState } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Printer,
  User,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { InfoPortal } from './components/InfoPortal';
import { Ley97Calculator } from './components/Ley97Calculator';
import { PprCalculator } from './components/PprCalculator';

type SimulatorTab = 'ley97' | 'ppr';

export function App() {
  const [activeTab, setActiveTab] = useState<SimulatorTab>('ley97');
  const [clientName, setClientName] = useState('Cliente Asesur');
  const [advisorName, setAdvisorName] = useState('Asesor Patrimonial Asesur');
  const [pprPreset, setPprPreset] = useState<{
    monthly: number;
    currentAge: number;
    retirementAge: number;
    nonce: number;
  } | null>(null);

  const simulatorRef = useRef<HTMLElement | null>(null);

  const jumpToSimulator = (tab: SimulatorTab) => {
    setActiveTab(tab);
    simulatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleTransferToPpr = (
    suggestedMonthly: number,
    currentAge: number,
    retirementAge: number
  ) => {
    setPprPreset({
      monthly: suggestedMonthly,
      currentAge,
      retirementAge,
      nonce: Date.now(),
    });
    setActiveTab('ppr');
    simulatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const todayFormatted = new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const tabMeta: Record<
    SimulatorTab,
    { label: string; short: string; badge: string; icon: React.ReactNode }
  > = {
    ley97: {
      label: 'Ley 97 · AFORE y Brecha',
      short: 'Ley 97 / AFORE',
      badge: 'Desde jul 1997',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    ppr: {
      label: 'Plan Privado · PPR e Inversión',
      short: 'PPR / Inversión',
      badge: 'Con o sin aportar',
      icon: <TrendingUp className="w-4 h-4" />,
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] overflow-x-hidden pb-20 md:pb-0">
      {/* Print-Only Executive Report Header */}
      <div className="hidden print-only border-b-2 border-[#0B192C] pb-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#C9963B]">
              ASESUR · PLANEACIÓN DE RETIRO Y PATRIMONIO
            </p>
            <h1 className="font-display text-3xl text-[#0B192C] mt-1">
              Diagnóstico Personalizado · {tabMeta[activeTab].label}
            </h1>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-bold text-[#0B192C]">{clientName}</p>
            <p>Elaborado el {todayFormatted}</p>
            <p className="text-slate-500">{advisorName}</p>
          </div>
        </div>
      </div>

      {/* Sticky Minimalist Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 no-print">
        <div className="max-w-7xl 2xl:max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <a href="#" className="flex items-center gap-2 shrink-0 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0B192C] text-[#E5B869] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center tracking-tight shadow-xs shrink-0">
              AS
            </span>
            <div className="leading-tight truncate">
              <p className="text-sm font-extrabold tracking-tight text-[#0B192C] truncate">
                ASESUR <span className="font-medium text-[#C9963B]">Retiro</span>
              </p>
              <p className="text-[10px] text-slate-500 font-medium hidden sm:block">
                Portal Informativo y Simulador
              </p>
            </div>
          </a>

          {/* Center nav links (desktop >= 1024px so tablets never crowd) */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-600 shrink-0">
            <a href="#simulador" className="hover:text-[#0B192C] transition-colors">
              Simulador Integral
            </a>
            <a href="#guia" className="hover:text-[#0B192C] transition-colors">
              Guía del Retiro
            </a>
            <a href="#herramientas" className="hover:text-[#0B192C] transition-colors">
              Indicadores 2026
            </a>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-100/90 border border-slate-200/80 rounded-xl px-3 py-1.5">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nombre del cliente"
                aria-label="Nombre del cliente"
                className="bg-transparent text-xs font-semibold text-[#0B192C] w-28 md:w-36 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#162b47] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5 text-[#E5B869]" />
              <span className="hidden sm:inline">Imprimir / PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl 2xl:max-w-[1380px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-10 lg:py-14 space-y-8 sm:space-y-14 lg:space-y-20">
        {/* Centered Executive Hero */}
        <section className="text-center max-w-3xl mx-auto no-print">
          <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[#8F651D] text-[10px] sm:text-xs font-semibold mb-2.5 sm:mb-5">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            IMSS Ley 97 · CONSAR · LISR 2026
          </span>

          <h1 className="font-display text-[clamp(1.75rem,5.5vw,3.75rem)] text-[#0B192C] tracking-tight leading-[1.08]">
            Tu retiro, explicado con{' '}
            <span className="italic text-[#C9963B]">claridad</span> y números reales.
          </h1>

          <p className="mt-2 sm:mt-4 text-xs sm:text-sm lg:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Simulador interactivo de <strong>Asesur</strong>: proyecta tu retiro{' '}
            <strong>sin seguir aportando</strong> o <strong>comenzando hoy</strong>, calcula tu
            pensión <strong>AFORE Ley 97</strong>, detecta tu brecha y diseña tu{' '}
            <strong>Plan Personal de Retiro (PPR)</strong>.
          </p>

          {/* 2 Quick Scenario Cards (tablet & desktop) */}
          <div className="hidden md:grid mt-7 lg:mt-8 grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
            {(['ley97', 'ppr'] as SimulatorTab[]).map((key) => {
              const item = tabMeta[key];
              const isSelected = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => jumpToSimulator(key)}
                  className={`p-5 rounded-2xl border transition-colors cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-white border-[#0B192C] ring-2 ring-[#0B192C]/10 shadow-sm'
                      : 'bg-white/70 border-slate-200/90 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 mb-2">
                      {item.badge}
                    </span>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-[#0B192C]">
                      {item.icon}
                      <span>{item.short}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-snug">
                    {key === 'ley97' && 'Saldo AFORE real, brecha mensual y estrategia sugerida'}
                    {key === 'ppr' && 'Solo capital inicial, aportando hoy o plazo fijo'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Core Interactive Simulator */}
        <section id="simulador" ref={simulatorRef} className="scroll-mt-20">
          {/* Simulator Header + Tabs */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 no-print">
            <div>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[#C9963B]">
                Simulador Integral
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#0B192C] mt-0.5">
                {tabMeta[activeTab].label}
              </h2>
            </div>

            {/* Segmented Tab Control (tablet & desktop; mobile uses sticky bottom tab bar) */}
            <div className="hidden md:inline-flex p-1 rounded-2xl bg-slate-200/70 border border-slate-200 gap-1">
              {(['ley97', 'ppr'] as SimulatorTab[]).map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#0B192C] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B192C]'
                    }`}
                  >
                    {tabMeta[tab].icon}
                    <span>{tabMeta[tab].short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Calculator */}
          <div>
            {activeTab === 'ley97' && (
              <Ley97Calculator
                clientName={clientName}
                onTransferToPpr={handleTransferToPpr}
              />
            )}
            {activeTab === 'ppr' && (
              <PprCalculator clientName={clientName} externalPreset={pprPreset} />
            )}
          </div>
        </section>

        {/* Semi-static Informational Guide + 2026 Official Params */}
        <div className="no-print">
          <InfoPortal onSelectTab={jumpToSimulator} />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-10 sm:mt-12">
        <div className="max-w-7xl 2xl:max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1 max-w-2xl">
            <p className="font-bold text-[#0B192C] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
              ASESUR · Portal de Asesoría y Planeación para el Retiro
            </p>
            <p className="leading-relaxed">
              Las proyecciones son estimaciones ilustrativas basadas en la Ley del Seguro Social
              1997, Reforma de Pensiones 2020, comisiones CONSAR 2026, UMA 2026 ($117.31) y Ley del
              ISR (Arts. 93, 151 y 185). No constituyen resolución oficial del IMSS ni rendimiento
              garantizado.
            </p>
          </div>
          <div className="no-print flex items-center gap-2 shrink-0">
            <label className="text-[11px] text-slate-400">Asesor:</label>
            <input
              type="text"
              value={advisorName}
              onChange={(e) => setAdvisorName(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#0B192C] w-44 focus:outline-none focus:border-[#0B192C]"
            />
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Tab Bar (2 wide, ultra-clean tabs) */}
      <nav
        aria-label="Selector de simulador móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(11,25,44,0.06)] safe-bottom no-print"
      >
        <div className="grid grid-cols-2 gap-2 px-3 pt-2">
          {(
            [
              { id: 'ley97', label: 'AFORE · Ley 97', icon: <ShieldCheck className="w-4 h-4" /> },
              { id: 'ppr', label: 'PPR · Inversión', icon: <TrendingUp className="w-4 h-4" /> },
            ] as Array<{ id: SimulatorTab; label: string; icon: React.ReactNode }>
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSimulator(item.id)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                <span className={active ? 'text-[#E5B869]' : ''}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
