import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Clock,
  Receipt,
  Table2,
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
        primary: r.nominalBalance,
        secondary: r.cumulativeContribution,
        tertiary: r.realBalanceToday,
      })),
    [result.yearlyRows]
  );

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
              <input
                type="number"
                min={18}
                max={64}
                value={input.currentAge}
                onChange={(e) => {
                  const val = Math.max(18, Math.min(64, Number(e.target.value) || 18));
                  setInput((p) => ({
                    ...p,
                    currentAge: val,
                    retirementAge: Math.max(val + 5, p.retirementAge),
                  }));
                }}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Edad meta retiro</label>
              <input
                type="number"
                min={input.currentAge + 3}
                max={75}
                value={input.retirementAge}
                onChange={(e) =>
                  update('retirementAge', Math.max(input.currentAge + 3, Math.min(75, Number(e.target.value) || 65)))
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums"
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
              <input
                type="number"
                min={0}
                step={25000}
                value={input.initialCapital}
                onChange={(e) => update('initialCapital', Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 pl-7 pr-4 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums"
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
                  <input
                    type="number"
                    min={500}
                    step={500}
                    value={input.periodicContribution}
                    onChange={(e) => update('periodicContribution', Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 pl-7 pr-4 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums"
                  />
                </div>
                {input.frequency === 'mensual' && (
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
                  <input
                    type="number"
                    step={0.5}
                    min={4}
                    max={14}
                    value={input.annualNominalReturn}
                    onChange={(e) => update('annualNominalReturn', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Inflación (%)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={1}
                    max={10}
                    value={input.inflationRate}
                    onChange={(e) => update('inflationRate', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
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
                  <input
                    type="number"
                    step={50000}
                    min={120000}
                    value={input.annualGrossIncome}
                    onChange={(e) => update('annualGrossIncome', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero Card */}
          <div className="bg-[#0B192C] text-white rounded-2xl p-5 sm:p-7 shadow-sm print-break-avoid">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <p className="text-xs uppercase tracking-widest text-[#E5B869] font-semibold">
                Tu patrimonio proyectado a los {input.retirementAge} años
              </p>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/10 text-emerald-300 tabular-nums">
                Crece {result.growthMultiple.toFixed(1)}× tu dinero
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
              <div>
                <p className="text-xs text-slate-300">Capital acumulado estimado (valor futuro)</p>
                <p className="text-[clamp(1.75rem,7.5vw,2.5rem)] font-extrabold tracking-tight tabular-nums mt-1 leading-none">
                  {formatMXN(result.finalNominalBalance)}
                </p>
                <p className="text-xs text-slate-300 mt-2 tabular-nums">
                  Poder adquisitivo en pesos de hoy:{' '}
                  <strong className="text-[#E5B869]">
                    {formatMXN(result.finalRealBalanceToday)}
                  </strong>
                </p>
              </div>

              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-[11px] text-slate-300">Renta mensual ilustrativa en retiro</p>
                <p className="text-2xl font-extrabold text-white tabular-nums mt-0.5">
                  {formatMXN(result.monthlyAnnuityTodayPesos)}
                  <span className="text-xs font-normal text-slate-300">/mes hoy</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
                  Equivalente futuro: {formatMXN(result.monthlyAnnuityNominal)}/mes
                </p>
              </div>
            </div>

            {/* Composición Aportado vs Rendimiento */}
            <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400">Total aportado por ti</span>
                <p className="text-base font-bold tabular-nums mt-0.5">
                  {formatMXN(result.totalContributedNominal)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Rendimientos compuestos generados</span>
                <p className="text-base font-bold text-emerald-400 tabular-nums mt-0.5">
                  +{formatMXN(result.totalInterestGenerated)}
                </p>
              </div>
            </div>
          </div>

          {/* Beneficio Fiscal + Costo de Posponer */}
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
                El costo de esperar 5 años
              </div>
              {result.costOfDelay5YearsLoss > 0 ? (
                <>
                  <p className="text-xs text-slate-600">
                    Si pospones iniciar este plan 5 años, dejarías de acumular:
                  </p>
                  <p className="text-2xl font-extrabold text-[#B45309] tabular-nums mt-1">
                    -{formatMXN(result.costOfDelay5YearsLoss)}
                  </p>
                  {result.costOfDelay5YearsExtraMonthly > 0 && (
                    <p className="text-[11px] text-amber-900 mt-1.5 tabular-nums">
                      O tendrías que aportar{' '}
                      <strong>+{formatMXN(result.costOfDelay5YearsExtraMonthly)}/mes</strong>{' '}
                      adicionales para alcanzar la misma meta.
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-600">
                  Aumenta el horizonte de inversión (+6 años) para calcular el costo de posponer.
                </p>
              )}
            </div>
          </div>

          {/* Gráfica */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs print-break-avoid">
            <h4 className="text-sm font-bold text-[#0B192C] mb-1">
              Crecimiento del capital en el tiempo
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Rendimiento nominal proyectado ({input.annualNominalReturn}%) vs. total aportado y poder adquisitivo hoy
            </p>
            <DualLineChart
              data={chartData}
              primaryLabel="Saldo proyectado (futuro)"
              secondaryLabel="Aportaciones acumuladas"
              tertiaryLabel="Equivalente en pesos de hoy"
              primaryColor="#0B192C"
              secondaryColor="#C9963B"
              tertiaryColor="#0F766E"
            />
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
