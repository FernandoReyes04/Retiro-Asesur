import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Target,
  RotateCcw,
} from 'lucide-react';
import { AFORE_LIST } from '../engine/mexicoParams';
import {
  Ley97ContribMode,
  Ley97Input,
  calculateLey97,
  formatMXN,
} from '../engine/pensionEngine';
import { DualLineChart } from './SvgCharts';
import { NumericInput } from './NumericInput';

interface Ley97CalculatorProps {
  clientName: string;
  onTransferToPpr: (suggestedMonthly: number, currentAge: number, retirementAge: number) => void;
  onReset?: () => void;
}

export const Ley97Calculator: React.FC<Ley97CalculatorProps> = ({
  clientName,
  onTransferToPpr,
  onReset,
}) => {
  const [input, setInput] = useState<Ley97Input>({
    clientName,
    gender: 'mujer',
    currentAge: 32,
    retirementAge: 65,
    lifeExpectancyAge: 90,
    currentWeeks: 320,
    monthlySalaryGross: 44000,
    currentAforeBalance: 250000,
    aforeId: 'sura',
    contribMode: 'cotizando',
    densityPct: 80,
    voluntaryMonthlyAfore: 0,
    inflationRate: 4.0,
    realReturnRate: 4.9,
    salaryGrowthReal: 0,
    desiredMonthlyIncomeToday: 44000,
    retirementRealReturn: 2.0,
    pprNominalReturn: 9.0,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);

  const result = useMemo(
    () => calculateLey97({ ...input, clientName }),
    [input, clientName]
  );

  const update = <K extends keyof Ley97Input>(key: K, value: Ley97Input[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const handleAforeChange = (aforeId: string) => {
    const found = AFORE_LIST.find((a) => a.id === aforeId);
    setInput((prev) => ({
      ...prev,
      aforeId,
      realReturnRate: found ? found.suggestedRealReturn : prev.realReturnRate,
    }));
  };

  const chartData = useMemo(
    () =>
      result.yearlySeries.map((pt) => ({
        xLabel: `${pt.age} años`,
        primary: pt.balanceToday,
        secondary: pt.noContribBalanceToday,
        tertiary: pt.contributionsCumulativeToday,
      })),
    [result.yearlySeries]
  );

  const modeOptions: Array<{ id: Ley97ContribMode; title: string; subtitle: string }> = [
    {
      id: 'cotizando',
      title: 'Cotizando en IMSS / AFORE',
      subtitle: 'Con aportaciones patronales (Reforma 2020)',
    },
    {
      id: 'sin_aportar',
      title: 'Sin seguir aportando',
      subtitle: 'Solo crece el saldo actual de tu AFORE',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Selector de modo */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 no-print">
        {modeOptions.map((opt) => {
          const active = input.contribMode === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => update('contribMode', opt.id)}
              className={`text-left px-3.5 py-2.5 sm:p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs sm:text-sm font-bold">{opt.title}</p>
              <p className={`hidden sm:block text-xs mt-0.5 ${active ? 'text-teal-100' : 'text-slate-500'}`}>
                {opt.subtitle}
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
              <h3 className="text-base font-bold text-[#0B192C]">Perfil Ley 97 · AFORE</h3>
              <p className="text-xs text-slate-500">Datos de estado de cuenta AFORE y semanas</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800">
              CONSAR 2026
            </span>
          </div>

          {/* AFORE Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              AFORE administradora actual
            </label>
            <select
              value={input.aforeId}
              onChange={(e) => handleAforeChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0B192C] bg-white focus:outline-none focus:border-[#0F766E]"
            >
              {AFORE_LIST.map((af) => (
                <option key={af.id} value={af.id}>
                  {af.name} — Com. {af.commission.toFixed(2)}% · Rend. real {af.suggestedRealReturn}%
                </option>
              ))}
            </select>
          </div>

          {/* Edades + Sexo */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Edad hoy</label>
              <NumericInput
                min={18}
                max={64}
                value={input.currentAge}
                onChange={(val) => update('currentAge', val)}
                ariaLabel="Edad actual"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Retiro</label>
              <NumericInput
                min={60}
                max={75}
                value={input.retirementAge}
                onChange={(val) => update('retirementAge', val)}
                ariaLabel="Edad de retiro"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Sexo</label>
              <select
                value={input.gender}
                onChange={(e) => update('gender', e.target.value as 'hombre' | 'mujer')}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm font-semibold text-[#0B192C] bg-white"
              >
                <option value="mujer">Mujer</option>
                <option value="hombre">Hombre</option>
              </select>
            </div>
          </div>

          {/* Saldo AFORE actual y Semanas */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Saldo AFORE actual
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-sm text-slate-400">$</span>
                <NumericInput
                  min={0}
                  value={input.currentAforeBalance}
                  onChange={(val) => update('currentAforeBalance', val)}
                  ariaLabel="Saldo AFORE actual"
                  className="w-full rounded-xl border border-slate-200 pl-7 pr-3 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Semanas cotizadas
              </label>
              <NumericInput
                min={0}
                max={2500}
                value={input.currentWeeks}
                onChange={(val) => update('currentWeeks', val)}
                ariaLabel="Semanas cotizadas"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          {/* Salario mensual y Meta deseada */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Salario mensual IMSS
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-sm text-slate-400">$</span>
                <NumericInput
                  min={0}
                  value={input.monthlySalaryGross}
                  onChange={(val) => update('monthlySalaryGross', val)}
                  ariaLabel="Salario mensual IMSS"
                  className="w-full rounded-xl border border-slate-200 pl-7 pr-3 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F766E] mb-1.5">
                Ingreso deseado (pesos hoy)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-sm text-teal-600">$</span>
                <NumericInput
                  min={0}
                  value={input.desiredMonthlyIncomeToday}
                  onChange={(val) => update('desiredMonthlyIncomeToday', val)}
                  ariaLabel="Ingreso mensual deseado"
                  className="w-full rounded-xl border border-teal-200 bg-teal-50/40 pl-7 pr-3 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>
          </div>

          {/* Densidad si cotiza */}
          {input.contribMode === 'cotizando' && (
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label className="font-semibold text-slate-600">Densidad de cotización futura</label>
                <span className="font-bold text-[#0B192C] tabular-nums">{input.densityPct}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={input.densityPct}
                onChange={(e) => update('densityPct', Number(e.target.value))}
                className="w-full"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                % del tiempo futuro que el cliente seguirá cotizando formalmente al IMSS.
              </p>
            </div>
          )}

          {/* Avanzado + ícono discreto de limpieza */}
          <div className="pt-2 border-t border-slate-100 no-print">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex-1 flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-[#0B192C] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Rendimientos, inflación y ahorro voluntario
                </span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  title="Limpiar todos los campos"
                  aria-label="Limpiar todos los campos"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B192C] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {showAdvanced && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Rend. real AFORE (%)</label>
                  <NumericInput
                    allowDecimal
                    min={0}
                    max={15}
                    value={input.realReturnRate}
                    onChange={(val) => update('realReturnRate', val)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Inflación anual (%)</label>
                  <NumericInput
                    allowDecimal
                    min={0}
                    max={15}
                    value={input.inflationRate}
                    onChange={(val) => update('inflationRate', val)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Ahorro voluntario/mes</label>
                  <NumericInput
                    min={0}
                    value={input.voluntaryMonthlyAfore}
                    onChange={(val) => update('voluntaryMonthlyAfore', val)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Cubrir retiro hasta</label>
                  <select
                    value={input.lifeExpectancyAge}
                    onChange={(e) => update('lifeExpectancyAge', Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold bg-white"
                  >
                    <option value={85}>85 años</option>
                    <option value={90}>90 años</option>
                    <option value={95}>95 años</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Results & Gap Diagnosis */}
        <div className="lg:col-span-7 space-y-5">
          {/* Status Semanas */}
          <div
            className={`rounded-2xl p-4 border flex items-start gap-3 ${
              result.meetsWeeksRequirement
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-amber-50/80 border-amber-200 text-amber-950'
            }`}
          >
            {result.meetsWeeksRequirement ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="text-xs leading-relaxed">
              {result.meetsWeeksRequirement ? (
                <span>
                  <strong>Derecho a pensión cumplido:</strong> Proyecta{' '}
                  <strong>{result.projectedWeeks} semanas</strong> al año {result.retirementYear}{' '}
                  (mínimo requerido: {result.minWeeksRequired}).
                  {result.appliesFondoBienestar && (
                    <> Incluye complemento del <strong>Fondo de Pensiones para el Bienestar</strong>.</>
                  )}
                </span>
              ) : (
                <span>
                  <strong>Negativa de pensión proyectada:</strong> Alcanzaría{' '}
                  <strong>{result.projectedWeeks} semanas</strong> de las{' '}
                  <strong>{result.minWeeksRequired}</strong> requeridas. El IMSS/AFORE entregaría el
                  100% del saldo acumulado en una sola exhibición para administrarlo por su cuenta.
                </span>
              )}
            </div>
          </div>

          {/* Métricas AFORE (cada rango siempre en 1 sola línea limpia) */}
          <div className="space-y-3 print-break-avoid">
            <div className="bg-[#0B192C] text-white rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-slate-300">
                  Pensión mensual aprox. (pesos de hoy)
                </p>
                <p className="text-[clamp(1.15rem,5vw,1.75rem)] font-extrabold text-white tabular-nums mt-1 whitespace-nowrap">
                  {formatMXN(result.estimatedMonthlyPensionTodayLow)} –{' '}
                  {formatMXN(result.estimatedMonthlyPensionTodayHigh)}
                  <span className="text-xs sm:text-sm font-normal text-[#E5B869]">/mes</span>
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
                  Estimado medio: <strong className="text-[#E5B869]">{formatMXN(result.estimatedMonthlyPensionToday)}/mes</strong>
                </p>
              </div>
              <div className="sm:text-right rounded-xl bg-white/10 px-4 py-2.5 shrink-0 flex sm:block items-center justify-between">
                <p className="text-[11px] text-slate-300">Tasa de reemplazo</p>
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-300 tabular-nums">
                  {result.replacementRatePct.toFixed(1)}%
                </p>
                <p className="hidden sm:block text-[10px] text-slate-400">{result.aforeName}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-slate-500">
                  Saldo AFORE aprox. al retiro ({result.realReturnLowPct}%–{result.realReturnHighPct}% real)
                </p>
                <p className="text-[clamp(1.1rem,4.6vw,1.6rem)] font-extrabold text-[#0B192C] tabular-nums mt-1 whitespace-nowrap">
                  {formatMXN(result.aforeBalanceTodayLow)} – {formatMXN(result.aforeBalanceTodayHigh)}
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <p className="text-[10px] sm:text-[11px] text-slate-400">Valor futuro estimado</p>
                <p className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums whitespace-nowrap">
                  {formatMXN(result.aforeBalanceFutureLow)} – {formatMXN(result.aforeBalanceFutureHigh)}
                </p>
              </div>
            </div>
          </div>

          {/* Diagnóstico de Brecha (Estilo PensiónExpert) */}
          <div className="bg-white rounded-2xl border-2 border-[#0B192C]/15 p-6 shadow-xs print-break-avoid">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#C9963B]/15 text-[#8F651D] inline-flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-[#0B192C]">
                    Diagnóstico de Brecha de Retiro (en pesos de hoy)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Comparativa entre el ingreso que deseas y lo que cubriría tu AFORE
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-[#0B192C] tabular-nums">
                Cobertura {result.coveragePct.toFixed(1)}%
              </span>
            </div>

            {/* Visual Coverage Bar */}
            <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden flex mb-4">
              <div
                className="h-full bg-[#0F766E] transition-all duration-300"
                style={{ width: `${Math.min(100, result.coveragePct)}%` }}
              />
              {result.monthlyGapToday > 0 && (
                <div
                  className="h-full bg-[#C9963B] transition-all duration-300"
                  style={{ width: `${Math.max(0, 100 - result.coveragePct)}%` }}
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-[11px] text-slate-500">Ingreso mensual deseado</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums">
                  {formatMXN(input.desiredMonthlyIncomeToday)}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3.5">
                <p className="text-[11px] font-semibold text-amber-900">Brecha mensual a cubrir</p>
                <p className="text-lg font-extrabold text-[#B45309] tabular-nums">
                  {formatMXN(result.monthlyGapToday)}/mes
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-[11px] text-slate-500">Capital necesario (hoy)</p>
                <p className="text-lg font-bold text-[#0B192C] tabular-nums">
                  {formatMXN(result.capitalNeededToday)}
                </p>
                <p className="text-[10px] text-slate-400 tabular-nums">
                  Futuro: {formatMXN(result.capitalNeededFuture)}
                </p>
              </div>
            </div>

            {result.monthlyGapToday > 0 ? (
              <div className="rounded-xl bg-[#0B192C] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-300">
                    Ahorro mensual sugerido en PPR para cerrar el 100% de la brecha:
                  </p>
                  <p className="text-2xl font-extrabold text-[#E5B869] tabular-nums mt-0.5">
                    {formatMXN(result.suggestedPprMonthlyToday)}/mes{' '}
                    <span className="text-xs font-normal text-slate-300">
                      ({formatMXN(result.suggestedPprAnnualToday)}/año · rend. {input.pprNominalReturn}% nom.)
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onTransferToPpr(
                      Math.max(1000, Math.round(result.suggestedPprMonthlyToday / 100) * 100),
                      input.currentAge,
                      input.retirementAge
                    )
                  }
                  className="no-print shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9963B] hover:bg-[#b5842e] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Diseñar PPR
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 font-medium">
                Tu pensión AFORE proyectada cubre el 100% de tu ingreso mensual deseado. Un PPR
                adicional puede potenciar tu patrimonio y aprovechar deducciones fiscales Art. 151.
              </div>
            )}
          </div>

          {/* Gráfica Evolución AFORE */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs print-break-avoid">
            <h4 className="text-sm font-bold text-[#0B192C] mb-1">
              Evolución del saldo AFORE (en pesos de hoy)
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Comparativa: escenario actual vs. dejar de aportar hoy (solo rendimiento compuesto)
            </p>
            <DualLineChart
              data={chartData}
              primaryLabel={
                input.contribMode === 'cotizando'
                  ? 'Saldo AFORE cotizando'
                  : 'Saldo AFORE sin seguir aportando'
              }
              secondaryLabel="Sin seguir aportando (solo saldo hoy)"
              tertiaryLabel="Aportaciones acumuladas"
              primaryColor="#0F766E"
              secondaryColor="#C9963B"
              tertiaryColor="#94A3B8"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
