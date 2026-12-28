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
  Award,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import {
  PprFiscalRegime,
  PprFrequency,
  PprInput,
  PprStrategyMode,
  calculatePpr,
  formatMXN,
} from '../engine/pensionEngine';
import { PARAMS_2026 } from '../engine/mexicoParams';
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
  onReset?: () => void;
}

const OBJECTIVE_OPTIONS: Array<{
  id: PprFiscalRegime;
  title: string;
  sub: string;
  helper: string;
  defaultAge: number;
}> = [
  {
    id: 'art151',
    title: 'Deducir impuestos',
    sub: 'Art. 151 | Retiro 65',
    helper:
      'Ideal para pagar menos impuestos cada año mientras construyes tu retiro a los 65 años.',
    defaultAge: 65,
  },
  {
    id: 'art93',
    title: 'Retiro flexible',
    sub: 'Art. 93 | Libre desde los 60',
    helper:
      'Ideal si buscas libertad desde los 60 años (con 5 años de permanencia) y exención de ISR sin depender de deducciones hoy.',
    defaultAge: 60,
  },
  {
    id: 'art185',
    title: 'Deducción extra',
    sub: 'Art. 185 | Retiro 65',
    helper:
      'Ideal si ya topaste tu deducción de Art. 151 y quieres deducir hasta $152,000 adicionales al año.',
    defaultAge: 65,
  },
];

