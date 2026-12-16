import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  HeartPulse,
  PiggyBank,
  Receipt,
  Sparkles,
  Table2,
  TrendingDown,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import {
  COLEGIATURA_CAPS_2026,
  FiscalInput,
  ISR_ANNUAL_TABLE_2026,
  TaxRegimeType,
  calculateFiscalOptimization,
} from '../engine/fiscalEngine';
import { formatMXN, formatMXNExact } from '../engine/pensionEngine';
import { DualLineChart } from './SvgCharts';

interface FiscalOptimizerProps {
  clientName: string;
}

export const FiscalOptimizer: React.FC<FiscalOptimizerProps> = ({ clientName }) => {
  const [input, setInput] = useState<FiscalInput>({
    clientName,
    regime: 'sueldos',
    annualGrossIncome: 960000, // $80,000/mes
    businessExpenses: 240000,
    useBlindDeductionArrendamiento: true,
    gmmAnnualPremium: 42000,
    pprArt151Annual: 84000,
    art185Annual: 0,
    medicalDentalAnnual: 12000,
    mortgageRealInterestAnnual: 0,
    colegiaturasAnnual: 0,
    reinvestHorizonYears: 25,
    reinvestReturnPct: 9.5,
  });

  const [showOtherDeductions, setShowOtherDeductions] = useState(false);
  const [showIsrTable, setShowIsrTable] = useState(false);

  const result = useMemo(
    () => calculateFiscalOptimization({ ...input, clientName }),
    [input, clientName]
  );

  const update = <K extends keyof FiscalInput>(key: K, value: FiscalInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const chartData = useMemo(
    () =>
      result.reinvestSeries.map((pt) => ({
        xLabel: `Año ${pt.year}`,
        primary: pt.reinvestedCapital,
        secondary: pt.cumulativeRefunds,
      })),
    [result.reinvestSeries]
  );

  const globalUsedPct =
    result.globalPersonalCap > 0
      ? Math.min(100, (result.appliedGlobalPersonal / result.globalPersonalCap) * 100)
      : 0;
  const pprUsedPct =
    result.pprArt151Cap > 0
      ? Math.min(100, (result.appliedPprArt151 / result.pprArt151Cap) * 100)
      : 0;

  const regimes: Array<{ id: TaxRegimeType; title: string; subtitle: string }> = [
    { id: 'sueldos', title: 'Sueldos y Salarios', subtitle: 'Asalariado / Ejecutivo' },
    { id: 'actividad_empresarial', title: 'Actividad Empresarial', subtitle: 'Profesionista / Independiente' },
    { id: 'arrendamiento', title: 'Arrendamiento', subtitle: 'Rentas (con ded. ciega 35%)' },
  ];

  return (
    <div className="space-y-6">
      {/* Selector de Régimen (100% visible desde 320px sin recorte) */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3 no-print">
        {regimes.map((r) => {
          const active = input.regime === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => update('regime', r.id)}
              className={`min-w-0 text-center sm:text-left px-1.5 py-2.5 sm:p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B192C] text-white border-[#0B192C] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-[10.5px] sm:text-sm font-bold leading-tight break-words">{r.title}</p>
              <p className={`hidden sm:block text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {r.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0B192C]">Optimizador Fiscal · LISR 2026</h3>
              <p className="text-xs text-slate-500">Tarifa anual oficial SAT (Anexo 8 · Art. 152)</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 tabular-nums">
              ISR {result.currentScenario.marginalRate}%
            </span>
          </div>

          {/* Ingreso anual bruto */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label className="font-semibold text-slate-600">Ingreso anual bruto acumulable</label>
              <span className="font-semibold text-slate-400 tabular-nums">
                {formatMXN(input.annualGrossIncome / 12)}/mes
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm text-slate-400">$</span>
              <input
                type="number"
                min={100000}
                step={60000}
                value={input.annualGrossIncome}
                onChange={(e) => update('annualGrossIncome', Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 pl-7 pr-4 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0B192C]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[540000, 840000, 1200000, 1800000].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => update('annualGrossIncome', inc)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                    input.annualGrossIncome === inc
                      ? 'bg-[#0B192C] text-white border-[#0B192C]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {formatMXN(inc / 12)}/mes
                </button>
              ))}
            </div>
          </div>

          {/* Gastos de operación si aplica */}
          {input.regime === 'actividad_empresarial' && (
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Gastos deducibles de operación anual
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-sm text-slate-400">$</span>
                <input
                  type="number"
                  min={0}
                  step={20000}
                  value={input.businessExpenses}
                  onChange={(e) => update('businessExpenses', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-200 bg-white pl-7 pr-3 py-2 text-sm font-bold text-[#0B192C] tabular-nums"
                />
              </div>
            </div>
          )}

          {input.regime === 'arrendamiento' && (
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.useBlindDeductionArrendamiento}
                  onChange={(e) => update('useBlindDeductionArrendamiento', e.target.checked)}
                  className="accent-[#0B192C]"
                />
                Aplicar deducción ciega (35% automático)
              </label>
              {!input.useBlindDeductionArrendamiento && (
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={input.businessExpenses}
                  onChange={(e) => update('businessExpenses', Math.max(0, Number(e.target.value) || 0))}
                  placeholder="Gastos comprobables anuales"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold tabular-nums"
                />
              )}
            </div>
          )}

          {/* Bloque Estrategia Asesur: GMM + PPR */}
          <div className="rounded-2xl bg-amber-50/50 border border-amber-200/80 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#0B192C] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C9963B]" />
                Estrategia Asesur · PPR + GMM
              </p>
              <button
                type="button"
                onClick={() => update('pprArt151Annual', Math.round(result.pprArt151Cap))}
                className="text-[11px] font-bold text-[#8F651D] hover:underline cursor-pointer"
              >
                Llenar tope PPR
              </button>
            </div>

            {/* GMM */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                  Seguro GMM anual (CFDI D07)
                </label>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {formatMXN(input.gmmAnnualPremium / 12)}/mes
                </span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2 text-sm text-slate-400">$</span>
                <input
                  type="number"
                  min={0}
                  step={3000}
                  value={input.gmmAnnualPremium}
                  onChange={(e) => update('gmmAnnualPremium', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 bg-white pl-7 pr-3 py-2 text-sm font-bold text-[#0B192C] tabular-nums"
                />
              </div>
            </div>

            {/* PPR Art. 151 */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <PiggyBank className="w-3.5 h-3.5 text-[#0F766E]" />
                  PPR Art. 151 anual (CFDI D06)
                </label>
                <span className="text-[11px] text-[#0F766E] font-semibold tabular-nums">
                  Tope: {formatMXN(result.pprArt151Cap)}
                </span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2 text-sm text-slate-400">$</span>
                <input
                  type="number"
                  min={0}
                  step={6000}
                  value={input.pprArt151Annual}
                  onChange={(e) => update('pprArt151Annual', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 bg-white pl-7 pr-3 py-2 text-sm font-bold text-[#0B192C] tabular-nums"
                />
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-[#0F766E] transition-all"
                    style={{ width: `${pprUsedPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                  {pprUsedPct.toFixed(0)}% tope independiente
                </span>
              </div>
            </div>
          </div>

          {/* Otras deducciones personales desplegables */}
          <div className="pt-2 border-t border-slate-100 no-print">
            <button
              type="button"
              onClick={() => setShowOtherDeductions(!showOtherDeductions)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-[#0B192C] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Otras deducciones (médicos, hipoteca, colegiaturas, Art. 185)
              </span>
              {showOtherDeductions ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showOtherDeductions && (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      Médicos / dentales (D01)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={2000}
                      value={input.medicalDentalAnnual}
                      onChange={(e) => update('medicalDentalAnnual', Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      Int. reales hipoteca (D05)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={input.mortgageRealInterestAnnual}
                      onChange={(e) =>
                        update('mortgageRealInterestAnnual', Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      Colegiaturas (D10 indep.)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={2000}
                      value={input.colegiaturasAnnual}
                      onChange={(e) => update('colegiaturasAnnual', Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">
                      Art. 185 (hasta $152k)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      max={152000}
                      value={input.art185Annual}
                      onChange={(e) => update('art185Annual', Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  Topes colegiaturas por alumno:{' '}
                  {COLEGIATURA_CAPS_2026.map((c) => `${c.label} ${formatMXN(c.cap)}`).join(' · ')}.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 flex items-start gap-2 text-[11px] text-slate-500">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>
              <strong>Nota RESICO:</strong> Quienes tributan exclusivamente en RESICO no aplican
              deducciones personales Art. 151 (pueden usar PPR Art. 93 exento a los 60 años).
            </span>
          </div>
        </div>

        {/* Right: Closing Dashboard */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero Fiscal Savings Card */}
          <div className="bg-[#0B192C] text-white rounded-2xl p-5 sm:p-7 shadow-sm print-break-avoid">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#E5B869] font-semibold">
                  Impacto Fiscal Estimado · Declaración Anual 2026
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Deducciones totales aplicadas: {formatMXN(result.totalDeductionsApplied)}
                </p>
              </div>
              {result.droppedBracket && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <TrendingDown className="w-3.5 h-3.5" />
                  Baja de escalón ({result.currentScenario.marginalRate}% →{' '}
                  {result.proposedScenario.marginalRate}%)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div className="rounded-xl bg-white/8 p-4">
                <p className="text-[11px] text-slate-300">ISR actual sin estrategia</p>
                <p className="text-xl font-bold text-slate-200 tabular-nums mt-1">
                  {formatMXN(result.currentScenario.isrAnnual)}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Tasa efectiva {result.currentScenario.effectiveRate.toFixed(1)}%
                </p>
              </div>

              <div className="rounded-xl bg-white/8 p-4">
                <p className="text-[11px] text-slate-300">ISR con estrategia Asesur</p>
                <p className="text-xl font-bold text-white tabular-nums mt-1">
                  {formatMXN(result.proposedScenario.isrAnnual)}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Tasa efectiva {result.proposedScenario.effectiveRate.toFixed(1)}%
                </p>
              </div>

              <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 p-4">
                <p className="text-[11px] font-semibold text-emerald-200">
                  Devolución / Ahorro SAT anual
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300 tabular-nums mt-0.5">
                  +{formatMXN(result.annualTaxSavings)}
                </p>
                <p className="text-[10px] text-emerald-100/80 mt-0.5 tabular-nums">
                  ≈ {formatMXN(result.annualTaxSavings / 12)}/mes recuperados
                </p>
              </div>
            </div>
          </div>

          {/* Argumento de Cierre: Costo Real Neto de GMM y PPR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print-break-avoid">
            {/* GMM Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                  <HeartPulse className="w-4 h-4 text-rose-600" />
                  Costo Real de tu GMM
                </span>
                {result.gmmDiscountPct > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 tabular-nums">
                    -{result.gmmDiscountPct.toFixed(0)}% vía SAT
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Prima anual contratada</span>
                  <span className="font-semibold tabular-nums">
                    {formatMXN(input.gmmAnnualPremium)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Devolución SAT estimada</span>
                  <span className="tabular-nums">-{formatMXN(result.gmmTaxRefund)}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline">
                  <span className="font-bold text-[#0B192C]">Costo real neto anual</span>
                  <span className="text-xl font-extrabold text-[#0B192C] tabular-nums">
                    {formatMXN(result.gmmNetCost)}
                  </span>
                </div>
              </div>
            </div>

            {/* PPR Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                  <PiggyBank className="w-4 h-4 text-[#0F766E]" />
                  Costo Real de tu PPR
                </span>
                {result.pprDiscountPct > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-[#0F766E] tabular-nums">
                    {result.pprDiscountPct.toFixed(0)}% subsidiado SAT
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Inversión anual en tu PPR</span>
                  <span className="font-semibold tabular-nums">
                    {formatMXN(input.pprArt151Annual + input.art185Annual)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Devolución SAT estimada</span>
                  <span className="tabular-nums">-{formatMXN(result.pprTaxRefund)}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline">
                  <span className="font-bold text-[#0B192C]">Desembolso neto real</span>
                  <span className="text-xl font-extrabold text-[#0F766E] tabular-nums">
                    {formatMXN(result.pprNetOutOfPocket)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Uso de Bolsas Legales Independientes + Óptimo Legal */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs print-break-avoid space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#C9963B]" />
                Tus bolsas independientes de deducción (LISR 2026)
              </h4>
              {result.leftOnTableSavings > 500 && (
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full tabular-nums">
                  Aún puedes recuperar +{formatMXN(result.leftOnTableSavings)}/año
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-slate-700">Bolsa Global (GMM + Médicos + Hip.)</span>
                  <span className="font-bold text-[#0B192C] tabular-nums">{globalUsedPct.toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden mb-1.5">
                  <div
                    className="h-full bg-[#0B192C] transition-all"
                    style={{ width: `${globalUsedPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  Usado: {formatMXN(result.appliedGlobalPersonal)} de{' '}
                  <strong>{formatMXN(result.globalPersonalCap)}</strong> (15% o 5 UMAs)
                </p>
              </div>

              <div className="rounded-xl bg-teal-50/50 p-3.5">
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-teal-900">Bolsa PPR Independiente (Art. 151 V)</span>
                  <span className="font-bold text-[#0F766E] tabular-nums">{pprUsedPct.toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-teal-100 overflow-hidden mb-1.5">
                  <div
                    className="h-full bg-[#0F766E] transition-all"
                    style={{ width: `${pprUsedPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-teal-900/80 tabular-nums">
                  Usado: {formatMXN(result.appliedPprArt151)} de{' '}
                  <strong>{formatMXN(result.pprArt151Cap)}</strong> (10% o 5 UMAs)
                </p>
              </div>
            </div>
          </div>

          {/* Proyección Patrimonial Reinvirtiendo la Devolución del SAT */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs print-break-avoid">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h4 className="text-sm font-bold text-[#0B192C]">
                  Patrimonio extra reinvirtiendo tu devolución del SAT
                </h4>
                <p className="text-xs text-slate-500">
                  Dinero que hoy se va a impuestos, convertido en patrimonio a{' '}
                  <strong>{input.reinvestHorizonYears} años</strong> ({input.reinvestReturnPct}% anual):{' '}
                  <strong className="text-[#0F766E] tabular-nums">
                    {formatMXN(result.reinvestFinalCapital)}
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-2 no-print shrink-0">
                <span className="text-[11px] text-slate-500">Plazo:</span>
                <select
                  value={input.reinvestHorizonYears}
                  onChange={(e) => update('reinvestHorizonYears', Number(e.target.value))}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-[#0B192C] bg-white"
                >
                  {[10, 15, 20, 25, 30].map((y) => (
                    <option key={y} value={y}>
                      {y} años
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <DualLineChart
              data={chartData}
              primaryLabel="Capital acumulado reinvirtiendo devolución SAT"
              secondaryLabel="Devoluciones SAT acumuladas sin invertir"
              primaryColor="#0F766E"
              secondaryColor="#C9963B"
            />
          </div>

          {/* Tarifa Oficial ISR 2026 Desplegable */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowIsrTable(!showIsrTable)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                <Table2 className="w-4 h-4 text-[#C9963B]" />
                Tarifa Anual Oficial ISR 2026 (Anexo 8 SAT · Art. 152 LISR)
              </span>
              {showIsrTable ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showIsrTable && (
              <div className="overflow-x-auto border-t border-slate-100">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">Límite inferior</th>
                      <th className="py-2.5 px-4 font-semibold">Límite superior</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Cuota fija</th>
                      <th className="py-2.5 px-4 font-semibold text-right">% Excedente</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {ISR_ANNUAL_TABLE_2026.map((b, i) => {
                      const isCurrent = i === result.currentScenario.bracketIndex;
                      const isProposed = i === result.proposedScenario.bracketIndex;
                      return (
                        <tr
                          key={i}
                          className={
                            isProposed
                              ? 'bg-emerald-50/80 font-bold text-emerald-950'
                              : isCurrent
                              ? 'bg-amber-50/80 font-semibold text-amber-950'
                              : 'text-slate-600'
                          }
                        >
                          <td className="py-2 px-4">{formatMXNExact(b.lowerLimit)}</td>
                          <td className="py-2 px-4">
                            {Number.isFinite(b.upperLimit)
                              ? formatMXNExact(b.upperLimit)
                              : 'En adelante'}
                          </td>
                          <td className="py-2 px-4 text-right">{formatMXNExact(b.fixedFee)}</td>
                          <td className="py-2 px-4 text-right">
                            {b.marginalRate.toFixed(2)}%
                            {isProposed && (
                              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                                Estrategia
                              </span>
                            )}
                            {isCurrent && !isProposed && (
                              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-600 text-white">
                                Hoy
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
