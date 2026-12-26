import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Printer,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Menu,
  X,
} from 'lucide-react';
import { GuidePage, IndicatorsPage } from './components/InfoPortal';
import { Ley97Calculator } from './components/Ley97Calculator';
import { PprCalculator } from './components/PprCalculator';
import { AboutMeSection, VlogSection } from './components/VlogAndAbout';

type SimulatorTab = 'ley97' | 'ppr';
type PageRoute = 'inicio' | 'sobre-mi' | 'simulador' | 'guia' | 'indicadores';

const NAV_ITEMS: Array<{ route: PageRoute; hash: string; label: string }> = [
  { route: 'sobre-mi', hash: '#/sobre-mi', label: 'Sobre mí' },
  { route: 'simulador', hash: '#/simulador', label: 'Simulador' },
  { route: 'guia', hash: '#/guia', label: 'Guía del retiro' },
  { route: 'indicadores', hash: '#/indicadores', label: 'Indicadores' },
];

function parseHashRoute(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (raw === 'sobre-mi') return 'sobre-mi';
  if (raw === 'simulador') return 'simulador';
  if (raw === 'guia') return 'guia';
  if (raw === 'indicadores') return 'indicadores';
  return 'inicio';
}

export function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [activeTab, setActiveTab] = useState<SimulatorTab>('ppr');
  const clientName = 'Cliente Asesur';
  const advisorName = 'Gerardo Reyes';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pprPreset, setPprPreset] = useState<{
    monthly: number;
    currentAge: number;
    retirementAge: number;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (target: PageRoute) => {
    const nextHash = target === 'inicio' ? '#/' : `#/${target}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const openSimulatorWithTab = (tab: SimulatorTab) => {
    setActiveTab(tab);
    navigateTo('simulador');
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
    openSimulatorWithTab('ppr');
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
    <div
      className={`min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] overflow-x-hidden ${
        route === 'simulador' ? 'pb-20 md:pb-0' : ''
      }`}
    >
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

      {/* Sticky Minimalist Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 no-print">
        <div className="max-w-7xl 2xl:max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand -> Inicio / Blog */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('inicio');
            }}
            className="flex items-center gap-2 shrink-0 min-w-0"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0B192C] text-[#E5B869] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center tracking-tight shadow-xs shrink-0">
              AS
            </span>
            <div className="leading-tight truncate">
              <p className="text-sm font-extrabold tracking-tight text-[#0B192C] truncate">
                ASESUR <span className="font-medium text-[#C9963B]">Blog & Retiro</span>
              </p>
              <p className="text-[10px] text-slate-500 font-medium hidden sm:block">
                Educación Financiera y Simulador
              </p>
            </div>
          </a>

          {/* Center nav links: Sobre mí · Simulador · Guía del retiro · Indicadores */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1.5 lg:gap-2 text-xs font-semibold shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <a
                  key={item.route}
                  href={item.hash}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.route);
                  }}
                  className={`px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0B192C] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0B192C] hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            {route === 'simulador' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#162b47] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5 text-[#E5B869]" />
                <span>PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Abrir menú de secciones"
              className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu with all pages */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-sm">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('inicio');
              }}
              className={`block py-2.5 px-3 rounded-xl text-xs font-bold ${
                route === 'inicio'
                  ? 'bg-[#0B192C] text-white'
                  : 'text-[#0B192C] hover:bg-slate-50'
              }`}
            >
              Inicio · Blog
            </a>
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <a
                  key={item.route}
                  href={item.hash}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.route);
                  }}
                  className={`block py-2.5 px-3 rounded-xl text-xs font-bold ${
                    active
                      ? 'bg-[#0B192C] text-white'
                      : 'text-[#0B192C] hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content — Dedicated Screen per Route */}
      <main className="flex-1 max-w-7xl 2xl:max-w-[1380px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
        {/* PANTALLA 1: INICIO / BLOG */}
        {route === 'inicio' && (
          <div className="space-y-12 sm:space-y-16">
            <section className="text-center max-w-3xl mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[#8F651D] text-[10px] sm:text-xs font-semibold mb-3 sm:mb-5">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Blog de Retiro · Asesur · Datos Reales 2026
              </span>

              <h1 className="font-display text-[clamp(1.85rem,5.5vw,3.85rem)] text-[#0B192C] tracking-tight leading-[1.08]">
                Tu retiro, explicado con{' '}
                <span className="italic text-[#C9963B]">claridad</span> y números reales.
              </h1>

              <p className="mt-3 sm:mt-4 text-xs sm:text-sm lg:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                Bienvenido a mi espacio educativo de planeación patrimonial. Aquí comparto
                explicaciones claras sobre <strong>Ley 97 (AFORE)</strong> y <strong>PPR</strong>,
                junto con mi <strong>simulador interactivo</strong> para que veas tus números reales
                hoy mismo.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('simulador')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl bg-[#0B192C] hover:bg-[#162b47] text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                >
                  Abrir simulador
                  <ArrowRight className="w-4 h-4 text-[#E5B869]" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('sobre-mi')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl bg-white hover:bg-slate-50 text-[#0B192C] border border-slate-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#C9963B]" />
                  Conoce sobre mí
                </button>
              </div>
            </section>

            <VlogSection onSelectTab={openSimulatorWithTab} />
          </div>
        )}

        {/* PANTALLA 2: SOBRE MÍ */}
        {route === 'sobre-mi' && (
          <AboutMeSection advisorName={advisorName} onSelectTab={openSimulatorWithTab} />
        )}

        {/* PANTALLA 3: SIMULADOR (100% dedicado, sin ruido) */}
        {route === 'simulador' && (
          <section className="space-y-4 sm:space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 no-print">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[#C9963B]">
                  Simulador Integral de Retiro · Asesur
                </p>
                <h1 className="font-display text-2xl sm:text-4xl text-[#0B192C] mt-0.5">
                  {tabMeta[activeTab].label}
                </h1>
              </div>

              {/* Segmented Tab Control */}
              <div className="hidden md:inline-flex p-1 rounded-2xl bg-slate-200/70 border border-slate-200 gap-1">
                {(['ppr', 'ley97'] as SimulatorTab[]).map((tab) => {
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

            {activeTab === 'ley97' && (
              <Ley97Calculator
                clientName={clientName}
                onTransferToPpr={handleTransferToPpr}
              />
            )}
            {activeTab === 'ppr' && (
              <PprCalculator clientName={clientName} externalPreset={pprPreset} />
            )}
          </section>
        )}

        {/* PANTALLA 4: GUÍA DEL RETIRO */}
        {route === 'guia' && <GuidePage onSelectTab={openSimulatorWithTab} />}

        {/* PANTALLA 5: INDICADORES 2026 */}
        {route === 'indicadores' && <IndicatorsPage onSelectTab={openSimulatorWithTab} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-auto">
        <div className="max-w-7xl 2xl:max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1 max-w-2xl">
            <p className="font-bold text-[#0B192C] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
              ASESUR · Blog de Retiro y Simulador Patrimonial
            </p>
            <p className="leading-relaxed">
              Las proyecciones son estimaciones ilustrativas basadas en la Ley del Seguro Social
              1997, Reforma de Pensiones 2020, comisiones CONSAR 2026, UMA 2026 ($117.31) y Ley del
              ISR (Arts. 93, 151 y 185). No constituyen resolución oficial del IMSS ni rendimiento
              garantizado.
            </p>
          </div>
          <div className="no-print text-xs font-semibold text-[#0B192C] shrink-0">
            Asesor: <span className="text-[#C9963B]">{advisorName}</span>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Tab Bar (solo dentro de la pantalla Simulador) */}
      {route === 'simulador' && (
        <nav
          aria-label="Selector de simulador móvil"
          className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(11,25,44,0.06)] safe-bottom no-print"
        >
          <div className="grid grid-cols-2 gap-2 px-3 pt-2">
            {(
              [
                { id: 'ppr', label: 'PPR · Inversión', icon: <TrendingUp className="w-4 h-4" /> },
                { id: 'ley97', label: 'AFORE · Ley 97', icon: <ShieldCheck className="w-4 h-4" /> },
              ] as Array<{ id: SimulatorTab; label: string; icon: React.ReactNode }>
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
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
      )}
    </div>
  );
}

export default App;
