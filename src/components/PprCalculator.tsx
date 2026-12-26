import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Clock,
  Receipt,
  Table2,
  BarChart3,
  MessageCircle,
  GitBranch,
} from 'lucide-react';
import {
  PprFiscalRegime,
  PprFrequency,
  PprInput,
  PprStrategyMode,
  calculatePpr,
  formatMXN,
} from '../engine/pensionEngine';
import { DualLineChart } from './SvgCharts';
import { NumericInput } from './NumericInput';

interface PprCalculatorProps {
  clientName: string;
  externalPreset?: {
    monthly: number;
    currentAge: number;
    retirementAge: number;
    nonce: number;
  } | null;
}

export const PprCalculator: React.FC<PprCalculatorProps> = ({
  clientName,
  externalPreset,
}) => {
  const [input, setInput] = useState<PprInput>({
    clientName,
    gender: 'hombre',
    currentAge: 35,
    retirementAge: 65,
    strategyMode: 'aportando',
    initialCapital: 0,
    periodicContribution: 3500,
    frequency: 'mensual',
    contributionYears: 15,
    growWithInflation: true,
    annualNominalReturn: 9.5,
    inflationRate: 4.0,
    fiscalRegime: 'art151',
    annualGrossIncome: 600000,
    marginalIsrRate: 30,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showVolatility, setShowVolatility] = useState(false);

  // Referencia histórica ilustrativa (rendimiento anual MXN portafolio global dinámico 2016-2025)
  const historicalReturns = [
    { year: '2016', pct: 25.4 },
    { year: '2017', pct: 16.2 },
    { year: '2018', pct: -6.9 },
    { year: '2019', pct: 22.8 },
    { year: '2020', pct: 18.9 },
    { year: '2021', pct: 24.1 },
    { year: '2022', pct: -20.8 },
    { year: '2023', pct: 11.4 },
    { year: '2024', pct: 41.6 },
    { year: '2025', pct: 13.8 },
  ];

  useEffect(() => {
    if (externalPreset) {
      setInput((prev) => ({
        ...prev,
        strategyMode: 'aportando',
        frequency: 'mensual',
        periodicContribution: externalPreset.monthly,
        currentAge: externalPreset.currentAge,
        retirementAge: externalPreset.retirementAge,
      }));
    }
  }, [externalPreset]);

  const result = useMemo(
    () => calculatePpr({ ...input, clientName }),
    [input, clientName]
  );

  const update = <K extends keyof PprInput>(key: K, value: PprInput[K]) => {
    setInput((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'strategyMode' && value === 'solo_capital' && next.initialCapital === 0) {
        next.initialCapital = 300000;
      }
      return next;
    });
  };

  const chartData = useMemo(
    () =>
      result.yearlyRows.map((r) => ({
        xLabel: `${r.age} años`,
        primary: r.nominalBalanceHigh,
        secondary: r.cumulativeContribution,
        tertiary: r.realBalanceToday,
        bandLow: r.nominalBalanceLow,
        bandHigh: r.nominalBalanceHigh,
      })),
    [result.yearlyRows]
  );

  const whatsappShareUrl = useMemo(() => {
    const modeLabel =
      input.strategyMode === 'solo_capital'
        ? `Solo capital inicial (${formatMXN(input.initialCapital)}) sin volver a aportar`
        : input.strategyMode === 'aportar_y_dejar_crecer'
        ? `${formatMXN(input.periodicContribution)} (${input.frequency}) durante ${result.effectiveContributionYears} años y dejar crecer hasta los ${input.retirementAge}`
        : `${formatMXN(input.periodicContribution)} (${input.frequency}) hasta los ${input.retirementAge} años`;

    const msg = [
      `Hola, te comparto mi simulación de retiro en Asesur (${clientName}):`,
      `• Edad actual: ${input.currentAge} años → Retiro: ${input.retirementAge} años`,
      `• Estrategia: ${modeLabel}`,
      `• Modalidad fiscal: ${input.fiscalRegime.toUpperCase()}`,
      `• Capital proyectado aprox. (${result.returnLowPct}%–${result.returnHighPct}%): ${formatMXN(result.finalNominalLow)} – ${formatMXN(result.finalNominalHigh)}`,
      `• Equivaldría hoy a: ${formatMXN(result.finalRealLow)} – ${formatMXN(result.finalRealHigh)}`,
      `• Renta mensual estimada hoy: ${formatMXN(result.monthlyAnnuityTodayLow)} – ${formatMXN(result.monthlyAnnuityTodayHigh)}/mes`,
    ].join('\n');

    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }, [input, result, clientName]);

  const strategyModes: Array<{ id: PprStrategyMode; title: string; subtitle: string }> = [
    {
      id: 'aportando',
      title: 'Empezando a aportar',
      subtitle: 'Aportaciones constantes hasta el retiro',
    },
    {
      id: 'solo_capital',
      title: 'Sin seguir aportando',
      subtitle: 'Capital inicial creciendo solo',
    },
    {
      id: 'aportar_y_dejar_crecer',
      title: 'Aportar N años y dejar crecer',
      subtitle: 'Aportas un plazo y dejas madurar',
    },
  ];

  const quickAmounts = [2000, 3500, 5000, 10000];

  return (
    <div className="space-y-6">
      {/* Selector de modalidad de aportación (100% visible desde 320px sin recorte) */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3 no-print">
        {strategyModes.map((m) => {
          const active = input.strategyMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => update('strategyMode', m.id)}
              className={`min-w-0 text-center sm:text-left px-2 py-2.5 sm:p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#C9963B] text-white border-[#C9963B] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-[11px] sm:text-sm font-bold leading-tight">{m.title}</p>
              <p className={`hidden sm:block text-xs mt-0.5 ${active ? 'text-amber-50' : 'text-slate-500'}`}>
                {m.subtitle}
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
              <h3 className="text-base font-bold text-[#0B192C]">Plan Privado · PPR e Inversión</h3>
              <p className="text-xs text-slate-500">Simulación flexible con beneficios fiscales LISR</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-[#8F651D]">
              {result.horizonYears} años
            </span>
          </div>

          {/* Edades */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Edad actual</label>
              <NumericInput
                min={18}
                max={70}
                value={input.currentAge}
                onChange={(val) =>
                  setInput((p) => ({
                    ...p,
                    currentAge: val,
                    retirementAge: p.retirementAge <= val ? Math.min(80, val + 5) : p.retirementAge,
                  }))
                }
                ariaLabel="Edad actual"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#C9963B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Edad meta retiro</label>
              <NumericInput
                min={Math.min(75, input.currentAge + 1)}
                max={85}
                value={input.retirementAge}
                onChange={(val) => update('retirementAge', val)}
                ariaLabel="Edad meta de retiro"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#C9963B]"
              />
            </div>
          </div>

          {/* Capital inicial */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {input.strategyMode === 'solo_capital'
                ? 'Capital inicial a invertir (sin volver a aportar)'
                : 'Capital inicial opcional (hoy)'}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm text-slate-400">$</span>
              <NumericInput
                min={0}
                value={input.initialCapital}
                onChange={(val) => update('initialCapital', val)}
                ariaLabel="Capital inicial"
                className="w-full rounded-xl border border-slate-200 pl-7 pr-4 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#C9963B]"
              />
            </div>
            {input.strategyMode === 'solo_capital' && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[100000, 300000, 500000, 1000000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => update('initialCapital', amt)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                      input.initialCapital === amt
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {formatMXN(amt)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Aportación periódica si aplica */}
          {input.strategyMode !== 'solo_capital' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label className="font-semibold text-slate-600">
                    Aportación ({input.frequency})
                  </label>
                  <select
                    value={input.frequency}
                    onChange={(e) => update('frequency', e.target.value as PprFrequency)}
                    className="text-xs font-bold text-[#0B192C] bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="mensual">Mensual</option>
                    <option value="trimestral">Trimestral</option>
                    <option value="semestral">Semestral</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-sm text-slate-400">$</span>
                  <NumericInput
                    min={0}
                    value={input.periodicContribution}
                    onChange={(val) => update('periodicContribution', val)}
                    ariaLabel="Aportación periódica"
                    className="w-full rounded-xl border border-slate-200 pl-7 pr-4 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#C9963B]"
                  />
                </div>
                {input.frequency === 'mensual' && (
                  <>
                    <input
                      type="range"
                      min={1000}
                      max={25000}
                      step={500}
                      value={Math.min(25000, Math.max(1000, input.periodicContribution))}
                      onChange={(e) => update('periodicContribution', Number(e.target.value))}
                      className="w-full mt-2"
                      aria-label="Deslizador de aportación mensual"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {quickAmounts.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => update('periodicContribution', amt)}
                          className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                            input.periodicContribution === amt
                              ? 'bg-[#0B192C] text-white border-[#0B192C]'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {formatMXN(amt)}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {input.strategyMode === 'aportar_y_dejar_crecer' && (
                <div className="rounded-xl bg-amber-50/60 border border-amber-200/70 p-3.5">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-amber-950">¿Cuántos años vas a aportar?</span>
                    <span className="font-bold text-[#0B192C] tabular-nums">
                      {result.effectiveContributionYears} años (deja crecer{' '}
                      {result.horizonYears - result.effectiveContributionYears} años)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={Math.max(3, result.horizonYears - 1)}
                    step={1}
                    value={Math.min(input.contributionYears, Math.max(3, result.horizonYears - 1))}
                    onChange={(e) => update('contributionYears', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.growWithInflation}
                  onChange={(e) => update('growWithInflation', e.target.checked)}
                  className="accent-[#0B192C]"
                />
                Ajustar aportación cada año con inflación ({input.inflationRate}%)
              </label>
            </div>
          )}

          {/* Modalidad Fiscal */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Modalidad fiscal (LISR)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'art151', label: 'Art. 151', sub: 'Deducible' },
                  { id: 'art93', label: 'Art. 93', sub: 'Exento 60+' },
                  { id: 'art185', label: 'Art. 185', sub: 'Estímulo' },
                ] as Array<{ id: PprFiscalRegime; label: string; sub: string }>
              ).map((f) => {
                const active = input.fiscalRegime === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => update('fiscalRegime', f.id)}
                    className={`p-2.5 rounded-xl border text-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <p className="text-xs font-bold">{f.label}</p>
                    <p className={`text-[10px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                      {f.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Opciones avanzadas */}
          <div className="pt-2 border-t border-slate-100 no-print">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-[#0B192C] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Más opciones (rendimiento, tasa ISR, sexo)
              </span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAdvanced && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Rend. nominal anual (%)</label>
                  <NumericInput
                    allowDecimal
                    min={0}
                    max={25}
                    value={input.annualNominalReturn}
                    onChange={(val) => update('annualNominalReturn', val)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums focus:outline-none focus:border-[#C9963B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Inflación (%)</label>
                  <NumericInput
                    allowDecimal
                    min={0}
                    max={15}
                    value={input.inflationRate}
                    onChange={(val) => update('inflationRate', val)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums focus:outline-none focus:border-[#C9963B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Tasa ISR marginal (%)</label>
                  <select
                    value={input.marginalIsrRate}
                    onChange={(e) => update('marginalIsrRate', Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold bg-white"
                  >
                    {[16, 21.36, 23.52, 30, 32, 34, 35].map((r) => (
                      <option key={r} value={r}>
                        {r}%
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Ingreso anual bruto</label>
                  <NumericInput
                    min={0}
                    value={input.annualGrossIncome}
                    onChange={(val) => update('annualGrossIncome', val)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums focus:outline-none focus:border-[#C9963B]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero Card con Rango de Aproximación Realista */}
          <div className="bg-[#0B192C] text-white rounded-2xl p-5 sm:p-7 shadow-sm print-break-avoid">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-xs uppercase tracking-widest text-[#E5B869] font-semibold">
                Patrimonio estimado a los {input.retirementAge} años ({result.returnLowPct}% –{' '}
                {result.returnHighPct}% anual)
              </p>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/10 text-emerald-300 tabular-nums">
                Crece {result.growthMultipleLow.toFixed(1)}× – {result.growthMultipleHigh.toFixed(1)}×
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-300">Rango aproximado al retiro (valor futuro)</p>
                <p className="text-[clamp(1.45rem,5.2vw,2.25rem)] font-extrabold tracking-tight tabular-nums mt-1 leading-tight">
                  {formatMXN(result.finalNominalLow)}{' '}
                  <span className="text-[#E5B869] font-normal">–</span>{' '}
                  {formatMXN(result.finalNominalHigh)}
                </p>
                <p className="text-xs text-slate-300 mt-2 tabular-nums">
                  Equivaldría hoy a (poder de compra):{' '}
                  <strong className="text-[#E5B869]">
                    {formatMXN(result.finalRealLow)} – {formatMXN(result.finalRealHigh)}
                  </strong>
                </p>
              </div>

              {/* Barra visual: De tu bolsillo % vs Lo que crece tu dinero % */}
              <div className="rounded-xl bg-white/8 border border-white/10 p-3.5 space-y-2">
                <div className="flex justify-between text-[11px] font-semibold tabular-nums">
                  <span className="text-amber-300">
                    De tu bolsillo: {result.pocketSharePct.toFixed(0)}% ({formatMXN(result.totalContributedNominal)})
                  </span>
                  <span className="text-emerald-300">
                    Lo que crece tu dinero: {result.growthSharePct.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden flex">
                  <div
                    className="h-full bg-[#C9963B] transition-all duration-300"
                    style={{ width: `${result.pocketSharePct}%` }}
                  />
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${result.growthSharePct}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 tabular-nums">
                  Tus aportaciones equivaldrían hoy a {formatMXN(result.totalContributedTodayPesos)} en poder de compra actual.
                </p>
              </div>

              {/* Renta mensual ilustrativa + WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center pt-1">
                <div className="sm:col-span-7 rounded-xl bg-white/10 p-3.5">
                  <p className="text-[11px] text-slate-300">
                    Renta mensual estimada en retiro (pesos de hoy)
                  </p>
                  <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums mt-0.5">
                    {formatMXN(result.monthlyAnnuityTodayLow)} – {formatMXN(result.monthlyAnnuityTodayHigh)}
                    <span className="text-xs font-normal text-slate-300">/mes</span>
                  </p>
                </div>
                <div className="sm:col-span-5 no-print">
                  <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    Compartir por WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Camino A vs Camino B (cuando aporta N años y deja crecer) */}
          {input.strategyMode === 'aportar_y_dejar_crecer' &&
            result.effectiveContributionYears < result.horizonYears && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs print-break-avoid space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B192C]">
                  <GitBranch className="w-4 h-4 text-[#C9963B]" />
                  Camino A vs. Camino B · El poder de dejar tu dinero invertido
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3.5">
                    <p className="font-bold text-[#8F651D]">
                      Camino A · Aportar {result.effectiveContributionYears} años y dejar crecer ($0/mes)
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1 tabular-nums">
                      Al terminar de aportar ({input.currentAge + result.effectiveContributionYears} años):{' '}
                      <strong>
                        {formatMXN(result.atContribEndNominalLow)} – {formatMXN(result.atContribEndNominalHigh)}
                      </strong>
                    </p>
                    <p className="text-xs font-extrabold text-[#0B192C] mt-1 tabular-nums">
                      A los {input.retirementAge} años: {formatMXN(result.finalNominalLow)} –{' '}
                      {formatMXN(result.finalNominalHigh)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-teal-50/60 border border-teal-200/70 p-3.5">
                    <p className="font-bold text-[#0F766E]">
                      Camino B · Continuar aportando hasta los {input.retirementAge} años
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Si decides seguir aportando los {result.horizonYears - result.effectiveContributionYears}{' '}
                      años adicionales:
                    </p>
                    <p className="text-xs font-extrabold text-[#0F766E] mt-1 tabular-nums">
                      A los {input.retirementAge} años: {formatMXN(result.continueAllNominalLow)} –{' '}
                      {formatMXN(result.continueAllNominalHigh)}
                    </p>
                  </div>
                </div>
              </div>
            )}

          {/* Beneficio Fiscal + Costo de Esperar 1, 2, 3 y 5 años */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print-break-avoid">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F766E] mb-2">
                <Receipt className="w-4 h-4" />
                Beneficio Fiscal · {input.fiscalRegime.toUpperCase()}
              </div>
              <p className="text-xs font-semibold text-[#0B192C] mb-1.5">
                {result.fiscalHeadline}
              </p>
              {(input.fiscalRegime === 'art151' || input.fiscalRegime === 'art185') &&
              input.strategyMode !== 'solo_capital' ? (
                <div className="mt-2 p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                  <p className="text-[11px] text-teal-900">
                    Devolución estimada SAT (Año 1 · ISR {input.marginalIsrRate}%):
                  </p>
                  <p className="text-lg font-extrabold text-[#0F766E] tabular-nums">
                    {formatMXN(result.firstYearTaxReturn)}/año
                  </p>
                  <p className="text-[11px] text-teal-800/80 tabular-nums">
                    Ahorro fiscal acumulado: {formatMXN(result.totalTaxSavingsNominal)}
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                  {result.fiscalLegalNote}
                </p>
              )}
            </div>

            <div className="bg-amber-50/60 rounded-2xl border border-amber-200/80 p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#8F651D] mb-2">
                <Clock className="w-4 h-4" />
                Lo que cuesta esperar (en pesos de hoy)
              </div>
              {result.delayComparison.length > 0 ? (
                <div className="space-y-2 text-xs">
                  {result.delayComparison.map((row) => (
                    <div
                      key={row.delayYears}
                      className="flex items-center justify-between py-1 border-b border-amber-200/60 last:border-0 tabular-nums"
                    >
                      <span className="font-semibold text-amber-950">
                        Esperar {row.delayYears} {row.delayYears === 1 ? 'año' : 'años'}
                      </span>
                      <span className="font-bold text-[#B45309]">
                        -{formatMXN(row.lostRealTodayLow)} a -{formatMXN(row.lostRealTodayHigh)}
                      </span>
                    </div>
                  ))}
                  {result.costOfDelay5YearsExtraMonthly > 0 && (
                    <p className="text-[11px] text-amber-900 pt-1 tabular-nums">
                      Esperar 5 años exigiría aportar{' '}
                      <strong>+{formatMXN(result.costOfDelay5YearsExtraMonthly)}/mes</strong> extra
                      para la misma meta.
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-600">
                  Aumenta el horizonte de inversión para calcular el costo de esperar.
                </p>
              )}
            </div>
          </div>

          {/* Gráfica con Banda de Aproximación */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs print-break-avoid">
            <h4 className="text-sm font-bold text-[#0B192C] mb-1">
              Banda de crecimiento estimado ({result.returnLowPct}% – {result.returnHighPct}% anual)
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Zona sombreada de aproximación vs. dinero de tu bolsillo y poder adquisitivo hoy
            </p>
            <DualLineChart
              data={chartData}
              primaryLabel={`Escenario ${result.returnLowPct}% – ${result.returnHighPct}% (futuro)`}
              secondaryLabel="De tu bolsillo (aportado)"
              tertiaryLabel="Equivalente en pesos de hoy"
              primaryColor="#0B192C"
              secondaryColor="#C9963B"
              tertiaryColor="#0F766E"
            />
          </div>

          {/* Del supuesto a la realidad: Volatilidad histórica 10 años */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs no-print">
            <button
              type="button"
              onClick={() => setShowVolatility(!showVolatility)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                  <BarChart3 className="w-4 h-4 text-[#0F766E]" />
                  Del supuesto a la realidad · ¿Por qué mostramos un rango?
                </span>
                <p className="text-xs text-slate-500 mt-0.5">
                  Los mercados no crecen en línea recta: referencia histórica 2016–2025
                </p>
              </div>
              {showVolatility ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {showVolatility && (
              <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Un portafolio global diversificado en largo plazo combina años muy positivos con
                  años negativos (como 2018 o 2022). Por eso proyectamos un{' '}
                  <strong>margen de aproximación realista</strong> en lugar de prometer una cifra
                  exacta garantizada.
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-2">
                  {historicalReturns.map((item) => {
                    const isNeg = item.pct < 0;
                    const barHeight = Math.min(100, Math.max(18, Math.abs(item.pct) * 2.2));
                    return (
                      <div key={item.year} className="flex flex-col items-center">
                        <span
                          className={`text-[10px] font-bold tabular-nums mb-1 ${
                            isNeg ? 'text-rose-600' : 'text-emerald-700'
                          }`}
                        >
                          {item.pct > 0 ? '+' : ''}
                          {item.pct}%
                        </span>
                        <div className="w-full h-16 bg-slate-100 rounded-md flex items-end justify-center p-1">
                          <div
                            className={`w-full rounded-sm ${
                              isNeg ? 'bg-rose-500' : 'bg-[#0F766E]'
                            }`}
                            style={{ height: `${barHeight}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-500 mt-1 tabular-nums">
                          {item.year}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Tabla anual desplegable */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowTable(!showTable)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                <Table2 className="w-4 h-4 text-[#C9963B]" />
                Ver proyección año por año ({result.horizonYears} años)
              </span>
              {showTable ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showTable && (
              <div className="overflow-x-auto border-t border-slate-100 max-h-80">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 sticky top-0">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">Año / Edad</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Aportación anual</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Aportado acum.</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Saldo futuro</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Pesos de hoy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {result.yearlyRows.slice(1).map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50/70">
                        <td className="py-2 px-4 font-medium text-[#0B192C]">
                          Año {row.year} ({row.age} años)
                        </td>
                        <td className="py-2 px-4 text-right text-slate-600">
                          {row.annualContribution > 0 ? formatMXN(row.annualContribution) : '—'}
                        </td>
                        <td className="py-2 px-4 text-right text-slate-600">
                          {formatMXN(row.cumulativeContribution)}
                        </td>
                        <td className="py-2 px-4 text-right font-bold text-[#0B192C]">
                          {formatMXN(row.nominalBalance)}
                        </td>
                        <td className="py-2 px-4 text-right text-[#0F766E] font-semibold">
                          {formatMXN(row.realBalanceToday)}
                        </td>
                      </tr>
                    ))}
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
