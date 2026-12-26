import {
  AFORE_LIST,
  PARAMS_2026,
  estimatePensionMonthlyISR,
  getLey73AgeFactor,
  getLey97MinWeeks,
  getLey97TotalRcvRate,
  getM40RateByYear,
  lookupArt167,
} from './mexicoParams';

// ============================================================================
// 1. MOTOR LEY 73 (IMSS) — SIN APORTAR / CONTINUANDO / MODALIDAD 40
// ============================================================================

export type Ley73Mode = 'sin_aportar' | 'continuar' | 'modalidad_40';

export interface Ley73Input {
  clientName: string;
  currentAge: number;
  retirementAge: number; // 60 - 70
  currentWeeks: number;
  avgSalaryDaily250: number; // SBC promedio actual últimas 250 semanas
  hasSpouse: boolean;
  childrenCount: number;
  parentsCount: number;
  inflationRate: number; // % e.g. 4
  smGrowthRate: number; // % e.g. 7.5
  // Modo de estrategia
  mode: Ley73Mode;
  // Si continúa cotizando (patrón / M10)
  futureSalaryDaily: number;
  // Si elige Modalidad 40
  m40Months: number; // 1 - 60 meses
  m40UmaLevel: number; // 1 - 25 UMAs
  m40IsRetroactive: boolean;
  m40AlreadyEnrolled: boolean;
  // Conservación de derechos
  yearsSinceLastBaja: number; // 0 si sigue activo
}

export interface Ley73Breakdown {
  umaAtRetirement: number;
  umaMultiple: number;
  bracketLabel: string;
  cuantiaBasicaPct: number;
  incrementoAnualPct: number;
  extraIncrementYears: number;
  cuantiaBasicaAnnual: number;
  incrementosAnnual: number;
  subtotalBaseMonthly: number;
  asignacionesPct: number;
  asignacionesLabel: string;
  afterAsignacionesMonthly: number;
  afterFoxMonthly: number; // x 1.11
  ageFactor: number;
  calculatedMonthly: number;
  pmgProjectedMonthly: number;
  appliesPmg: boolean;
  finalGrossMonthly: number;
  estimatedIsrMonthly: number;
  finalNetMonthly: number;
  finalRealTodayMonthly: number; // Poder adquisitivo pesos de hoy
  aguinaldoGross: number;
  annualTotalGross: number;
  totalWeeksAtRetirement: number;
  finalAvgSalaryDaily: number;
}

export interface Ley73Result {
  baseNoContribute: Ley73Breakdown; // Escenario sin seguir aportando
  strategy: Ley73Breakdown; // Escenario seleccionado (puede ser igual al base si mode === 'sin_aportar')
  monthlyDeltaGross: number;
  monthlyDeltaRealToday: number;
  m40TotalInvestment: number;
  m40MonthlyAvgCost: number;
  paybackMonthsNet: number | null; // Meses para recuperar inversión M40 con el incremento mensual
  conservacionYears: number;
  isWithinConservacion: boolean;
  canEnrollM40: boolean;
  eligibleForPension: boolean;
  cumulativeProjection: Array<{
    year: number;
    age: number;
    baseCumulative: number;
    strategyCumulativeNet: number;
  }>;
}

function computeSingleLey73(
  totalWeeks: number,
  avgDailySalary: number,
  retirementAge: number,
  yearsToRetirement: number,
  inflationRate: number,
  smGrowthRate: number,
  hasSpouse: boolean,
  childrenCount: number,
  parentsCount: number
): Ley73Breakdown {
  const infFactor = Math.pow(1 + inflationRate / 100, yearsToRetirement);
  const umaAtRetirement = PARAMS_2026.umaDaily * infFactor;
  const maxDailySalary = umaAtRetirement * 25;
  const cappedSalary = Math.min(avgDailySalary, maxDailySalary);
  const umaMultiple = cappedSalary / umaAtRetirement;
  const bracket = lookupArt167(umaMultiple);

  // Incrementos por semanas arriba de 500 (Art. 167 LSS 73)
  let extraIncrementYears = 0;
  if (totalWeeks > 500) {
    const excess = totalWeeks - 500;
    const fullYears = Math.floor(excess / 52);
    const remWeeks = excess % 52;
    const frac = remWeeks >= 27 ? 1 : remWeeks >= 13 ? 0.5 : 0;
    extraIncrementYears = fullYears + frac;
  }

  const annualSalary = cappedSalary * 365;
  const cuantiaBasicaAnnual = annualSalary * (bracket.cuantiaBasica / 100);
  const incrementosAnnual =
    annualSalary * (bracket.incrementoAnual / 100) * extraIncrementYears;

  const subtotalBaseMonthly = (cuantiaBasicaAnnual + incrementosAnnual) / 12;

  // Asignaciones familiares / Ayuda asistencial
  let asignacionesPct = 0;
  const parts: string[] = [];
  if (hasSpouse) {
    asignacionesPct += 15;
    parts.push('Cónyuge (+15%)');
  }
  if (childrenCount > 0) {
    asignacionesPct += childrenCount * 10;
    parts.push(`${childrenCount} hijo${childrenCount > 1 ? 's' : ''} (+${childrenCount * 10}%)`);
  }
  if (!hasSpouse && childrenCount === 0) {
    if (parentsCount > 0) {
      const pCount = Math.min(2, parentsCount);
      asignacionesPct += pCount * 10;
      parts.push(`${pCount} padre/madre (+${pCount * 10}%)`);
      if (pCount === 1) {
        asignacionesPct += 10;
        parts.push('Ayuda asistencial (+10%)');
      }
    } else {
      asignacionesPct = 15;
      parts.push('Ayuda asistencial (+15%)');
    }
  }

  const afterAsignacionesMonthly = subtotalBaseMonthly * (1 + asignacionesPct / 100);
  const afterFoxMonthly = afterAsignacionesMonthly * 1.11;
  const ageFactor = getLey73AgeFactor(retirementAge);
  const calculatedMonthly = afterFoxMonthly * ageFactor;

  const pmgProjectedMonthly =
    PARAMS_2026.pmgMonthly2026 * Math.pow(1 + smGrowthRate / 100, yearsToRetirement);

  const appliesPmg = totalWeeks >= 500 && calculatedMonthly < pmgProjectedMonthly;
  const finalGrossMonthly =
    totalWeeks < 500 ? 0 : appliesPmg ? pmgProjectedMonthly : calculatedMonthly;

  const estimatedIsrMonthly = estimatePensionMonthlyISR(finalGrossMonthly, umaAtRetirement);
  const finalNetMonthly = Math.max(0, finalGrossMonthly - estimatedIsrMonthly);
  const finalRealTodayMonthly = finalGrossMonthly / infFactor;

  const aguinaldoGross = finalGrossMonthly; // 1 mes (30 días)
  const annualTotalGross = finalGrossMonthly * 12 + aguinaldoGross;

  return {
    umaAtRetirement,
    umaMultiple,
    bracketLabel: bracket.label,
    cuantiaBasicaPct: bracket.cuantiaBasica,
    incrementoAnualPct: bracket.incrementoAnual,
    extraIncrementYears,
    cuantiaBasicaAnnual,
    incrementosAnnual,
    subtotalBaseMonthly,
    asignacionesPct,
    asignacionesLabel: parts.join(' · '),
    afterAsignacionesMonthly,
    afterFoxMonthly,
    ageFactor,
    calculatedMonthly,
    pmgProjectedMonthly,
    appliesPmg,
    finalGrossMonthly,
    estimatedIsrMonthly,
    finalNetMonthly,
    finalRealTodayMonthly,
    aguinaldoGross,
    annualTotalGross,
    totalWeeksAtRetirement: Math.round(totalWeeks),
    finalAvgSalaryDaily: cappedSalary,
  };
}

