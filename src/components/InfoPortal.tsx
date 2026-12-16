import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  TrendingUp,
  Landmark,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Scale,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AFORE_LIST, PARAMS_2026 } from '../engine/mexicoParams';
import { formatMXN, formatMXNExact } from '../engine/pensionEngine';

interface InfoPortalProps {
  onSelectTab: (tab: 'ley73' | 'ley97' | 'ppr') => void;
}

export const InfoPortal: React.FC<InfoPortalProps> = ({ onSelectTab }) => {
  // Mini verificador rápido de Conservación de Derechos y Tope UMA
  const [checkWeeks, setCheckWeeks] = useState(800);
  const [checkYearsBaja, setCheckYearsBaja] = useState(2);
  const [mobileGuideOpen, setMobileGuideOpen] = useState(false);

  const conservacionYears = Math.max(1, (checkWeeks / 52) * 0.25);
  const isVigente = checkYearsBaja <= conservacionYears;
  const m40Ok = checkYearsBaja <= 5;

  return (
    <div className="space-y-6 md:space-y-16">
      {/* Mobile collapsible header so phone view stays ultra-simple */}
      <button
        type="button"
        onClick={() => setMobileGuideOpen(!mobileGuideOpen)}
        className="md:hidden w-full bg-white rounded-2xl border border-slate-200/90 px-4 py-3.5 flex items-center justify-between text-left shadow-xs cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-amber-50 text-[#C9963B] inline-flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-[#0B192C]">Guía del Retiro y Marco Legal 2026</p>
            <p className="text-[11px] text-slate-500">Pilares, UMA, AFOREs y Conservación de Derechos</p>
          </div>
        </div>
        {mobileGuideOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>

      <div className={`${mobileGuideOpen ? 'block' : 'hidden'} md:block space-y-10 md:space-y-16`}>
      {/* 1. Los 3 Pilares del Retiro en México */}
      <section id="guia" className="scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#C9963B] mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            Guía Ejecutiva para el Cliente
          </span>
          <h2 className="font-display text-3xl sm:text-4xl text-[#0B192C] tracking-tight">
            ¿Cómo funciona realmente el retiro en México?
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
            Todo trabajador o independiente en México se ubica en uno de estos tres caminos.
            Identificar el régimen correcto es el primer paso para tomar decisiones inteligentes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Ley 73 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0B192C] text-white">
                  <Landmark className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  Antes del 1 jul 1997
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0B192C]">Ley 73 (IMSS)</h3>
              <p className="text-xs text-slate-500 mt-1">Pensión vitalicia pagada por el Gobierno Federal</p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Mínimo 500 semanas</strong> y 60+ años (75% a 100%).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Depende de <strong>semanas totales</strong> y el <strong>salario promedio de las últimas 250 semanas</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Permite potenciar la pensión con <strong>Modalidad 40</strong> o incluso pensionarse sin seguir aportando si conserva derechos.</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onSelectTab('ley73')}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-[#0B192C] text-[#0B192C] hover:text-white text-sm font-semibold border border-slate-200 hover:border-[#0B192C] transition-colors cursor-pointer"
            >
              Simular Ley 73
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Ley 97 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0F766E] text-white">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800">
                  Desde 1 jul 1997
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0B192C]">Ley 97 (AFORE)</h3>
              <p className="text-xs text-slate-500 mt-1">Tu pensión depende del saldo acumulado en tu cuenta</p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>875 semanas en 2026</strong> (+25 por año hasta 1,000 en 2031).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Aportación patronal creciente (Reforma 2020) hasta 2030, pero <strong>suele dejar una brecha</strong> frente a tu nivel de vida.</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>Si dejas de aportar y no cumples semanas, recibes tu saldo en una exhibición (<strong>Negativa de Pensión</strong>).</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onSelectTab('ley97')}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-teal-50/70 hover:bg-[#0F766E] text-[#0F766E] hover:text-white text-sm font-semibold border border-teal-200 hover:border-[#0F766E] transition-colors cursor-pointer"
            >
              Simular AFORE y Brecha
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Retiro Privado / PPR */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#C9963B] text-white">
                  <TrendingUp className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">
                  Cualquier persona
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0B192C]">Plan Privado / PPR</h3>
              <p className="text-xs text-slate-500 mt-1">Independientes, empresarios o complemento a tu pensión</p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9963B] shrink-0 mt-0.5" />
                  <span><strong>100% flexible:</strong> invierte capital sin seguir aportando, aporta mes a mes, o aporta 10–15 años y deja crecer.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9963B] shrink-0 mt-0.5" />
                  <span><strong>Beneficios fiscales LISR:</strong> deducible hoy (Art. 151 / 185) o libre de impuestos a los 60 años (Art. 93).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9963B] shrink-0 mt-0.5" />
                  <span>Cierra la brecha de retiro con interés compuesto e <strong>independencia total del IMSS</strong>.</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onSelectTab('ppr')}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-50/70 hover:bg-[#C9963B] text-[#8F651D] hover:text-white text-sm font-semibold border border-amber-200 hover:border-[#C9963B] transition-colors cursor-pointer"
            >
              Simular PPR / Inversión
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Parámetros Oficiales 2026 + Verificador Legal Rápido */}
      <section id="herramientas" className="scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Parámetros Oficiales 2026 */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">
              <Scale className="w-3.5 h-3.5 text-[#C9963B]" />
              Marco Legal y Valores Reales 2026
            </div>
            <h3 className="font-display text-2xl text-[#0B192C] mb-5">
              Indicadores oficiales utilizados en las proyecciones
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">UMA Diaria 2026</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                  {formatMXNExact(PARAMS_2026.umaDaily)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Actualiza cada 1 feb</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">Tope 25 UMAs / día</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                  {formatMXNExact(PARAMS_2026.tope25UmaDaily)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {formatMXN(PARAMS_2026.tope25UmaDaily * 30.4)}/mes
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">PMG Ley 73 (2026)</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                  {formatMXNExact(PARAMS_2026.pmgMonthly2026)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Piso garantizado/mes</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">Cuota Mod. 40 (2026)</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">14.438%</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Gradual a 18.8% en 2030</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">Semanas Ley 97 (2026)</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">875 sem.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">+25/año hasta 1,000</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                <p className="text-[11px] font-medium text-slate-500">Tope PPR Art. 151</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                  {formatMXN(PARAMS_2026.umaAnnual * 5)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">5 UMAs o 10% ingreso</p>
              </div>
            </div>

            {/* Comisiones AFORE CONSAR */}
            <div className="mt-5 pt-5 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-2.5">
                Comisiones AFORE reales 2026 (CONSAR) y rendimiento real de referencia:
              </p>
              <div className="flex flex-wrap gap-2">
                {AFORE_LIST.slice(0, 6).map((af) => (
                  <span
                    key={af.id}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-700 tabular-nums"
                  >
                    <strong className="text-[#0B192C]">{af.name}</strong>
                    <span className="text-slate-400">·</span>
                    <span>{af.commission.toFixed(2)}% com.</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Verificador rápido Conservación de Derechos (Art. 150 LSS) */}
          <div className="lg:col-span-5 bg-[#0B192C] text-white rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E5B869] mb-1">
                <Clock className="w-3.5 h-3.5" />
                Verificador Legal Express · Art. 150 LSS
              </div>
              <h3 className="font-display text-2xl text-white mb-2">
                Conservación de derechos y ventana Mod. 40
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-5">
                Si dejaste de cotizar al IMSS, tus derechos se conservan por una cuarta parte del
                tiempo cotizado (mínimo 1 año). Para entrar a Modalidad 40 no deben pasar más de 5
                años desde tu baja.
              </p>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Semanas cotizadas acumuladas</span>
                    <span className="font-bold text-white tabular-nums">{checkWeeks} semanas</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={2200}
                    step={25}
                    value={checkWeeks}
                    onChange={(e) => setCheckWeeks(Number(e.target.value))}
                    className="w-full accent-[#C9963B]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Años desde la última baja IMSS</span>
                    <span className="font-bold text-white tabular-nums">
                      {checkYearsBaja} {checkYearsBaja === 1 ? 'año' : 'años'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={0.5}
                    value={checkYearsBaja}
                    onChange={(e) => setCheckYearsBaja(Number(e.target.value))}
                    className="w-full accent-[#C9963B]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">Periodo de conservación</p>
                <p className="text-lg font-bold text-[#E5B869] tabular-nums mt-0.5">
                  {conservacionYears.toFixed(1)} años
                </p>
                <p
                  className={`text-[11px] font-semibold mt-1 ${
                    isVigente ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isVigente ? '● Derechos vigentes' : '● Requiere reactivar (52 sem.)'}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">Acceso Modalidad 40</p>
                <p className="text-lg font-bold text-white tabular-nums mt-0.5">
                  {m40Ok ? 'Disponible' : 'Expirado'}
                </p>
                <p
                  className={`text-[11px] font-semibold mt-1 ${
                    m40Ok ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {m40Ok
                    ? `Quedan ${(5 - checkYearsBaja).toFixed(1)} años`
                    : 'Pasaron más de 5 años'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
};