const HISTORICAL_RETURNS = [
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

export const PprCalculator: React.FC<PprCalculatorProps> = ({
  clientName,
  externalPreset,
  onReset,
}) => {
  const [input, setInput] = useState<PprInput>({
    clientName,
    gender: 'hombre',
    currentAge: 24,
    retirementAge: 65,
    strategyMode: 'aportando',
    initialCapital: 0,
    periodicContribution: 5000,
    frequency: 'mensual',
    contributionYears: 15,
    growWithInflation: true,
    annualNominalReturn: 11.0, // Rango por defecto: 10% – 12% anual
    inflationRate: 4.0,
    fiscalRegime: 'art151',
    annualGrossIncome: 600000,
    marginalIsrRate: 30,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showFeesDrawer, setShowFeesDrawer] = useState(false);
  const [showVolatility, setShowVolatility] = useState(false);
  const [showMethodology, setShowMethodology] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [horizonMode, setHorizonMode] = useState<'por_edad' | 'plazo_fijo'>('por_edad');
  const [customTargetAgeMode, setCustomTargetAgeMode] = useState(false);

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
      if (key === 'strategyMode') {
        if (value === 'solo_capital' && next.initialCapital === 0) {
          next.initialCapital = 300000;
        }
        if (value === 'aportar_y_dejar_crecer') {
          setHorizonMode('plazo_fijo');
        } else if (value === 'aportando') {
          setHorizonMode('por_edad');
        }
      }
      return next;
    });
  };

  const handleHorizonModeChange = (mode: 'por_edad' | 'plazo_fijo') => {
    setHorizonMode(mode);
    if (mode === 'plazo_fijo') {
      setInput((p) => ({
        ...p,
        strategyMode: 'aportar_y_dejar_crecer',
        contributionYears: Math.min(25, Math.max(10, p.contributionYears || 15)),
      }));
    } else {
      setInput((p) => ({
        ...p,
        strategyMode: p.strategyMode === 'solo_capital' ? 'solo_capital' : 'aportando',
      }));
    }
  };

  const handleObjectiveSelect = (regime: PprFiscalRegime) => {
    const opt = OBJECTIVE_OPTIONS.find((o) => o.id === regime);
    setCustomTargetAgeMode(false);
    setInput((prev) => ({
      ...prev,
      fiscalRegime: regime,
      retirementAge:
        opt && prev.currentAge < opt.defaultAge ? opt.defaultAge : prev.retirementAge,
    }));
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

  const hasBridgeTramo =
    input.strategyMode !== 'solo_capital' &&
    result.effectiveContributionYears > 0 &&
    result.contribEndAge < input.retirementAge;
  const bridgeYears = Math.max(0, input.retirementAge - result.contribEndAge);

  const activeObjective =
    OBJECTIVE_OPTIONS.find((o) => o.id === input.fiscalRegime) ?? OBJECTIVE_OPTIONS[0];

  const whatsappShareUrl = useMemo(() => {
    const modeLabel =
      input.strategyMode === 'solo_capital'
        ? `Solo capital inicial de ${formatMXN(input.initialCapital)} (sin volver a aportar hasta los ${input.retirementAge} años)`
        : hasBridgeTramo
        ? `${formatMXN(input.periodicContribution)} (${input.frequency}) durante ${result.effectiveContributionYears} años (hasta los ${result.contribEndAge}) y dejar el capital invertido hasta los ${input.retirementAge} años`
        : `${formatMXN(input.periodicContribution)} (${input.frequency}) hasta los ${input.retirementAge} años`;

    const msg = [
      `Hola Gerardo Reyes, acabo de realizar mi simulación de retiro en tu portal de Asesur y me gustaría revisarla contigo. Te comparto mis datos:`,
      ``,
      `*Mi perfil y objetivo*`,
      `• Edad actual: ${input.currentAge} años | Retiro deseado: ${input.retirementAge} años`,
      `• Objetivo fiscal: ${activeObjective.title} (${activeObjective.sub})`,
      ``,
      `*Mi estrategia*`,
      `• Plan: ${modeLabel}`,
      `• Aportación total estimada: ${formatMXN(result.totalContributedNominal)}`,
      ``,
      `*Resultados estimados (${result.returnLowPct}% – ${result.returnHighPct}% anual)*`,
      `• Capital proyectado al retiro: ${formatMXN(result.finalNominalLow)} – ${formatMXN(result.finalNominalHigh)}`,
      `• Poder adquisitivo hoy: ${formatMXN(result.finalRealLow)} – ${formatMXN(result.finalRealHigh)}`,
      `• Renta mensual estimada hoy: ${formatMXN(result.monthlyAnnuityTodayLow)} – ${formatMXN(result.monthlyAnnuityTodayHigh)}/mes`,
      ``,
      `¿Cuándo podríamos agendar una breve llamada para revisar cómo estructurarlo?`,
    ].join('\n');

    return `https://wa.me/529811328190?text=${encodeURIComponent(msg)}`;
  }, [input, result, hasBridgeTramo, activeObjective]);

  const strategyModes: Array<{ id: PprStrategyMode; title: string; subtitle: string }> = [
    {
      id: 'aportando',
      title: 'Empezando a aportar',
      subtitle: 'Plazo hasta 25 años + maduración',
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
      {/* Selector de modalidad de aportación (100% visible desde 320px) */}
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
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-[#0B192C]">Plan Privado · PPR e Inversión</h3>
            <p className="text-xs text-slate-500">Simulación flexible con bono y cargos reales</p>
          </div>

          {/* ¿Qué objetivo buscas con tu plan? (estilo tarjetas con explicación contextual) */}
          <div>
            <label className="block text-xs font-bold text-[#0B192C] mb-2">
              ¿Qué objetivo buscas con tu plan?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {OBJECTIVE_OPTIONS.map((obj) => {
                const active = input.fiscalRegime === obj.id;
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => handleObjectiveSelect(obj.id)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors flex flex-col justify-between ${
                      active
                        ? 'bg-[#0B192C] text-white border-[#0B192C] shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p className="text-[11px] sm:text-xs font-bold leading-snug">{obj.title}</p>
                    <p
                      className={`text-[10px] mt-1 leading-tight ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {obj.sub}
                    </p>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#0F766E] mt-2 leading-relaxed">{activeObjective.helper}</p>
          </div>

          {/* Edad actual */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Edad actual</label>
            <div className="relative">
              <NumericInput
                min={18}
                max={70}
                value={input.currentAge}
                onChange={(val) =>
                  setInput((p) => ({
                    ...p,
                    currentAge: val,
                    retirementAge: p.retirementAge <= val ? Math.min(80, val + 10) : p.retirementAge,
                  }))
                }
                ariaLabel="Edad actual"
                className="w-full rounded-xl border border-slate-200 px-3.5 pr-14 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">años</span>
            </div>
          </div>

          {/* ¿Hasta cuándo quieres simular? (Hasta mis 65 / Por edad vs Plazo fijo de aportación) */}
          {input.strategyMode !== 'solo_capital' ? (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-[#0B192C]">
                ¿Hasta cuándo quieres simular?
              </label>

              {/* Segmented Pill Toggle */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#DDF4F7] gap-1">
                <button
                  type="button"
                  onClick={() => handleHorizonModeChange('por_edad')}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    horizonMode === 'por_edad'
                      ? 'bg-white text-[#0B192C] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  {input.fiscalRegime === 'art93' ? 'Por edad' : 'Hasta mis 65 años'}
                </button>
                <button
                  type="button"
                  onClick={() => handleHorizonModeChange('plazo_fijo')}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    horizonMode === 'plazo_fijo'
                      ? 'bg-white text-[#0B192C] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  Plazo fijo de aportación
                </button>
              </div>

              <p className="text-[11px] text-slate-600 leading-snug">
                {input.fiscalRegime === 'art151' &&
                  'En PPR Art. 151 la edad legal de retiro exento de ISR es a los 65 años.'}
                {input.fiscalRegime === 'art93' &&
                  'En Art. 93 tu retiro queda exento de ISR al cumplir 60 años y 5 años de permanencia.'}
                {input.fiscalRegime === 'art185' &&
                  'En Art. 185 la edad de retiro programada de referencia es a los 65 años.'}
              </p>

              {/* Opciones de edad en Art. 93 cuando está en Por edad */}
              {horizonMode === 'por_edad' && input.fiscalRegime === 'art93' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    {[60, 65].map((ageOpt) => {
                      const selected = !customTargetAgeMode && input.retirementAge === ageOpt;
                      return (
                        <button
                          key={ageOpt}
                          type="button"
                          onClick={() => {
                            setCustomTargetAgeMode(false);
                            update('retirementAge', Math.max(input.currentAge + 5, ageOpt));
                          }}
                          className={`py-2 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0F766E] text-white border-[#0F766E]'
                              : 'bg-white text-[#0B192C] border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {ageOpt} años
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setCustomTargetAgeMode(true)}
                      className={`py-2 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                        customTargetAgeMode
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white text-[#0B192C] border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      Otra edad
                    </button>
                  </div>

                  {customTargetAgeMode && (
                    <div className="relative">
                      <NumericInput
                        min={Math.min(75, input.currentAge + 5)}
                        max={85}
                        value={input.retirementAge}
                        onChange={(val) => update('retirementAge', val)}
                        ariaLabel="Otra edad meta de retiro"
                        className="w-full rounded-xl border border-slate-200 px-3.5 pr-14 py-2 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
                      />
                      <span className="absolute right-3.5 top-2 text-xs text-slate-400">años</span>
                    </div>
                  )}
                </div>
              )}

              {/* Plazo fijo de aportación (10, 15, 20, 25 años + input libre) */}
              {horizonMode === 'plazo_fijo' && (
                <div className="space-y-2.5 pt-0.5">
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {[10, 15, 20, 25].map((yrs) => {
                      const selected = input.contributionYears === yrs;
                      return (
                        <button
                          key={yrs}
                          type="button"
                          onClick={() => update('contributionYears', yrs)}
                          className={`py-2 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0F766E] text-white border-[#0F766E]'
                              : 'bg-white text-[#0B192C] border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {yrs} años
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      O escribe cuántos años quieres aportar
                    </label>
                    <div className="relative">
                      <NumericInput
                        min={1}
                        max={Math.min(25, Math.max(1, result.horizonYears))}
                        value={input.contributionYears}
                        onChange={(val) => update('contributionYears', val)}
                        ariaLabel="Años de aportación"
                        className="w-full rounded-xl border border-slate-200 px-3.5 pr-14 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
                      />
                      <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">años</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5">
                      Tiempo que aportas (de 10 a 25 años) | Tu retiro exento en{' '}
                      {input.fiscalRegime === 'art93' ? 'Art. 93 es desde los 60' : 'Art. 151 es a los 65'}{' '}
                      años.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Edad meta retiro
              </label>
              <div className="relative">
                <NumericInput
                  min={Math.min(75, input.currentAge + 1)}
                  max={85}
                  value={input.retirementAge}
                  onChange={(val) => update('retirementAge', val)}
                  ariaLabel="Edad meta de retiro"
                  className="w-full rounded-xl border border-slate-200 px-3.5 pr-14 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">años</span>
              </div>
            </div>
          )}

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

          {/* Aportación periódica */}
          {input.strategyMode !== 'solo_capital' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label className="font-semibold text-slate-600">
                    Ahorro ({input.frequency})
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

              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.growWithInflation}
                    onChange={(e) => update('growWithInflation', e.target.checked)}
                    className="accent-[#0B192C]"
                  />
                  Ajustar ahorro cada año con inflación ({input.inflationRate}%)
                </label>

                {onReset && (
                  <button
                    type="button"
                    onClick={onReset}
                    title="Limpiar todos los campos"
                    aria-label="Limpiar todos los campos"
                    className="no-print p-1.5 rounded-lg text-slate-400 hover:text-[#0B192C] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Opciones avanzadas */}
          <div className="pt-2 border-t border-slate-100 no-print">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-[#0B192C] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Más opciones (rendimiento, inflación, tasa ISR)
              </span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAdvanced && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Rend. anual medio (%)</label>
                  <NumericInput
                    allowDecimal
                    min={2}
                    max={20}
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
          {/* Tarjeta Principal con Narrativa Completa (estilo claro, humano y transparente) */}
          <div className="bg-[#F0F9FA] border border-teal-200/80 text-[#0B192C] rounded-2xl p-5 sm:p-7 shadow-xs print-break-avoid space-y-5">
            {/* Bloque 1: Al terminar tus aportaciones (si termina antes de la edad de retiro) */}
            {hasBridgeTramo && (
              <div className="pb-5 border-b border-dashed border-teal-200">
                <p className="text-xs font-bold text-slate-600">
                  Al terminar tus aportaciones | a tus {result.contribEndAge} años (
                  {result.effectiveContributionYears} años ahorrando)
                </p>
                <p className="text-[clamp(1.1rem,4.4vw,1.95rem)] font-extrabold tracking-tight tabular-nums text-[#0B192C] mt-1 leading-tight whitespace-nowrap">
                  {formatMXN(result.atContribEndNominalLow)} –{' '}
                  {formatMXN(result.atContribEndNominalHigh)}
                </p>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed tabular-nums">
                  Equivaldría hoy a entre{' '}
                  <strong>{formatMXN(result.atContribEndRealLow)}</strong> y{' '}
                  <strong>{formatMXN(result.atContribEndRealHigh)}</strong> (ya con Bono y cargos
                  descontados).
                </p>
              </div>
            )}

            {/* Bloque 2: Tu retiro PPR a edad meta */}
            <div>
              <p className="text-xs font-bold text-[#0F766E]">
                Tu retiro PPR a tus {input.retirementAge} años
                {hasBridgeTramo
                  ? ' | dejando tu capital invertido'
                  : input.strategyMode === 'solo_capital'
                  ? ' | solo capital inicial invertido'
                  : ''}
              </p>
              <p className="text-[clamp(1.15rem,4.6vw,2.2rem)] font-extrabold tracking-tight tabular-nums text-[#0B192C] mt-1 leading-tight whitespace-nowrap">
                {formatMXN(result.finalNominalLow)} – {formatMXN(result.finalNominalHigh)}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {hasBridgeTramo
                  ? `Sin aportar más después de tus ${result.contribEndAge} años ($0/mes por ${bridgeYears} años) | `
                  : ''}
                Rendimiento histórico de referencia de {result.returnLowPct}% a{' '}
                {result.returnHighPct}% anual
              </p>
              <p className="text-xs sm:text-sm text-slate-700 mt-3 leading-relaxed tabular-nums">
                Por la inflación ({input.inflationRate}% anual), ese capital a tus{' '}
                <strong>{input.retirementAge} años</strong> equivaldría hoy a tener entre{' '}
                <strong>{formatMXN(result.finalRealLow)}</strong> y{' '}
                <strong>{formatMXN(result.finalRealHigh)}</strong> (tus aportaciones equivaldrían a{' '}
                <strong>{formatMXN(result.totalContributedTodayPesos)}</strong> de hoy).
              </p>

              {input.fiscalRegime === 'art93' && input.retirementAge === 60 && (
                <p className="text-xs text-[#0F766E] font-medium mt-2.5 leading-relaxed tabular-nums">
                  <strong>Y si a tus 60 decides dejarlo invertido 5 años más hasta tus 65 años:</strong>{' '}
                  {formatMXN(result.extra5YearsNominalLow)} –{' '}
                  {formatMXN(result.extra5YearsNominalHigh)} (equivale hoy a{' '}
                  {formatMXN(result.extra5YearsRealLow)} – {formatMXN(result.extra5YearsRealHigh)}).
                </p>
              )}
            </div>

            {/* Bloque 3: Total aportado + Barra De tu bolsillo vs Crecimiento + Punto de partida */}
            <div className="pt-4 border-t border-teal-200/70 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs sm:text-sm text-slate-600">
                  {input.strategyMode === 'solo_capital'
                    ? 'Capital inicial invertido (sin volver a aportar)'
                    : `Aportarías en total durante ${result.effectiveContributionYears} años (hasta tus ${result.contribEndAge} años)`}
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-[#0B192C] tabular-nums">
                  {formatMXN(result.totalContributedNominal)}
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden flex">
                <div
                  className="h-full bg-slate-500 transition-all duration-300"
                  style={{ width: `${result.pocketSharePct}%` }}
                />
                <div
                  className="h-full bg-[#0F766E] transition-all duration-300"
                  style={{ width: `${result.growthSharePct}%` }}
                />
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                  De tu bolsillo: <strong>{result.pocketSharePct.toFixed(0)}%</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" />
                  Lo que crece tu dinero: <strong>{result.growthSharePct.toFixed(0)}%</strong>
                </span>
              </div>

              <p className="text-xs text-slate-500">
                Este rango ya incluye tu bono estimado y tiene descontados los cargos del plan.
              </p>

              <p className="text-xs text-slate-600 leading-relaxed bg-white/70 rounded-xl p-3 border border-teal-100">
                <strong className="text-[#0B192C]">Este es solo tu punto de partida:</strong> el
                cálculo considera únicamente tu ahorro programado (y el ajuste por inflación, si lo
                activaste). No incluye aportaciones adicionales, aumentos voluntarios futuros ni la
                reinversión de tu posible saldo a favor del SAT — con una buena estrategia, este
                resultado puede crecer todavía más.
              </p>

              {/* Renta mensual + WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center pt-1">
                <div className="sm:col-span-7 rounded-xl bg-[#0B192C] text-white p-3.5">
                  <p className="text-[11px] text-slate-300">
                    Renta mensual estimada en retiro (pesos de hoy)
                  </p>
                  <p className="text-[clamp(0.95rem,3.6vw,1.1rem)] font-extrabold text-white tabular-nums mt-0.5 whitespace-nowrap">
                    {formatMXN(result.monthlyAnnuityTodayLow)} –{' '}
                    {formatMXN(result.monthlyAnnuityTodayHigh)}
                    <span className="text-xs font-normal text-[#E5B869]">/mes</span>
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
                    Revisar con Gerardo por WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* TU TRAMO DE LOS X A LOS Y AÑOS | CLÁUSULA 3.1 */}
          {hasBridgeTramo && (
            <div className="bg-white rounded-2xl border-2 border-[#0F766E]/25 p-5 sm:p-6 shadow-xs print-break-avoid space-y-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#0F766E] flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" />
                  TU TRAMO DE LOS {result.contribEndAge} A LOS {input.retirementAge} AÑOS | CLÁUSULA 3.1
                </p>
                <h4 className="text-sm sm:text-base font-bold text-[#0B192C] mt-1">
                  ¿Qué pasa cuando terminas tus {result.effectiveContributionYears} años de ahorro?
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Al concluir tu plazo comprometido a los <strong>{result.contribEndAge} años</strong>,
                  tu saldo pasa a ser disponible sin cargo trimestral de saldo inicial y puedes elegir
                  entre dos caminos durante los siguientes <strong>{bridgeYears} años</strong>:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-1.5">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    Camino A · $0/mes
                  </span>
                  <p className="font-bold text-[#0B192C]">
                    Dejar tu capital invertido sin aportar más
                  </p>
                  <p className="text-[clamp(0.85rem,3.2vw,0.95rem)] font-extrabold text-[#0B192C] tabular-nums pt-1 whitespace-nowrap">
                    {formatMXN(result.finalNominalLow)} – {formatMXN(result.finalNominalHigh)}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    Pesos de hoy: {formatMXN(result.finalRealLow)} – {formatMXN(result.finalRealHigh)}
                  </p>
                </div>

                <div className="rounded-xl bg-teal-50/70 border border-teal-200/80 p-4 space-y-1.5">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0F766E] text-white">
                    Camino B · Continuar aportando
                  </span>
                  <p className="font-bold text-[#0F766E]">
                    Seguir ahorrando en el mismo plan hasta los {input.retirementAge}
                  </p>
                  <p className="text-[clamp(0.85rem,3.2vw,0.95rem)] font-extrabold text-[#0F766E] tabular-nums pt-1 whitespace-nowrap">
                    {formatMXN(result.continueAllNominalLow)} –{' '}
                    {formatMXN(result.continueAllNominalHigh)}
                  </p>
                  <p className="text-[11px] text-teal-900/80 tabular-nums">
                    Pesos de hoy: {formatMXN(result.continueAllRealLow)} –{' '}
                    {formatMXN(result.continueAllRealHigh)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Beneficio Fiscal + Lo que ganas por empezar hoy y lo que cuesta esperar */}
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
                Lo que ganas por empezar hoy y lo que cuesta esperar
              </div>
              {result.delayComparison.length > 0 ? (
                <div className="space-y-2 text-xs">
                  <p className="text-[11px] text-amber-950/80 leading-snug">
                    Empezar hoy en lugar de esperar te protege de perder (en poder de compra de hoy):
                  </p>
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
                      Posponer 5 años exigiría aportar{' '}
                      <strong>+{formatMXN(result.costOfDelay5YearsExtraMonthly)}/mes</strong> extra
                      para alcanzar la misma meta.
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
              Tu ahorro a través del tiempo ({result.returnLowPct}% – {result.returnHighPct}% anual)
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Banda sombreada de aproximación vs. dinero de tu bolsillo y poder adquisitivo hoy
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

          {/* Acordeón 1: Tu bono de fidelidad y los cargos del plan */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowFeesDrawer(!showFeesDrawer)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                  <Award className="w-4 h-4 text-[#C9963B]" />
                  Tu bono de fidelidad y los cargos del plan
                </span>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {result.fees.bonusRatePct > 0
                    ? `Bono estimado del ${result.fees.bonusRatePct}% (${formatMXN(result.fees.initialBonusGrant)} Año 1) · `
                    : ''}
                  Rendimiento neto efectivo aprox. {result.fees.netEffectiveReturnLowPct}% –{' '}
                  {result.fees.netEffectiveReturnHighPct}%
                </p>
              </div>
              {showFeesDrawer ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {showFeesDrawer && (
              <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3">
                    <p className="text-[11px] text-emerald-900">Bono de fidelidad estimado</p>
                    <p className="text-base font-extrabold text-emerald-800 tabular-nums mt-0.5">
                      {result.fees.bonusRatePct > 0
                        ? `${formatMXN(result.fees.initialBonusGrant)} (${result.fees.bonusRatePct}%)`
                        : 'No aplica'}
                    </p>
                    <p className="text-[10px] text-emerald-700 mt-0.5 tabular-nums">
                      Valor capitalizado aprox.: {formatMXN(result.fees.bonusValueAtEnd)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                    <p className="text-[11px] text-slate-600">Impacto anual promedio en cargos</p>
                    <p className="text-base font-extrabold text-[#0B192C] tabular-nums mt-0.5">
                      ~{result.fees.effectiveAnnualFeeDragPct}% anual
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
                      Equiv. hoy: ~{formatMXN(result.fees.avgMonthlyFeeTodayPesos)}/mes prom.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                    <p className="text-[11px] text-slate-600">IVA sobre cargos del plan</p>
                    <p className="text-base font-extrabold text-[#0B192C] tabular-nums mt-0.5">
                      {input.fiscalRegime === 'art151' ? '16% (Fideicomiso)' : '0% (Seguro)'}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      El fondo del bono siempre es exento de IVA
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 divide-y divide-slate-100 tabular-nums">
                  <div className="flex justify-between py-2 px-3">
                    <span className="text-slate-600">1. Cargo de gestión (0.10% mensual sobre fondo)</span>
                    <span className="font-semibold text-[#0B192C]">
                      {formatMXN(result.fees.totalManagementFees)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 px-3">
                    <span className="text-slate-600">
                      2. Cargo administrativo saldo inicial (0.90% trimestral en plazo)
                    </span>
                    <span className="font-semibold text-[#0B192C]">
                      {formatMXN(result.fees.totalQuarterlyAdminFees)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 px-3">
                    <span className="text-slate-600">
                      3. Cargo fijo de póliza (15 UDIS/mes desde mes 19, UDI ${PARAMS_2026.udi2026})
                    </span>
                    <span className="font-semibold text-[#0B192C]">
                      {formatMXN(result.fees.totalUdiFixedFees)}
                    </span>
                  </div>
                  {result.fees.lifeInsuranceFee > 0 && (
                    <div className="flex justify-between py-2 px-3">
                      <span className="text-slate-600">4. Prima única de seguro de vida (mes 1)</span>
                      <span className="font-semibold text-[#0B192C]">
                        {formatMXN(result.fees.lifeInsuranceFee)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 px-3">
                    <span className="text-slate-600">
                      5. IVA acumulado sobre cargos ({input.fiscalRegime === 'art151' ? '16%' : '0%'})
                    </span>
                    <span className="font-semibold text-[#0B192C]">
                      {formatMXN(result.fees.totalIvaOnFees)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2.5 px-3 bg-slate-50 font-bold text-[#0B192C]">
                    <span>Costo neto estimado después de restar tu Bono de Fidelidad</span>
                    <span className={result.fees.netCostAfterBonus <= 0 ? 'text-emerald-700' : ''}>
                      {result.fees.netCostAfterBonus <= 0
                        ? `Bono supera cargos (+${formatMXN(Math.abs(result.fees.netCostAfterBonus))})`
                        : formatMXN(result.fees.netCostAfterBonus)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Acordeón 2: Del supuesto a la realidad (Volatilidad histórica) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs no-print">
            <button
              type="button"
              onClick={() => setShowVolatility(!showVolatility)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                  <BarChart3 className="w-4 h-4 text-[#0F766E]" />
                  Del supuesto a la realidad · Volatilidad histórica (2016–2025)
                </span>
                <p className="text-xs text-slate-500 mt-0.5">
                  Por qué mostramos un rango de aproximación y no una cifra garantizada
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
                  <strong>margen de aproximación realista</strong> en lugar de prometer un rendimiento
                  fijo lineal.
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-2">
                  {HISTORICAL_RETURNS.map((item) => {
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

          {/* Acordeón 3: ¿Cómo calculamos tu simulación? */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs no-print">
            <button
              type="button"
              onClick={() => setShowMethodology(!showMethodology)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                  <HelpCircle className="w-4 h-4 text-[#0B192C]" />
                  ¿Cómo calculamos tu simulación?
                </span>
                <p className="text-xs text-slate-500 mt-0.5">
                  Metodología transparente, supuestos de inflación, bono, cargos e impuestos
                </p>
              </div>
              {showMethodology ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {showMethodology && (
              <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3 text-xs text-slate-600 leading-relaxed">
                <p>
                  <strong className="text-[#0B192C]">1. Rango de rendimiento ({result.returnLowPct}% – {result.returnHighPct}%):</strong>{' '}
                  En lugar de prometer una cifra única, simulamos tu flujo mes a mes bajo dos tasas
                  anuales efectivas de referencia ({result.returnLowPct}% conservador y{' '}
                  {result.returnHighPct}% crecimiento) con capitalización mensual compuesta.
                </p>
                <p>
                  <strong className="text-[#0B192C]">2. Bono de fidelidad y cargos descontados:</strong>{' '}
                  Las cifras que ves ya descuentan mes a mes el cargo de gestión (0.10%/mes), el
                  cargo administrativo de saldo inicial (0.90% trimestral durante el plazo
                  comprometido), el cargo fijo de 15 UDIS/mes desde el mes 19 (creciendo con
                  inflación), la prima única inicial de $500 y el IVA aplicable (16% en Art. 151;
                  0% en Art. 93 y Art. 185), e integran el Bono de Fidelidad correspondiente al
                  plazo y monto elegido.
                </p>
                <p>
                  <strong className="text-[#0B192C]">3. Poder de compra hoy (inflación {input.inflationRate}%):</strong>{' '}
                  Para que puedas evaluar cuánto compraría realmente ese dinero, deflactamos tanto el
                  capital final como cada una de tus aportaciones futuras a pesos de hoy.
                </p>
                <p>
                  <strong className="text-[#0B192C]">4. Tramo posterior a tus aportaciones (Cláusula 3.1):</strong>{' '}
                  Cuando tu plazo de aportación termina antes de tu edad de retiro (por ejemplo,
                  aportando 25 años de los 24 a los 49), proyectamos automáticamente tu capital
                  invertido con $0/mes hasta la edad meta y te mostramos cuánto adicional generarías
                  si decides continuar aportando.
                </p>
                <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  * Simulación estrictamente ilustrativa elaborada por Asesur. Los rendimientos
                  pasados no garantizan rendimientos futuros y las condiciones finales dependen del
                  contrato emitido por la institución aseguradora o operadora seleccionada.
                </p>
              </div>
            )}
          </div>

          {/* Acordeón 4: Tabla anual desplegable */}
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
              <div className="border-t border-slate-100 max-h-96 overflow-y-auto">
                {/* Vista móvil: tarjetas limpias por año (cero scroll horizontal ni recortes) */}
                <div className="sm:hidden divide-y divide-slate-100 tabular-nums">
                  {result.yearlyRows.slice(1).map((row) => (
                    <div key={row.year} className="px-4 py-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0B192C]">
                          Año {row.year} · {row.age} años
                        </span>
                        <span className="text-xs font-extrabold text-[#0B192C] whitespace-nowrap">
                          {formatMXN(row.nominalBalanceLow)} – {formatMXN(row.nominalBalanceHigh)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span>
                          Aportación:{' '}
                          <strong className="text-slate-700">
                            {row.annualContribution > 0 ? formatMXN(row.annualContribution) : '$0'}
                          </strong>
                        </span>
                        <span>
                          Acum: <strong className="text-slate-700">{formatMXN(row.cumulativeContribution)}</strong>
                        </span>
                        <span className="text-[#0F766E] font-semibold">
                          Hoy: {formatMXN(row.realBalanceToday)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Vista tablet / escritorio: tabla completa de 5 columnas */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 sticky top-0">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Año / Edad</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Aportación anual</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Aportado acum.</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Rango futuro</th>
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
                            {row.annualContribution > 0 ? formatMXN(row.annualContribution) : '$0'}
                          </td>
                          <td className="py-2 px-4 text-right text-slate-600">
                            {formatMXN(row.cumulativeContribution)}
                          </td>
                          <td className="py-2 px-4 text-right font-bold text-[#0B192C] whitespace-nowrap">
                            {formatMXN(row.nominalBalanceLow)} – {formatMXN(row.nominalBalanceHigh)}
                          </td>
                          <td className="py-2 px-4 text-right text-[#0F766E] font-semibold">
                            {formatMXN(row.realBalanceToday)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