export function calculateLey73(input: Ley73Input): Ley73Result {
  const yearsToRetirement = Math.max(0, input.retirementAge - input.currentAge);

  // Escenario 1: Sin seguir aportando
  const baseNoContribute = computeSingleLey73(
    input.currentWeeks,
    input.avgSalaryDaily250,
    input.retirementAge,
    yearsToRetirement,
    input.inflationRate,
    input.smGrowthRate,
    input.hasSpouse,
    input.childrenCount,
    input.parentsCount
  );

  let strategy = baseNoContribute;
  let m40TotalInvestment = 0;
  let m40MonthlyAvgCost = 0;

  if (input.mode === 'continuar' && yearsToRetirement > 0) {
    const addedWeeks = Math.round(yearsToRetirement * 52);
    const totalWeeks = input.currentWeeks + addedWeeks;
    const newWeeksIn250 = Math.min(250, addedWeeks);
    const oldWeeksIn250 = 250 - newWeeksIn250;
    const newAvgDaily =
      (input.avgSalaryDaily250 * oldWeeksIn250 + input.futureSalaryDaily * newWeeksIn250) / 250;

    strategy = computeSingleLey73(
      totalWeeks,
      newAvgDaily,
      input.retirementAge,
      yearsToRetirement,
      input.inflationRate,
      input.smGrowthRate,
      input.hasSpouse,
      input.childrenCount,
      input.parentsCount
    );
  } else if (input.mode === 'modalidad_40' && input.m40Months > 0) {
    const months = Math.min(60, Math.max(1, input.m40Months));
    const m40Weeks = Math.round((months / 12) * 52);
    const totalWeeks = input.currentWeeks + m40Weeks;

    // Salario diario M40 elegido (en UMAs actuales o con proyección promedio)
    const m40DailySalary = input.m40UmaLevel * PARAMS_2026.umaDaily;

    // Costo acumulado considerando cuotas graduales 2026-2030
    let costSum = 0;
    for (let m = 0; m < months; m++) {
      const yearOffset = input.m40IsRetroactive
        ? -Math.floor((months - m) / 12)
        : Math.floor(m / 12);
      const calcYear = Math.max(2021, PARAMS_2026.year + yearOffset);
      const rate = getM40RateByYear(calcYear);
      const monthlyCost = m40DailySalary * 30.4 * rate;
      // Si es retroactivo, sumar actualización aproximada INPC + recargos (~8% promedio ponderado)
      const retroFactor = input.m40IsRetroactive
        ? 1 + ((months - m) / 12) * 0.065
        : 1;
      costSum += monthlyCost * retroFactor;
    }
    m40TotalInvestment = costSum;
    m40MonthlyAvgCost = costSum / months;

    const newWeeksIn250 = Math.min(250, m40Weeks);
    const oldWeeksIn250 = 250 - newWeeksIn250;
    const newAvgDaily =
      (input.avgSalaryDaily250 * oldWeeksIn250 + m40DailySalary * newWeeksIn250) / 250;

    strategy = computeSingleLey73(
      totalWeeks,
      newAvgDaily,
      input.retirementAge,
      yearsToRetirement,
      input.inflationRate,
      input.smGrowthRate,
      input.hasSpouse,
      input.childrenCount,
      input.parentsCount
    );
  }

  const monthlyDeltaGross = strategy.finalGrossMonthly - baseNoContribute.finalGrossMonthly;
  const monthlyDeltaRealToday =
    strategy.finalRealTodayMonthly - baseNoContribute.finalRealTodayMonthly;

  const paybackMonthsNet =
    m40TotalInvestment > 0 && monthlyDeltaGross > 0
      ? Math.ceil(m40TotalInvestment / monthlyDeltaGross)
      : null;

  // Conservación de derechos Art. 150 LSS: 1/4 del tiempo cotizado, mínimo 12 meses
  const conservacionYears = Math.max(1, (input.currentWeeks / 52) * 0.25);
  const yearsUntilRetFromBaja = input.yearsSinceLastBaja + yearsToRetirement;
  const isWithinConservacion =
    input.mode !== 'sin_aportar' ? true : yearsUntilRetFromBaja <= conservacionYears;
  const canEnrollM40 = input.yearsSinceLastBaja <= 5;
  const eligibleForPension = strategy.totalWeeksAtRetirement >= 500 && isWithinConservacion;

  // Proyección acumulada 25 años de retiro (pesos constantes / proyectados con inflación)
  const cumulativeProjection = [];
  let accBase = 0;
  let accStrat = -m40TotalInvestment;
  for (let yr = 1; yr <= 25; yr++) {
    const inf = Math.pow(1 + input.inflationRate / 100, yr - 1);
    accBase += baseNoContribute.annualTotalGross * inf;
    accStrat += strategy.annualTotalGross * inf;
    cumulativeProjection.push({
      year: yr,
      age: input.retirementAge + yr,
      baseCumulative: accBase,
      strategyCumulativeNet: accStrat,
    });
  }

  return {
    baseNoContribute,
    strategy,
    monthlyDeltaGross,
    monthlyDeltaRealToday,
    m40TotalInvestment,
    m40MonthlyAvgCost,
    paybackMonthsNet,
    conservacionYears,
    isWithinConservacion,
    canEnrollM40,
    eligibleForPension,
    cumulativeProjection,
  };
}

