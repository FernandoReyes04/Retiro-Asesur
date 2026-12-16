import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  Ley73Input,
  Ley73Mode,
  calculateLey73,
  formatMXN,
  formatMXNExact,
} from '../engine/pensionEngine';
import { PARAMS_2026 } from '../engine/mexicoParams';
import { DualLineChart } from './SvgCharts';

interface Ley73CalculatorProps {
  clientName: string;
}

export const Ley73Calculator: React.FC<Ley73CalculatorProps> = ({ clientName }) => {
  const [input, setInput] = useState<Ley73Input>({
    clientName,
    currentAge: 55,
    retirementAge: 60,
    currentWeeks: 1250,
    avgSalaryDaily250: 850,
    hasSpouse: true,
    childrenCount: 0,
    parentsCount: 0,
    inflationRate: 4.0,
    smGrowthRate: 7.5,
    mode: 'modalidad_40',
    futureSalaryDaily: 950,
    m40Months: 48,
    m40UmaLevel: 25,
    m40IsRetroactive: false,
    m40AlreadyEnrolled: false,
    yearsSinceLastBaja: 0,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showNetIsr, setShowNetIsr] = useState(false);

  const result = useMemo(
    () => calculateLey73({ ...input, clientName }),
    [input, clientName]
  );

  const update = <K extends keyof Ley73Input>(key: K, value: Ley73Input[K]) => {
    setInput((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'currentAge' && typeof value === 'number' && next.retirementAge < Math.max(60, value)) {
        next.retirementAge = Math.max(60, value);
      }
      return next;
    });
  };

  const chartData = useMemo(
    () =>
      result.cumulativeProjection.map((row) => ({
        xLabel: `${row.age} años`,
        primary: row.strategyCumulativeNet,
        secondary: row.baseCumulative,
      })),
    [result.cumulativeProjection]
  );

  const modeTabs: Array<{ id: Ley73Mode; title: string; subtitle: string }> = [
    {
      id: 'sin_aportar',
      title: 'Sin seguir aportando',
      subtitle: 'Solo semanas y salario actuales',
    },
    {
      id: 'continuar',
      title: 'Siguiendo cotizando',
      subtitle: 'Con patrón o Modalidad 10',
    },
    {
      id: 'modalidad_40',
      title: 'Estrategia Modalidad 40',
      subtitle: 'Potenciar salario y semanas',
    },
  ];

  const activeStrat = result.strategy;
  const displayStratMonthly = showNetIsr ? activeStrat.finalNetMonthly : activeStrat.finalGrossMonthly;
  const displayBaseMonthly = showNetIsr
    ? result.baseNoContribute.finalNetMonthly
    : result.baseNoContribute.finalGrossMonthly;

  return (
    <div className="space-y-6">
      {/* Selector de Estrategia Ley 73 (100% visible desde 320px sin recorte) */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3 no-print">
        {modeTabs.map((tab) => {
          const active = input.mode === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => update('mode', tab.id)}
              className={`min-w-0 text-center sm:text-left px-2 py-2.5 sm:p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B192C] text-white border-[#0B192C] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-[11px] sm:text-sm font-bold leading-tight">{tab.title}</p>
              <p className={`hidden sm:block text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {tab.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0B192C]">Datos del asegurado · Ley 73</h3>
              <p className="text-xs text-slate-500">Constancia de Semanas Cotizadas IMSS</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              Art. 167 LSS
            </span>
          </div>

          {/* Edades */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Edad actual
              </label>
              <input
                type="number"
                min={40}
                max={75}
                value={input.currentAge}
                onChange={(e) => update('currentAge', Math.max(40, Math.min(75, Number(e.target.value) || 40)))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0B192C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Edad de retiro ({Math.round(activeStrat.ageFactor * 100)}%)
              </label>
              <select
                value={input.retirementAge}
                onChange={(e) => update('retirementAge', Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-[#0B192C] bg-white focus:outline-none focus:border-[#0B192C]"
              >
                {[60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70]
                  .filter((age) => age >= input.currentAge)
                  .map((age) => (
                    <option key={age} value={age}>
                      {age} años ({age >= 65 ? '100%' : `${75 + (age - 60) * 5}%`})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Semanas cotizadas */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label className="font-semibold text-slate-600">Semanas cotizadas actuales</label>
              <span className="font-bold text-[#0B192C] tabular-nums">{input.currentWeeks} sem.</span>
            </div>
            <input
              type="range"
              min={250}
              max={2400}
              step={10}
              value={input.currentWeeks}
              onChange={(e) => update('currentWeeks', Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>Mín. legal: 500</span>
              <span>{(input.currentWeeks / 52).toFixed(1)} años cotizados</span>
            </div>
          </div>

          {/* Salario promedio diario */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label className="font-semibold text-slate-600">
                Salario diario promedio (últimas 250 sem.)
              </label>
              <span className="text-slate-400 tabular-nums">
                {formatMXN(input.avgSalaryDaily250 * 30.4)}/mes
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm font-semibold text-slate-400">$</span>
              <input
                type="number"
                min={200}
                max={3500}
                step={25}
                value={input.avgSalaryDaily250}
                onChange={(e) => update('avgSalaryDaily250', Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 pl-7 pr-16 py-2.5 text-sm font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0B192C]"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">/día</span>
            </div>
          </div>

          {/* Controles condicionales por modo */}
          {input.mode === 'continuar' && (
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
              <p className="text-xs font-bold text-[#0B192C]">Cotización futura (Patrón o Mod. 10)</p>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Salario diario proyectado hasta los {input.retirementAge} años
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-sm text-slate-400">$</span>
                  <input
                    type="number"
                    min={250}
                    max={3000}
                    step={25}
                    value={input.futureSalaryDaily}
                    onChange={(e) => update('futureSalaryDaily', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 bg-white pl-7 pr-14 py-2 text-sm font-bold text-[#0B192C] tabular-nums"
                  />
                  <span className="absolute right-3 top-2 text-xs text-slate-400">/día</span>
                </div>
              </div>
            </div>
          )}

          {input.mode === 'modalidad_40' && (
            <div className="rounded-xl bg-amber-50/50 border border-amber-200/70 p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#0B192C] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C9963B]" />
                  Configuración Modalidad 40
                </p>
                <span className="text-[11px] font-semibold text-[#8F651D] tabular-nums">
                  {formatMXNExact(input.m40UmaLevel * PARAMS_2026.umaDaily)}/día
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700">Duración en Modalidad 40</span>
                  <span className="font-bold text-[#0B192C] tabular-nums">
                    {input.m40Months} meses ({(input.m40Months / 12).toFixed(1)} años)
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={60}
                  step={6}
                  value={input.m40Months}
                  onChange={(e) => update('m40Months', Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700">Nivel salarial en UMAs</span>
                  <span className="font-bold text-[#0B192C] tabular-nums">
                    {input.m40UmaLevel} UMAs
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={25}
                  step={0.5}
                  value={input.m40UmaLevel}
                  onChange={(e) => update('m40UmaLevel', Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex gap-1.5 mt-2">
                  {[10, 13.85, 20, 25].map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => update('m40UmaLevel', u)}
                      className={`text-[11px] px-2 py-1 rounded-md font-semibold border cursor-pointer transition-colors ${
                        input.m40UmaLevel === u
                          ? 'bg-[#0B192C] text-white border-[#0B192C]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {u} UMA
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.m40IsRetroactive}
                    onChange={(e) => update('m40IsRetroactive', e.target.checked)}
                    className="rounded border-slate-300 accent-[#0B192C]"
                  />
                  Pago retroactivo
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.m40AlreadyEnrolled}
                    onChange={(e) => update('m40AlreadyEnrolled', e.target.checked)}
                    className="rounded border-slate-300 accent-[#0B192C]"
                  />
                  Ya inscrito (continuación)
                </label>
              </div>

              {!input.m40AlreadyEnrolled && input.m40UmaLevel > 13.85 && (
                <div className="flex items-start gap-2 text-[11px] text-amber-900 bg-amber-100/70 rounded-lg p-2.5 leading-snug">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                  <span>
                    <strong>Nota normativa (DOF 21/10/2026):</strong> Para nuevas altas en Mod. 40,
                    verifique el criterio vigente de tope (13.85 UMAs vs 25 UMAs en continuación).
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Asignaciones familiares (2x2 grid completo Art. 164 LSS) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-600">
                Situación familiar (Art. 164 LSS)
              </p>
              <span className="text-[11px] font-bold text-[#C9963B] tabular-nums">
                +{activeStrat.asignacionesPct}% aplicado
              </span>
            </div>

            {(() => {
              const hasSpouseOrChildren = input.hasSpouse || input.childrenCount > 0;
              const autoAsistencial = !hasSpouseOrChildren && input.parentsCount === 0;
              const partialAsistencial = !hasSpouseOrChildren && input.parentsCount === 1;

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Cónyuge */}
                  <label
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                      input.hasSpouse
                        ? 'bg-[#0B192C]/5 border-[#0B192C] text-[#0B192C] font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={input.hasSpouse}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setInput((p) => ({
                            ...p,
                            hasSpouse: checked,
                            parentsCount: checked ? 0 : p.parentsCount,
                          }));
                        }}
                        className="accent-[#0B192C] w-3.5 h-3.5"
                      />
                      <span>Cónyuge</span>
                    </span>
                    <span className="font-bold text-[#C9963B] tabular-nums">+15%</span>
                  </label>

                  {/* Hijos */}
                  <div
                    title="Hijos menores de 16 años, o hasta 25 años si estudian en el sistema educativo nacional"
                    className={`flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs transition-colors ${
                      input.childrenCount > 0
                        ? 'bg-[#0B192C]/5 border-[#0B192C] text-[#0B192C]'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="font-semibold">Hijos</span>
                    <div className="inline-flex items-center gap-2">
                      <select
                        aria-label="Número de hijos"
                        value={input.childrenCount}
                        onChange={(e) => {
                          const count = Number(e.target.value);
                          setInput((p) => ({
                            ...p,
                            childrenCount: count,
                            parentsCount: count > 0 ? 0 : p.parentsCount,
                          }));
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0B192C]"
                      >
                        {[0, 1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <span className="font-bold text-[#C9963B] tabular-nums">+10%</span>
                    </div>
                  </div>

                  {/* Padres */}
                  <div
                    title="Solo aplica si no tiene cónyuge ni hijos y dependen económicamente del asegurado (máx. 2)"
                    className={`flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs transition-colors ${
                      hasSpouseOrChildren
                        ? 'bg-slate-50 border-slate-200/70 text-slate-400 opacity-65'
                        : input.parentsCount > 0
                        ? 'bg-[#0B192C]/5 border-[#0B192C] text-[#0B192C]'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="font-semibold">Padres</span>
                    <div className="inline-flex items-center gap-2">
                      <select
                        aria-label="Número de padres dependientes"
                        disabled={hasSpouseOrChildren}
                        value={hasSpouseOrChildren ? 0 : input.parentsCount}
                        onChange={(e) => update('parentsCount', Number(e.target.value))}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-[#0B192C] tabular-nums focus:outline-none focus:border-[#0B192C] disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        {[0, 1, 2].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <span className="font-bold text-[#C9963B] tabular-nums">+10% c/u</span>
                    </div>
                  </div>

                  {/* Ayuda asistencial */}
                  <div
                    title="Se otorga automáticamente +15% si no tiene cónyuge, hijos ni padres (o +10% si solo tiene 1 padre)"
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                      autoAsistencial || partialAsistencial
                        ? 'bg-teal-50/70 border-[#0F766E] text-[#0F766E] font-bold'
                        : 'bg-slate-50 border-slate-200/70 text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        readOnly
                        checked={autoAsistencial || partialAsistencial}
                        className="accent-[#0F766E] w-3.5 h-3.5 pointer-events-none"
                      />
                      <span>Ayuda asistencial</span>
                    </span>
                    <span className="font-bold text-[#C9963B] tabular-nums">
                      {partialAsistencial ? '+10%' : '+15%'}
                    </span>
                  </div>
                </div>
              );
            })()}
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
                Supuestos económicos y baja IMSS
              </span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAdvanced && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Inflación (%)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={0}
                    max={12}
                    value={input.inflationRate}
                    onChange={(e) => update('inflationRate', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Crec. SM (%)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={0}
                    max={15}
                    value={input.smGrowthRate}
                    onChange={(e) => update('smGrowthRate', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Años sin cotizar</label>
                  <input
                    type="number"
                    step={0.5}
                    min={0}
                    max={15}
                    value={input.yearsSinceLastBaja}
                    onChange={(e) => update('yearsSinceLastBaja', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-5">
          {/* Alerta de elegibilidad si aplica */}
          {!result.eligibleForPension && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-900">
                <p className="font-bold">Atención legal requerida para pensionarse</p>
                <p className="mt-1">
                  {activeStrat.totalWeeksAtRetirement < 500
                    ? `Al retiro acumularía ${activeStrat.totalWeeksAtRetirement} semanas y Ley 73 exige mínimo 500.`
                    : `Excede su periodo de conservación de derechos (${result.conservacionYears.toFixed(1)} años). Requiere reactivar cotización (52 semanas).`}
                </p>
              </div>
            </div>
          )}

          {/* Hero Result Card */}
          <div className="bg-[#0B192C] text-white rounded-2xl p-5 sm:p-7 shadow-sm print-break-avoid">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#E5B869] font-semibold">
                  Resultado Proyectado · Retiro a los {input.retirementAge} años
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  {activeStrat.totalWeeksAtRetirement} semanas totales · Promedio{' '}
                  {formatMXNExact(activeStrat.finalAvgSalaryDaily)}/día
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 bg-white/10 px-3 py-1.5 rounded-full cursor-pointer no-print">
                <input
                  type="checkbox"
                  checked={showNetIsr}
                  onChange={(e) => setShowNetIsr(e.target.checked)}
                  className="accent-[#C9963B]"
                />
                Mostrar neta después de ISR
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end">
              <div>
                <p className="text-xs text-slate-300">
                  Pensión mensual {showNetIsr ? 'neta estimada' : 'bruta estimada'}
                </p>
                <p className="text-[clamp(2rem,8vw,3rem)] font-extrabold tracking-tight tabular-nums mt-1 text-white leading-none">
                  {formatMXN(displayStratMonthly)}
                </p>
                <p className="text-xs text-slate-300 mt-2 tabular-nums">
                  Equivalente en pesos de hoy:{' '}
                  <strong className="text-[#E5B869]">
                    {formatMXN(activeStrat.finalRealTodayMonthly)}/mes
                  </strong>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 p-3.5">
                  <p className="text-[11px] text-slate-300">Aguinaldo anual</p>
                  <p className="text-base font-bold tabular-nums mt-0.5">
                    {formatMXN(activeStrat.aguinaldoGross)}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-3.5">
                  <p className="text-[11px] text-slate-300">ISR mensual est.</p>
                  <p className="text-base font-bold tabular-nums mt-0.5">
                    {activeStrat.estimatedIsrMonthly > 0
                      ? formatMXN(activeStrat.estimatedIsrMonthly)
                      : 'Exento ($0)'}
                  </p>
                </div>
              </div>
            </div>

            {activeStrat.appliesPmg && (
              <div className="mt-4 pt-3 border-t border-white/15 flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Aplica piso de <strong>Pensión Mínima Garantizada (PMG)</strong> proyectada en{' '}
                  {formatMXN(activeStrat.pmgProjectedMonthly)}/mes.
                </span>
              </div>
            )}
          </div>

          {/* Comparativa: Sin aportar vs Con estrategia */}
          {input.mode !== 'sin_aportar' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print-break-avoid">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                <p className="text-xs font-medium text-slate-500">Sin seguir aportando</p>
                <p className="text-xl font-bold text-slate-700 tabular-nums mt-1">
                  {formatMXN(displayBaseMonthly)}
                  <span className="text-xs font-normal text-slate-400">/mes</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {result.baseNoContribute.totalWeeksAtRetirement} semanas actuales
                </p>
              </div>

              <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200/80 p-4">
                <p className="text-xs font-semibold text-emerald-800">Incremento mensual</p>
                <p className="text-xl font-extrabold text-emerald-700 tabular-nums mt-1">
                  +{formatMXN(Math.max(0, result.monthlyDeltaGross))}
                  <span className="text-xs font-normal text-emerald-600">/mes</span>
                </p>
                <p className="text-[11px] text-emerald-700/80 mt-1">
                  +{formatMXN(Math.max(0, result.monthlyDeltaGross * 13))}/año extra vitalicio
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                <p className="text-xs font-medium text-slate-500">
                  {input.mode === 'modalidad_40' ? 'Inversión y recuperación M40' : 'Ahorro en semanas'}
                </p>
                {input.mode === 'modalidad_40' ? (
                  <>
                    <p className="text-xl font-bold text-[#0B192C] tabular-nums mt-1">
                      {formatMXN(result.m40TotalInvestment)}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                      Prom. {formatMXN(result.m40MonthlyAvgCost)}/mes ·{' '}
                      <strong className="text-[#0F766E]">
                        {result.paybackMonthsNet
                          ? `Recupera en ${(result.paybackMonthsNet / 12).toFixed(1)} años`
                          : 'Sin payback'}
                      </strong>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xl font-bold text-[#0B192C] tabular-nums mt-1">
                      +{activeStrat.totalWeeksAtRetirement - input.currentWeeks} sem.
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Manteniendo derechos vigentes
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Gráfica acumulada en retiro */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs print-break-avoid">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-[#0B192C]">
                  Ingreso acumulado durante 25 años de retiro
                </h4>
                <p className="text-xs text-slate-500">
                  Incluye aguinaldo, inflación anual y descuenta la inversión de Modalidad 40
                </p>
              </div>
            </div>
            <DualLineChart
              data={chartData}
              primaryLabel={
                input.mode === 'sin_aportar'
                  ? 'Acumulado pensión actual'
                  : 'Acumulado con estrategia (neto de inversión)'
              }
              secondaryLabel="Acumulado sin seguir aportando"
              primaryColor="#0B192C"
              secondaryColor="#C9963B"
            />
          </div>

          {/* Desglose paso a paso Art. 167 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-[#0B192C]">
                  Desglose paso a paso · Artículo 167 LSS 1973
                </p>
                <p className="text-xs text-slate-500">
                  Transparencia total para explicar al cliente cómo se calcula cada peso
                </p>
              </div>
              {showBreakdown ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showBreakdown && (
              <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">
                    1. Grupo salarial ({activeStrat.umaMultiple.toFixed(2)} UMAs · {activeStrat.bracketLabel})
                  </span>
                  <span className="font-semibold text-[#0B192C] tabular-nums">
                    Cuantía básica {activeStrat.cuantiaBasicaPct}%
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">
                    2. Incrementos por semanas arriba de 500 ({activeStrat.extraIncrementYears} años ×{' '}
                    {activeStrat.incrementoAnualPct}%)
                  </span>
                  <span className="font-semibold text-[#0B192C] tabular-nums">
                    {formatMXN(activeStrat.subtotalBaseMonthly)}/mes base
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">
                    3. Asignaciones familiares ({activeStrat.asignacionesLabel})
                  </span>
                  <span className="font-semibold text-[#0B192C] tabular-nums">
                    {formatMXN(activeStrat.afterAsignacionesMonthly)}/mes
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">4. Decreto Fox 2004 (+11%)</span>
                  <span className="font-semibold text-[#0B192C] tabular-nums">
                    {formatMXN(activeStrat.afterFoxMonthly)}/mes
                  </span>
                </div>
                <div className="flex justify-between py-1.5 font-bold text-[#0B192C]">
                  <span>
                    5. Factor por edad ({input.retirementAge} años ={' '}
                    {Math.round(activeStrat.ageFactor * 100)}%)
                  </span>
                  <span className="tabular-nums">{formatMXN(activeStrat.calculatedMonthly)}/mes</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
