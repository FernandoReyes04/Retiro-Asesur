import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Scale,
  Building2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AFORE_LIST, PARAMS_2026 } from '../engine/mexicoParams';
import { formatMXN, formatMXNExact } from '../engine/pensionEngine';

interface InfoPortalProps {
  onSelectTab: (tab: 'ley97' | 'ppr') => void;
}

export const InfoPortal: React.FC<InfoPortalProps> = ({ onSelectTab }) => {
  const [mobileGuideOpen, setMobileGuideOpen] = useState(false);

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
            <p className="text-xs font-bold text-[#0B192C]">Guía del Retiro e Indicadores 2026</p>
            <p className="text-[11px] text-slate-500">Ley 97, PPR, UMA y tabla de AFOREs CONSAR</p>
          </div>
        </div>
        {mobileGuideOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>

      <div className={`${mobileGuideOpen ? 'block' : 'hidden'} md:block space-y-10 md:space-y-16`}>
        {/* 1. Los 2 Pilares del Retiro Moderno en México */}
        <section id="guia" className="scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#C9963B] mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              Guía Ejecutiva para el Cliente
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#0B192C] tracking-tight">
              ¿Cómo construir tu retiro en México?
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
              Para quienes cotizan bajo <strong>Ley 97 (AFORE)</strong> o trabajan de forma
              independiente, el retiro depende directamente del capital acumulado y del tiempo que
              lo dejes crecer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                <p className="text-xs text-slate-500 mt-1">
                  Tu pensión depende del saldo acumulado en tu cuenta individual
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>875 semanas en 2026</strong> (+25 por año hasta llegar a 1,000 en 2031).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      Aportación patronal creciente (Reforma 2020) hasta 2030, pero{' '}
                      <strong>suele dejar una brecha</strong> frente a tu nivel de vida actual.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      Si dejas de aportar y no cumples semanas mínimas, recibes tu saldo acumulado
                      en una exhibición (<strong>Negativa de Pensión</strong>).
                    </span>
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
                <p className="text-xs text-slate-500 mt-1">
                  Independientes, empresarios o complemento para cerrar tu brecha AFORE
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#C9963B] shrink-0 mt-0.5" />
                    <span>
                      <strong>100% flexible:</strong> invierte un capital sin seguir aportando,
                      aporta mes a mes, o aporta 10–15 años y deja crecer hasta los 65.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#C9963B] shrink-0 mt-0.5" />
                    <span>
                      <strong>Beneficios fiscales LISR:</strong> deducible hoy (Art. 151 / 185) o
                      libre de impuestos a los 60 años (Art. 93).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#C9963B] shrink-0 mt-0.5" />
                    <span>
                      Construye patrimonio real en <strong>pesos de hoy</strong> con interés
                      compuesto e independencia total del IMSS.
                    </span>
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

        {/* 2. Indicadores Oficiales 2026 + Tabla Real de AFOREs CONSAR */}
        <section id="herramientas" className="scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Parámetros Oficiales 2026 */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">
                <Scale className="w-3.5 h-3.5 text-[#C9963B]" />
                Marco Legal y Valores Reales 2026
              </div>
              <h3 className="font-display text-2xl text-[#0B192C] mb-5">
                Indicadores oficiales utilizados
              </h3>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">UMA Diaria 2026</p>
                  <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                    {formatMXNExact(PARAMS_2026.umaDaily)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Actualiza cada 1 feb</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Tope 25 UMAs / mes</p>
                  <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                    {formatMXN(PARAMS_2026.tope25UmaDaily * 30.4)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Tope SBC IMSS</p>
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
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Tope Art. 185 LISR</p>
                  <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                    {formatMXN(PARAMS_2026.art185MaxAnnualMxn)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Estímulo fiscal anual</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Fondo Bienestar (ref.)</p>
                  <p className="text-lg font-bold text-[#0B192C] tabular-nums mt-0.5">
                    {formatMXN(PARAMS_2026.fondoBienestarTopeMensual2026)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Tope salarial 65+ años</p>
                </div>
              </div>
            </div>

            {/* Tabla Real de AFOREs CONSAR 2026 */}
            <div className="lg:col-span-6 bg-[#0B192C] text-white rounded-2xl p-5 sm:p-7 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E5B869] mb-1">
                <Building2 className="w-3.5 h-3.5" />
                AFOREs en México · CONSAR 2026
              </div>
              <h3 className="font-display text-2xl text-white mb-2">
                Comisiones y rendimiento real de referencia
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Al seleccionar tu AFORE en el simulador, se cargan automáticamente su comisión
                vigente y su rendimiento real histórico de referencia.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {AFORE_LIST.map((af) => (
                  <div
                    key={af.id}
                    className="flex items-center justify-between rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5 tabular-nums"
                  >
                    <span className="font-bold text-white">{af.name}</span>
                    <span className="text-[11px] text-slate-300">
                      Com. <strong className="text-[#E5B869]">{af.commission.toFixed(2)}%</strong> ·{' '}
                      {af.suggestedRealReturn}% real
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