// ============================================================================
// 2. MOTOR LEY 97 (AFORE + REFORMA 2020 + DIAGNÓSTICO DE BRECHA + PPR)
// ============================================================================

export type Ley97ContribMode = 'cotizando' | 'sin_aportar';

export interface Ley97Input {
  clientName: string;
  gender: 'hombre' | 'mujer';
  currentAge: number;
  retirementAge: number; // 60 - 70
  lifeExpectancyAge: number; // e.g. 90
  currentWeeks: number;
  monthlySalaryGross: number; // SBC mensual actual
  currentAforeBalance: number;
  aforeId: string;
  contribMode: Ley97ContribMode; // 'sin_aportar' (0% densidad futura) o 'cotizando'
  densityPct: number; // 10 - 100% (solo aplica si cotizando)
  voluntaryMonthlyAfore: number;
  inflationRate: number; // %
  realReturnRate: number; // % real antes de comisión
  salaryGrowthReal: number; // % real anual
  desiredMonthlyIncomeToday: number; // Ingreso mensual deseado en pesos de hoy
  retirementRealReturn: number; // % real durante el retiro (e.g. 2%)
  pprNominalReturn: number; // % nominal para cerrar la brecha (e.g. 9%)
}

export interface Ley97Result {
  aforeName: string;
  aforeCommission: number;
  yearsToRetirement: number;
  retirementYear: number;
  minWeeksRequired: number;
  projectedWeeks: number;
  meetsWeeksRequirement: boolean;
  // Escenario seleccionado (con margen de aproximación conservador–optimista ±0.8% real)
  aforeBalanceTodayPesos: number;
  aforeBalanceTodayLow: number;
  aforeBalanceTodayHigh: number;
  aforeBalanceFuturePesos: number;
  aforeBalanceFutureLow: number;
  aforeBalanceFutureHigh: number;
  estimatedMonthlyPensionToday: number;
  estimatedMonthlyPensionTodayLow: number;
  estimatedMonthlyPensionTodayHigh: number;
  estimatedMonthlyPensionFuture: number;
  realReturnLowPct: number;
  realReturnHighPct: number;
  replacementRatePct: number;
  appliesFondoBienestar: boolean;
  // Escenario comparativo sin seguir aportando (para mostrar siempre el contraste)
  noContribBalanceToday: number;
  noContribPensionToday: number;
  // Diagnóstico de brecha
  monthlyGapToday: number;
  coveragePct: number;
  capitalNeededToday: number;
  capitalNeededFuture: number;
  suggestedPprMonthlyToday: number;
  suggestedPprAnnualToday: number;
  // Evolución anual para gráfica
  yearlySeries: Array<{
    age: number;
    year: number;
    balanceToday: number;
    noContribBalanceToday: number;
    contributionsCumulativeToday: number;
  }>;
}

// Valor presente de una anualidad mensual en términos reales
function annuityPresentValueFactor(realAnnualRatePct: number, years: number): number {
  const months = Math.max(1, Math.round(years * 12));
  const r = realAnnualRatePct / 100 / 12;
  if (Math.abs(r) < 1e-7) return months;
  return (1 - Math.pow(1 + r, -months)) / r;
}

function safeClamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function calculateLey97(input: Ley97Input): Ley97Result {
  const afore = AFORE_LIST.find((a) => a.id === input.aforeId) ?? AFORE_LIST[0];
  const yearsToRetirement = safeClamp(
    Math.round(input.retirementAge - input.currentAge),
    1,
    65,
    30
  );
  const retirementYear = PARAMS_2026.year + yearsToRetirement;
  const minWeeksRequired = getLey97MinWeeks(retirementYear);

  const effectiveDensity = input.contribMode === 'sin_aportar' ? 0 : input.densityPct / 100;
  const addedWeeks = Math.round(yearsToRetirement * 52 * effectiveDensity);
  const projectedWeeks = input.currentWeeks + addedWeeks;
  const meetsWeeksRequirement = projectedWeeks >= minWeeksRequired;

  // Tasa real neta AFORE (rendimiento real menos comisión anual) + banda conservador/optimista (±0.8%)
  const realReturnLowPct = Math.max(1.0, Number((input.realReturnRate - 0.8).toFixed(1)));
  const realReturnHighPct = Number((input.realReturnRate + 0.8).toFixed(1));
  const netRealAnnual = Math.max(-0.02, (input.realReturnRate - afore.commission) / 100);
  const netRealLow = Math.max(-0.02, (realReturnLowPct - afore.commission) / 100);
  const netRealHigh = Math.max(-0.02, (realReturnHighPct - afore.commission) / 100);
  const infFactor = Math.pow(1 + input.inflationRate / 100, yearsToRetirement);

  let balanceToday = input.currentAforeBalance;
  let balanceTodayLow = input.currentAforeBalance;
  let balanceTodayHigh = input.currentAforeBalance;
  let noContribToday = input.currentAforeBalance;
  let contribCumToday = input.currentAforeBalance;

  const yearlySeries = [
    {
      age: input.currentAge,
      year: PARAMS_2026.year,
      balanceToday,
      noContribBalanceToday: noContribToday,
      contributionsCumulativeToday: contribCumToday,
    },
  ];

  const maxMonthlySbcToday = PARAMS_2026.tope25UmaDaily * 30.4;

  for (let yr = 1; yr <= yearsToRetirement; yr++) {
    const currentYear = PARAMS_2026.year + yr;
    const salaryRealToday = Math.min(
      maxMonthlySbcToday,
      input.monthlySalaryGross * Math.pow(1 + input.salaryGrowthReal / 100, yr - 1)
    );
    const sbcInUmas = salaryRealToday / PARAMS_2026.umaMonthly;

    // Aportación obligatoria anual en pesos de hoy
    let annualMandatoryToday = 0;
    if (input.contribMode === 'cotizando') {
      const rcvRate = getLey97TotalRcvRate(currentYear, sbcInUmas);
      // Cuota social aproximada para salarios <= 4 UMAs (~1.5% adicional promedio)
      const cuotaSocialExtra = sbcInUmas <= 4 ? 0.018 : 0;
      annualMandatoryToday =
        salaryRealToday * 12 * (rcvRate + cuotaSocialExtra) * effectiveDensity;
    }

    const annualVoluntaryToday =
      input.contribMode === 'cotizando' ? input.voluntaryMonthlyAfore * 12 : 0;

    balanceToday = balanceToday * (1 + netRealAnnual) + annualMandatoryToday + annualVoluntaryToday;
    balanceTodayLow =
      balanceTodayLow * (1 + netRealLow) + annualMandatoryToday + annualVoluntaryToday;
    balanceTodayHigh =
      balanceTodayHigh * (1 + netRealHigh) + annualMandatoryToday + annualVoluntaryToday;
    noContribToday = noContribToday * (1 + netRealAnnual);
    contribCumToday += annualMandatoryToday + annualVoluntaryToday;

    yearlySeries.push({
      age: input.currentAge + yr,
      year: currentYear,
      balanceToday,
      noContribBalanceToday: noContribToday,
      contributionsCumulativeToday: contribCumToday,
    });
  }

  // Factor de conversión a pensión mensual (retiro programado / renta vitalicia actuarial)
  // Ajuste ligero de longevidad para mujer (+2 años actuariales)
  const genderLongevityAdj = input.gender === 'mujer' ? 2 : 0;
  const retirementYears = Math.max(
    10,
    input.lifeExpectancyAge + genderLongevityAdj - input.retirementAge
  );
  const pvFactor = annuityPresentValueFactor(input.retirementRealReturn, retirementYears);

  let estimatedMonthlyPensionToday = balanceToday / pvFactor;
  let estimatedMonthlyPensionTodayLow = balanceTodayLow / pvFactor;
  let estimatedMonthlyPensionTodayHigh = balanceTodayHigh / pvFactor;
  const noContribPensionToday = noContribToday / pvFactor;

  // Evaluar Pensión Garantizada Ley 97 y Fondo de Pensiones para el Bienestar
  let appliesFondoBienestar = false;
  if (meetsWeeksRequirement) {
    // Piso aproximado Pensión Garantizada Ley 97 (~$5,800 - $9,800 según semanas/edad/SBC)
    const pgFloor = Math.min(9500, 4800 + (projectedWeeks - minWeeksRequired) * 4.5);
    if (estimatedMonthlyPensionToday < pgFloor) {
      estimatedMonthlyPensionToday = pgFloor;
    }
    if (estimatedMonthlyPensionTodayLow < pgFloor) {
      estimatedMonthlyPensionTodayLow = pgFloor;
    }
    if (estimatedMonthlyPensionTodayHigh < pgFloor) {
      estimatedMonthlyPensionTodayHigh = pgFloor;
    }
    // Fondo de Pensiones para el Bienestar: si cumple 65+ años y último salario <= tope IMSS
    if (
      input.retirementAge >= 65 &&
      input.monthlySalaryGross <= PARAMS_2026.fondoBienestarTopeMensual2026 &&
      estimatedMonthlyPensionToday < input.monthlySalaryGross
    ) {
      const targetBienestar = Math.min(
        input.monthlySalaryGross,
        PARAMS_2026.fondoBienestarTopeMensual2026
      );
      estimatedMonthlyPensionToday = targetBienestar;
      estimatedMonthlyPensionTodayLow = Math.max(estimatedMonthlyPensionTodayLow, targetBienestar);
      estimatedMonthlyPensionTodayHigh = Math.max(estimatedMonthlyPensionTodayHigh, targetBienestar);
      appliesFondoBienestar = true;
    }
  }

  const aforeBalanceFuturePesos = balanceToday * infFactor;
  const aforeBalanceFutureLow = balanceTodayLow * infFactor;
  const aforeBalanceFutureHigh = balanceTodayHigh * infFactor;
  const estimatedMonthlyPensionFuture = estimatedMonthlyPensionToday * infFactor;
  const replacementRatePct =
    input.monthlySalaryGross > 0
      ? (estimatedMonthlyPensionToday / input.monthlySalaryGross) * 100
      : 0;

  // Diagnóstico de brecha
  const monthlyGapToday = Math.max(
    0,
    input.desiredMonthlyIncomeToday - estimatedMonthlyPensionToday
  );
  const coveragePct =
    input.desiredMonthlyIncomeToday > 0
      ? Math.min(100, (estimatedMonthlyPensionToday / input.desiredMonthlyIncomeToday) * 100)
      : 100;

  const gapYears = Math.max(10, input.lifeExpectancyAge - input.retirementAge);
  const gapPvFactor = annuityPresentValueFactor(input.retirementRealReturn, gapYears);
  const capitalNeededToday = monthlyGapToday * gapPvFactor;
  const capitalNeededFuture = capitalNeededToday * infFactor;

  // Aportación mensual requerida en PPR (en pesos de hoy, asumiendo rendimiento real del PPR)
  const pprRealAnnual =
    (1 + input.pprNominalReturn / 100) / (1 + input.inflationRate / 100) - 1;
  const pprRealMonthly = pprRealAnnual / 12;
  const totalMonths = yearsToRetirement * 12;

  let suggestedPprMonthlyToday = 0;
  if (capitalNeededToday > 0 && totalMonths > 0) {
    if (Math.abs(pprRealMonthly) < 1e-7) {
      suggestedPprMonthlyToday = capitalNeededToday / totalMonths;
    } else {
      suggestedPprMonthlyToday =
        (capitalNeededToday * pprRealMonthly) /
        (Math.pow(1 + pprRealMonthly, totalMonths) - 1);
    }
  }

  return {
    aforeName: afore.name,
    aforeCommission: afore.commission,
    yearsToRetirement,
    retirementYear,
    minWeeksRequired,
    projectedWeeks,
    meetsWeeksRequirement,
    aforeBalanceTodayPesos: balanceToday,
    aforeBalanceTodayLow: balanceTodayLow,
    aforeBalanceTodayHigh: balanceTodayHigh,
    aforeBalanceFuturePesos,
    aforeBalanceFutureLow,
    aforeBalanceFutureHigh,
    estimatedMonthlyPensionToday,
    estimatedMonthlyPensionTodayLow,
    estimatedMonthlyPensionTodayHigh,
    estimatedMonthlyPensionFuture,
    realReturnLowPct,
    realReturnHighPct,
    replacementRatePct,
    appliesFondoBienestar,
    noContribBalanceToday: noContribToday,
    noContribPensionToday,
    monthlyGapToday,
    coveragePct,
    capitalNeededToday,
    capitalNeededFuture,
    suggestedPprMonthlyToday,
    suggestedPprAnnualToday: suggestedPprMonthlyToday * 12,
    yearlySeries,
  };
}

// ============================================================================
// 3. MOTOR RETIRO PRIVADO / PPR / INVERSIÓN (SIN APORTAR, APORTANDO O MIXTO)
// ============================================================================

export type PprFiscalRegime = 'art151' | 'art93' | 'art185';
export type PprFrequency = 'mensual' | 'trimestral' | 'semestral' | 'anual';
export type PprStrategyMode = 'aportando' | 'solo_capital' | 'aportar_y_dejar_crecer';

export interface PprInput {
  clientName: string;
  gender: 'hombre' | 'mujer';
  currentAge: number;
  retirementAge: number; // Edad meta de retiro
  strategyMode: PprStrategyMode;
  initialCapital: number; // Capital inicial (puede ser $0 o monto fuerte si no sigue aportando)
  periodicContribution: number; // Monto por periodo
  frequency: PprFrequency;
  contributionYears: number; // Años que aporta (en modo aportar_y_dejar_crecer puede ser menor al horizonte total)
  growWithInflation: boolean; // Crecer aportaciones cada año con inflación
  annualNominalReturn: number; // % e.g. 9.5%
  inflationRate: number; // % e.g. 4%
  fiscalRegime: PprFiscalRegime;
  annualGrossIncome: number; // Para calcular tope 10% Art. 151
  marginalIsrRate: number; // % e.g. 25%, 30%, 35%
}

export interface PprYearRow {
  year: number;
  age: number;
  annualContribution: number;
  cumulativeContribution: number;
  nominalBalance: number;
  nominalBalanceLow: number;
  nominalBalanceHigh: number;
  realBalanceToday: number;
  cumulativeTaxSavings: number;
}

export interface PprDelayRow {
  delayYears: number;
  lostNominalLow: number;
  lostNominalHigh: number;
  lostRealTodayLow: number;
  lostRealTodayHigh: number;
}

export interface PprFeeBreakdown {
  bonusRatePct: number; // % sobre aportación año 1
  initialBonusGrant: number; // Bono acreditado en Año 1
  bonusValueAtEnd: number; // Valor del bono capitalizado al retiro
  totalManagementFees: number; // 0.1%/mes
  totalQuarterlyAdminFees: number; // 0.9%/trimestre sobre saldo inicial
  totalUdiFixedFees: number; // 15 UDIS/mes desde mes 19
  totalIvaOnFees: number; // 16% en Art. 151, 0% en Art. 93 / 185
  lifeInsuranceFee: number; // $500 mes 1
  totalGrossFees: number;
  netCostAfterBonus: number; // totalGrossFees - bonusValueAtEnd (puede ser negativo = bono supera cargos)
  effectiveAnnualFeeDragPct: number; // % anual equivalente de cargos
  netEffectiveReturnLowPct: number;
  netEffectiveReturnHighPct: number;
  avgMonthlyFeeTodayPesos: number;
}

export interface PprResult {
  horizonYears: number;
  effectiveContributionYears: number;
  contribEndAge: number;
  // Banda de aproximación (escenario conservador – optimista ±1.0% nominal)
  returnLowPct: number;
  returnHighPct: number;
  finalNominalBalance: number;
  finalNominalLow: number;
  finalNominalHigh: number;
  finalRealBalanceToday: number;
  finalRealLow: number;
  finalRealHigh: number;
  // Al término del plazo de aportación (cuando aporta N años y deja crecer)
  atContribEndNominalLow: number;
  atContribEndNominalHigh: number;
  atContribEndRealLow: number;
  atContribEndRealHigh: number;
  // Camino B: si continuara aportando hasta la edad meta
  continueAllNominalLow: number;
  continueAllNominalHigh: number;
  continueAllRealLow: number;
  continueAllRealHigh: number;
  // Extra 5 años en Retiro Flexible (Art. 93 a los 60 → 65)
  extra5YearsNominalLow: number;
  extra5YearsNominalHigh: number;
  extra5YearsRealLow: number;
  extra5YearsRealHigh: number;
  totalContributedNominal: number;
  totalContributedTodayPesos: number;
  pocketSharePct: number; // % De tu bolsillo vs crecimiento
  growthSharePct: number;
  totalInterestGenerated: number;
  growthMultiple: number;
  growthMultipleLow: number;
  growthMultipleHigh: number;
  monthlyAnnuityNominal: number;
  monthlyAnnuityTodayPesos: number;
  monthlyAnnuityTodayLow: number;
  monthlyAnnuityTodayHigh: number;
  // Bono de fidelidad y cargos del plan
  fees: PprFeeBreakdown;
  // Beneficio fiscal
  firstYearDeductibleAmount: number;
  firstYearTaxReturn: number;
  totalTaxSavingsNominal: number;
  fiscalHeadline: string;
  fiscalLegalNote: string;
  // Costo de posponer (1, 2, 3 y 5 años)
  delayComparison: PprDelayRow[];
  costOfDelay5YearsLoss: number;
  costOfDelay5YearsExtraMonthly: number;
  yearlyRows: PprYearRow[];
}

function getPeriodsPerYear(freq: PprFrequency): number {
  switch (freq) {
    case 'mensual':
      return 12;
    case 'trimestral':
      return 4;
    case 'semestral':
      return 2;
    case 'anual':
      return 1;
  }
}

function getFidelityBonusRatePct(contribYears: number, monthlyEquiv: number): number {
  if (contribYears < 10 || monthlyEquiv <= 0) return 0;
  const tier = monthlyEquiv >= 10000 ? 2 : monthlyEquiv >= 5000 ? 1 : 0;
  if (contribYears >= 20) return [65, 75, 100][tier];
  if (contribYears >= 15) return [40, 50, 60][tier];
  return [15, 25, 35][tier];
}

export function calculatePpr(input: PprInput): PprResult {
  const horizonYears = safeClamp(
    Math.round(input.retirementAge - input.currentAge),
    1,
    75,
    25
  );
  const periodsPerYear = getPeriodsPerYear(input.frequency);

  // En modo "aportando", si el horizonte supera 25 años (plazo máximo comprometido estándar),
  // aportamos hasta 25 años y dejamos crecer automáticamente el resto (Cláusula 3.1)
  const effectiveContributionYears =
    input.strategyMode === 'solo_capital'
      ? 0
      : input.strategyMode === 'aportar_y_dejar_crecer'
      ? Math.min(horizonYears, Math.max(1, input.contributionYears))
      : Math.min(horizonYears, 25);

  const contribEndAge = input.currentAge + effectiveContributionYears;

  const returnLowPct = Math.max(1.0, Number((input.annualNominalReturn - 1.0).toFixed(1)));
  const returnHighPct = Number((input.annualNominalReturn + 1.0).toFixed(1));
  const inf = input.inflationRate / 100;
  const ivaRate = input.fiscalRegime === 'art151' ? 0.16 : 0;

  const year1AnnualContribution =
    input.strategyMode === 'solo_capital' ? 0 : input.periodicContribution * periodsPerYear;
  const monthlyEquivYear1 = year1AnnualContribution / 12;
  const bonusRatePct = getFidelityBonusRatePct(effectiveContributionYears, monthlyEquivYear1);
  const initialBonusGrant = year1AnnualContribution * (bonusRatePct / 100);

  // Simulador mensual con Bono de Fidelidad y cargos reales del plan (0.1%/mes gestión, 0.9%/trim saldo inicial, 15 UDIS/mes desde mes 19, IVA 16% Art.151)
  const runMonthlyPlan = (
    grossAnnualPct: number,
    contribYrsLimit: number,
    totalHorizonYrs: number,
    collectDetails = false
  ) => {
    const rMo = Math.pow(1 + grossAnnualPct / 100, 1 / 12) - 1;
    const bonusMoRate = Math.pow(1 + Math.min(0.09, inf + 0.05), 1 / 12) - 1;
    const totalMonths = totalHorizonYrs * 12;
    const contribMonths = contribYrsLimit * 12;
    const monthsPerPeriod = Math.round(12 / periodsPerYear);

    let initialFund = input.initialCapital; // Meses 1-18 + capital inicial
    let committedFund = 0; // Meses 19+
    let bonusFund = 0;

    let totalMgmt = 0;
    let totalQtr = 0;
    let totalUdi = 0;
    let totalIva = 0;
    const lifeFee = input.strategyMode === 'solo_capital' ? 0 : 500;
    let totalFeesToday = lifeFee;

    let atContribEnd = input.initialCapital;
    const yearlyBalances: number[] = [input.initialCapital];

    for (let m = 1; m <= totalMonths; m++) {
      const yrIndex = Math.floor((m - 1) / 12);
      const infFactorYr = Math.pow(1 + inf, yrIndex);
      const infDeflator = Math.pow(1 + inf, m / 12);

      // 1. Aportación al inicio del mes según frecuencia
      let deposit = 0;
      if (m <= contribMonths && input.strategyMode !== 'solo_capital') {
        if ((m - 1) % monthsPerPeriod === 0) {
          deposit = input.periodicContribution * (input.growWithInflation ? infFactorYr : 1);
        }
      }
      if (m === 1 && lifeFee > 0) {
        deposit = Math.max(0, deposit - lifeFee);
      }

      if (m <= 18) initialFund += deposit;
      else committedFund += deposit;

      // 2. Bono de fidelidad acreditado 1/12 mensual durante el Año 1
      if (m <= 12 && initialBonusGrant > 0) {
        bonusFund += initialBonusGrant / 12;
      }

      // 3. Cargo de gestión 0.1%/mes sobre fondos (+ IVA si Art. 151 en fondos del cliente)
      const mgmtClient = (initialFund + committedFund) * 0.001;
      const mgmtIva = mgmtClient * ivaRate;
      const mgmtBonus = bonusFund * 0.001;

      const totalClientBal = initialFund + committedFund;
      if (totalClientBal > 0) {
        const initRatio = initialFund / totalClientBal;
        initialFund = Math.max(0, initialFund - (mgmtClient + mgmtIva) * initRatio);
        committedFund = Math.max(0, committedFund - (mgmtClient + mgmtIva) * (1 - initRatio));
      }
      bonusFund = Math.max(0, bonusFund - mgmtBonus);

      // 4. Cargo fijo 15 UDIS/mes desde mes 19 (+ IVA si Art. 151), UDI creciendo mensualmente con inflación
      let udiFee = 0;
      let udiIva = 0;
      if (m >= 19 && input.strategyMode !== 'solo_capital') {
        const udiVal = PARAMS_2026.udi2026 * Math.pow(1 + inf, (m - 1) / 12);
        udiFee = 15 * udiVal;
        udiIva = udiFee * ivaRate;
        const deduction = udiFee + udiIva;
        if (committedFund >= deduction) committedFund -= deduction;
        else {
          const rem = deduction - committedFund;
          committedFund = 0;
          initialFund = Math.max(0, initialFund - rem);
        }
      }

      // 5. Rendimiento mensual
      initialFund *= 1 + rMo;
      committedFund *= 1 + rMo;
      bonusFund *= 1 + bonusMoRate;

      // 6. Cargo administrativo trimestral 0.9% sobre saldo inicial y bono (solo durante plazo comprometido)
      let qtrClient = 0;
      let qtrIva = 0;
      let qtrBonus = 0;
      if (m % 3 === 0 && m <= contribMonths && input.strategyMode !== 'solo_capital') {
        qtrClient = initialFund * 0.009;
        qtrIva = qtrClient * ivaRate;
        qtrBonus = bonusFund * 0.009;
        initialFund = Math.max(0, initialFund - (qtrClient + qtrIva));
        bonusFund = Math.max(0, bonusFund - qtrBonus);
      }

      // Al terminar el plazo comprometido, el bono se integra al fondo principal
      if (m === contribMonths && bonusFund > 0) {
        committedFund += bonusFund;
        bonusFund = 0;
      }

      if (collectDetails) {
        totalMgmt += mgmtClient + mgmtBonus;
        totalQtr += qtrClient + qtrBonus;
        totalUdi += udiFee;
        totalIva += mgmtIva + udiIva + qtrIva;
        totalFeesToday +=
          (mgmtClient + mgmtBonus + qtrClient + qtrBonus + udiFee + mgmtIva + udiIva + qtrIva) /
          infDeflator;
      }

      const currentTotal = initialFund + committedFund + bonusFund;
      if (m === contribMonths) {
        atContribEnd = currentTotal;
      }
      if (m % 12 === 0) {
        yearlyBalances.push(currentTotal);
      }
    }

    // Estimación del valor capitalizado del bono al final del horizonte
    const bonusGrowthYears = Math.max(0, totalHorizonYrs - 0.5);
    const bonusValueAtEnd =
      initialBonusGrant > 0
        ? initialBonusGrant *
          Math.pow(1 + Math.max(0.03, Math.min(0.09, inf + 0.05) - 0.025), bonusGrowthYears)
        : 0;

    return {
      finalBalance: initialFund + committedFund + bonusFund,
      atContribEnd,
      yearlyBalances,
      totalMgmt,
      totalQtr,
      totalUdi,
      totalIva,
      lifeFee,
      totalFeesToday,
      bonusValueAtEnd,
    };
  };

  // Correr escenarios Low, Mid, High y Camino B (continuar aportando todo el horizonte)
  const simLow = runMonthlyPlan(returnLowPct, effectiveContributionYears, horizonYears, false);
  const simMid = runMonthlyPlan(
    input.annualNominalReturn,
    effectiveContributionYears,
    horizonYears,
    true
  );
  const simHigh = runMonthlyPlan(returnHighPct, effectiveContributionYears, horizonYears, false);
  const simContLow = runMonthlyPlan(returnLowPct, horizonYears, horizonYears, false);
  const simContHigh = runMonthlyPlan(returnHighPct, horizonYears, horizonYears, false);
  const simExtra5Low = runMonthlyPlan(returnLowPct, effectiveContributionYears, horizonYears + 5, false);
  const simExtra5High = runMonthlyPlan(returnHighPct, effectiveContributionYears, horizonYears + 5, false);

  // Construir tabla anual y cálculo de aportaciones (deflactadas mes a mes) / deducciones fiscales
  let cumContrib = input.initialCapital;
  let cumContribToday = input.initialCapital;
  let cumTaxSavings = 0;
  let firstYearDeductibleAmount = 0;
  let firstYearTaxReturn = 0;
  const monthsPerPeriodCalc = Math.round(12 / periodsPerYear);

  const yearlyRows: PprYearRow[] = [
    {
      year: 0,
      age: input.currentAge,
      annualContribution: input.initialCapital,
      cumulativeContribution: input.initialCapital,
      nominalBalance: input.initialCapital,
      nominalBalanceLow: input.initialCapital,
      nominalBalanceHigh: input.initialCapital,
      realBalanceToday: input.initialCapital,
      cumulativeTaxSavings: 0,
    },
  ];

  for (let yr = 1; yr <= horizonYears; yr++) {
    const infFactorYr = Math.pow(1 + inf, yr - 1);
    const isContributing = yr <= effectiveContributionYears && input.strategyMode !== 'solo_capital';
    let annualContrib = 0;
    if (isContributing) {
      for (let mInYr = 0; mInYr < 12; mInYr++) {
        if (mInYr % monthsPerPeriodCalc === 0) {
          const dep = input.periodicContribution * (input.growWithInflation ? infFactorYr : 1);
          const monthAbs = (yr - 1) * 12 + mInYr;
          annualContrib += dep;
          cumContribToday += dep / Math.pow(1 + inf, monthAbs / 12);
        }
      }
    }
    cumContrib += annualContrib;

    let deductibleThisYear = 0;
    let taxReturnThisYear = 0;
    const umaAnnualYr = PARAMS_2026.umaAnnual * infFactorYr;

    if (input.fiscalRegime === 'art151' && annualContrib > 0) {
      const cap10Pct = input.annualGrossIncome * infFactorYr * 0.1;
      const cap5Uma = umaAnnualYr * PARAMS_2026.art151MaxUmasAnnual;
      deductibleThisYear = Math.min(annualContrib, cap10Pct, cap5Uma);
      taxReturnThisYear = deductibleThisYear * (input.marginalIsrRate / 100);
    } else if (input.fiscalRegime === 'art185' && annualContrib > 0) {
      deductibleThisYear = Math.min(annualContrib, PARAMS_2026.art185MaxAnnualMxn);
      taxReturnThisYear = deductibleThisYear * (input.marginalIsrRate / 100);
    }

    if (yr === 1) {
      firstYearDeductibleAmount = deductibleThisYear;
      firstYearTaxReturn = taxReturnThisYear;
    }
    cumTaxSavings += taxReturnThisYear;

    const midBal = simMid.yearlyBalances[yr] ?? simMid.finalBalance;
    const lowBal = simLow.yearlyBalances[yr] ?? simLow.finalBalance;
    const highBal = simHigh.yearlyBalances[yr] ?? simHigh.finalBalance;

    yearlyRows.push({
      year: yr,
      age: input.currentAge + yr,
      annualContribution: annualContrib,
      cumulativeContribution: cumContrib,
      nominalBalance: midBal,
      nominalBalanceLow: lowBal,
      nominalBalanceHigh: highBal,
      realBalanceToday: midBal / Math.pow(1 + inf, yr),
      cumulativeTaxSavings: cumTaxSavings,
    });
  }

  const totalInfFactor = Math.pow(1 + inf, horizonYears);
  const contribEndInfFactor = Math.pow(1 + inf, effectiveContributionYears);

  const finalNominalBalance = simMid.finalBalance;
  const finalNominalLow = simLow.finalBalance;
  const finalNominalHigh = simHigh.finalBalance;
  const finalRealBalanceToday = finalNominalBalance / totalInfFactor;
  const finalRealLow = finalNominalLow / totalInfFactor;
  const finalRealHigh = finalNominalHigh / totalInfFactor;

  const atContribEndNominalLow = simLow.atContribEnd;
  const atContribEndNominalHigh = simHigh.atContribEnd;
  const atContribEndRealLow = simLow.atContribEnd / contribEndInfFactor;
  const atContribEndRealHigh = simHigh.atContribEnd / contribEndInfFactor;

  const continueAllNominalLow = simContLow.finalBalance;
  const continueAllNominalHigh = simContHigh.finalBalance;
  const continueAllRealLow = continueAllNominalLow / totalInfFactor;
  const continueAllRealHigh = continueAllNominalHigh / totalInfFactor;

  const extra5InfFactor = Math.pow(1 + inf, horizonYears + 5);
  const extra5YearsNominalLow = simExtra5Low.finalBalance;
  const extra5YearsNominalHigh = simExtra5High.finalBalance;
  const extra5YearsRealLow = extra5YearsNominalLow / extra5InfFactor;
  const extra5YearsRealHigh = extra5YearsNominalHigh / extra5InfFactor;

  const totalInterestGenerated = Math.max(0, finalNominalBalance - cumContrib);
  const growthMultiple = cumContrib > 0 ? finalNominalBalance / cumContrib : 0;
  const growthMultipleLow = cumContrib > 0 ? finalNominalLow / cumContrib : 0;
  const growthMultipleHigh = cumContrib > 0 ? finalNominalHigh / cumContrib : 0;

  // Proporción conservadora sobre escenario bajo (para no sobrestimar el crecimiento)
  const pocketSharePct =
    finalNominalLow > 0 ? Math.min(100, (cumContrib / finalNominalLow) * 100) : 100;
  const growthSharePct = Math.max(0, 100 - pocketSharePct);

  // Desglose transparente de Bono y Cargos del Plan
  const totalGrossFees =
    simMid.totalMgmt + simMid.totalQtr + simMid.totalUdi + simMid.totalIva + simMid.lifeFee;
  const netCostAfterBonus = totalGrossFees - simMid.bonusValueAtEnd;
  const effectiveAnnualFeeDragPct =
    input.strategyMode === 'solo_capital'
      ? 1.2
      : Number((input.fiscalRegime === 'art151' ? 2.15 : 1.72).toFixed(2));
  const fees: PprFeeBreakdown = {
    bonusRatePct,
    initialBonusGrant,
    bonusValueAtEnd: simMid.bonusValueAtEnd,
    totalManagementFees: simMid.totalMgmt,
    totalQuarterlyAdminFees: simMid.totalQtr,
    totalUdiFixedFees: simMid.totalUdi,
    totalIvaOnFees: simMid.totalIva,
    lifeInsuranceFee: simMid.lifeFee,
    totalGrossFees,
    netCostAfterBonus,
    effectiveAnnualFeeDragPct,
    netEffectiveReturnLowPct: Math.max(1, Number((returnLowPct - effectiveAnnualFeeDragPct).toFixed(2))),
    netEffectiveReturnHighPct: Math.max(1, Number((returnHighPct - effectiveAnnualFeeDragPct).toFixed(2))),
    avgMonthlyFeeTodayPesos: simMid.totalFeesToday / (horizonYears * 12),
  };

  // Renta vitalicia / retiro programado ilustrativo (25 años hombre, 27 años mujer, 2% real)
  const payoutYears = input.gender === 'mujer' ? 27 : 25;
  const pvFactor = annuityPresentValueFactor(2.0, payoutYears);
  const monthlyAnnuityTodayPesos = finalRealBalanceToday / pvFactor;
  const monthlyAnnuityTodayLow = finalRealLow / pvFactor;
  const monthlyAnnuityTodayHigh = finalRealHigh / pvFactor;
  const monthlyAnnuityNominal = monthlyAnnuityTodayPesos * totalInfFactor;

  // Costo de posponer 1, 2, 3 y 5 años (medido a la misma edad meta usando el mismo motor con cargos)
  const delayComparison: PprDelayRow[] = [1, 2, 3, 5]
    .filter((d) => horizonYears > d + 1)
    .map((d) => {
      const delHorizon = horizonYears - d;
      const delContrib = Math.min(delHorizon, effectiveContributionYears);
      const delLow = runMonthlyPlan(returnLowPct, delContrib, delHorizon, false).finalBalance;
      const delHigh = runMonthlyPlan(returnHighPct, delContrib, delHorizon, false).finalBalance;
      const lostNominalLow = Math.max(0, finalNominalLow - delLow);
      const lostNominalHigh = Math.max(0, finalNominalHigh - delHigh);
      return {
        delayYears: d,
        lostNominalLow,
        lostNominalHigh,
        lostRealTodayLow: lostNominalLow / totalInfFactor,
        lostRealTodayHigh: lostNominalHigh / totalInfFactor,
      };
    });

  let costOfDelay5YearsLoss = 0;
  let costOfDelay5YearsExtraMonthly = 0;
  if (horizonYears > 6) {
    const delMid = runMonthlyPlan(
      input.annualNominalReturn,
      Math.min(horizonYears - 5, effectiveContributionYears),
      horizonYears - 5,
      false
    ).finalBalance;
    costOfDelay5YearsLoss = Math.max(0, finalNominalBalance - delMid);

    const rMo = Math.pow(1 + input.annualNominalReturn / 100, 1 / 12) - 1;
    const mShort = (horizonYears - 5) * 12;
    const mFull = horizonYears * 12;
    if (rMo > 0 && input.strategyMode !== 'solo_capital') {
      const reqShort = (finalNominalBalance * rMo) / (Math.pow(1 + rMo, mShort) - 1);
      const reqFull = (finalNominalBalance * rMo) / (Math.pow(1 + rMo, mFull) - 1);
      costOfDelay5YearsExtraMonthly = Math.max(0, reqShort - reqFull);
    }
  }

  let fiscalHeadline = '';
  let fiscalLegalNote = '';
  if (input.fiscalRegime === 'art151') {
    fiscalHeadline = 'Deducible de impuestos hoy + exento a los 65 años';
    fiscalLegalNote =
      'Art. 151 frac. V LISR: Deduce hasta el 10% de tu ingreso anual (topado a 5 UMAs anuales: $214,091 en 2026). Al llegar a los 65 años, el retiro está exento hasta 90 UMAs anuales en una sola exhibición o 15 UMAs diarias en renta.';
  } else if (input.fiscalRegime === 'art93') {
    fiscalHeadline = 'No deducible hoy · 100% exento de ISR al cumplir 60 años';
    fiscalLegalNote =
      'Art. 93 frac. XXI LISR: Ideal si no necesitas deducir hoy o ya topaste deducciones. Los rendimientos quedan exentos de ISR al cumplir 60 años de edad y al menos 5 años de permanencia en el plan.';
  } else {
    fiscalHeadline = 'Estímulo fiscal adicional hasta $152,000 anuales';
    fiscalLegalNote =
      'Art. 185 LISR: Permite deducir hasta $152,000 adicionales al año de forma independiente al tope del Art. 151. El impuesto se difiere hasta el momento del retiro.';
  }

  return {
    horizonYears,
    effectiveContributionYears,
    contribEndAge,
    returnLowPct,
    returnHighPct,
    finalNominalBalance,
    finalNominalLow,
    finalNominalHigh,
    finalRealBalanceToday,
    finalRealLow,
    finalRealHigh,
    atContribEndNominalLow,
    atContribEndNominalHigh,
    atContribEndRealLow,
    atContribEndRealHigh,
    continueAllNominalLow,
    continueAllNominalHigh,
    continueAllRealLow,
    continueAllRealHigh,
    extra5YearsNominalLow,
    extra5YearsNominalHigh,
    extra5YearsRealLow,
    extra5YearsRealHigh,
    totalContributedNominal: cumContrib,
    totalContributedTodayPesos: cumContribToday,
    pocketSharePct,
    growthSharePct,
    totalInterestGenerated,
    growthMultiple,
    growthMultipleLow,
    growthMultipleHigh,
    monthlyAnnuityNominal,
    monthlyAnnuityTodayPesos,
    monthlyAnnuityTodayLow,
    monthlyAnnuityTodayHigh,
    fees,
    firstYearDeductibleAmount,
    firstYearTaxReturn,
    totalTaxSavingsNominal: cumTaxSavings,
    fiscalHeadline,
    fiscalLegalNote,
    delayComparison,
    costOfDelay5YearsLoss,
    costOfDelay5YearsExtraMonthly,
    yearlyRows,
  };
}

// Formateadores mexicanos limpios
export function formatMXN(value: number): string {
  if (!Number.isFinite(value)) return '$0';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatMXNExact(value: number): string {
  if (!Number.isFinite(value)) return '$0.00';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCompactMXN(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }
  return formatMXN(value);
}
