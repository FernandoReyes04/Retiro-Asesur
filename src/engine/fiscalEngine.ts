import { PARAMS_2026 } from './mexicoParams';

// ============================================================================
// TARIFA ANUAL ISR 2026 — ARTÍCULO 152 LISR (ANEXO 8 RMF 2026)
// ============================================================================

export interface IsrAnnualBracket {
  lowerLimit: number;
  upperLimit: number;
  fixedFee: number;
  marginalRate: number; // %
}

export const ISR_ANNUAL_TABLE_2026: IsrAnnualBracket[] = [
  { lowerLimit: 0.01, upperLimit: 10135.11, fixedFee: 0.0, marginalRate: 1.92 },
  { lowerLimit: 10135.12, upperLimit: 86022.11, fixedFee: 194.59, marginalRate: 6.4 },
  { lowerLimit: 86022.12, upperLimit: 151176.19, fixedFee: 5051.37, marginalRate: 10.88 },
  { lowerLimit: 151176.2, upperLimit: 175735.66, fixedFee: 12140.13, marginalRate: 16.0 },
  { lowerLimit: 175735.67, upperLimit: 210403.69, fixedFee: 16069.64, marginalRate: 17.92 },
  { lowerLimit: 210403.7, upperLimit: 424353.97, fixedFee: 22282.14, marginalRate: 21.36 },
  { lowerLimit: 424353.98, upperLimit: 668840.14, fixedFee: 67981.92, marginalRate: 23.52 },
  { lowerLimit: 668840.15, upperLimit: 1276925.98, fixedFee: 125485.07, marginalRate: 30.0 },
  { lowerLimit: 1276925.99, upperLimit: 1702567.97, fixedFee: 307910.81, marginalRate: 32.0 },
  { lowerLimit: 1702567.98, upperLimit: 5107703.92, fixedFee: 444116.23, marginalRate: 34.0 },
  { lowerLimit: 5107703.93, upperLimit: Infinity, fixedFee: 1601862.46, marginalRate: 35.0 },
];

export const COLEGIATURA_CAPS_2026 = [
  { id: 'preescolar', label: 'Preescolar', cap: 14200 },
  { id: 'primaria', label: 'Primaria', cap: 12900 },
  { id: 'secundaria', label: 'Secundaria', cap: 19900 },
  { id: 'tecnico', label: 'Prof. Técnico', cap: 17100 },
  { id: 'bachillerato', label: 'Bachillerato', cap: 24500 },
] as const;

export type TaxRegimeType = 'sueldos' | 'actividad_empresarial' | 'arrendamiento';

export interface FiscalInput {
  clientName: string;
  regime: TaxRegimeType;
  annualGrossIncome: number; // Ingreso bruto anual acumulable
  businessExpenses: number; // Solo para actividad empresarial (o 35% deducción ciega en arrendamiento)
  useBlindDeductionArrendamiento: boolean;
  // Estrategia Asesur (PPR + GMM)
  gmmAnnualPremium: number; // Seguro de Gastos Médicos Mayores (Art. 151 frac. VI - D07)
  pprArt151Annual: number; // PPR Deducible (Art. 151 frac. V - D06)
  art185Annual: number; // Cuenta Especial para el Ahorro (Art. 185)
  // Otras deducciones personales
  medicalDentalAnnual: number; // Honorarios médicos/dentales/hospitalarios (D01)
  mortgageRealInterestAnnual: number; // Intereses reales hipoteca (D05)
  colegiaturasAnnual: number; // Estímulo colegiaturas (D10 - tope independiente)
  // Proyección patrimonial reinvirtiendo la devolución del SAT
  reinvestHorizonYears: number; // 10 - 30 años
  reinvestReturnPct: number; // % nominal anual (e.g. 9.5%)
}

export interface IsrCalcDetail {
  taxableBase: number;
  isrAnnual: number;
  marginalRate: number;
  effectiveRate: number;
  bracketIndex: number;
}

export interface FiscalResult {
  fiveUmasAnnual: number;
  netTaxableBeforePersonal: number;
  // Topes legales reales
  globalPersonalCap: number; // Menor entre 15% ingreso o 5 UMAs anuales
  pprArt151Cap: number; // Menor entre 10% ingreso o 5 UMAs anuales (INDEPENDIENTE)
  art185Cap: number; // $152,000 anuales (INDEPENDIENTE)
  // Deducciones aplicadas en la estrategia propuesta
  appliedGlobalPersonal: number;
  appliedGmm: number;
  appliedOtherGlobal: number;
  appliedPprArt151: number;
  appliedArt185: number;
  appliedColegiaturas: number;
  totalDeductionsApplied: number;
  // 3 Escenarios: Actual vs Propuesto vs Óptimo Legal
  currentScenario: IsrCalcDetail;
  proposedScenario: IsrCalcDetail;
  optimalScenario: IsrCalcDetail;
  // Ahorros fiscales clave
  annualTaxSavings: number; // Saldo a favor / devolución estimada del SAT
  optimalTaxSavings: number;
  leftOnTableSavings: number; // Lo que aún podría recuperar llegando al óptimo legal
  droppedBracket: boolean;
  // Costo real neto de GMM y PPR (argumento de cierre)
  gmmTaxRefund: number;
  gmmNetCost: number;
  gmmDiscountPct: number;
  pprTaxRefund: number;
  pprNetOutOfPocket: number;
  pprDiscountPct: number;
  // Proyección patrimonial reinvirtiendo devolución anual del SAT
  reinvestFinalCapital: number;
  reinvestTotalTaxRefunds: number;
  reinvestSeries: Array<{
    year: number;
    cumulativeRefunds: number;
    reinvestedCapital: number;
  }>;
}

export function computeAnnualIsr2026(taxableBase: number): IsrCalcDetail {
  const base = Math.max(0, taxableBase);
  if (base <= 0) {
    return {
      taxableBase: 0,
      isrAnnual: 0,
      marginalRate: 0,
      effectiveRate: 0,
      bracketIndex: 0,
    };
  }

  let idx = 0;
  for (let i = 0; i < ISR_ANNUAL_TABLE_2026.length; i++) {
    if (base >= ISR_ANNUAL_TABLE_2026[i].lowerLimit) {
      idx = i;
    }
  }
  const b = ISR_ANNUAL_TABLE_2026[idx];
  const isrAnnual = b.fixedFee + (base - b.lowerLimit) * (b.marginalRate / 100);
  const effectiveRate = (isrAnnual / base) * 100;

  return {
    taxableBase: base,
    isrAnnual,
    marginalRate: b.marginalRate,
    effectiveRate,
    bracketIndex: idx,
  };
}

export function calculateFiscalOptimization(input: FiscalInput): FiscalResult {
  const fiveUmasAnnual = PARAMS_2026.umaAnnual * 5; // $214,090.75 en 2026

  // 1. Base gravable antes de deducciones personales según régimen
  let regimeDeduction = 0;
  if (input.regime === 'actividad_empresarial') {
    regimeDeduction = Math.min(input.annualGrossIncome, Math.max(0, input.businessExpenses));
  } else if (input.regime === 'arrendamiento') {
    regimeDeduction = input.useBlindDeductionArrendamiento
      ? input.annualGrossIncome * 0.35
      : Math.min(input.annualGrossIncome, Math.max(0, input.businessExpenses));
  }

  const netTaxableBeforePersonal = Math.max(0, input.annualGrossIncome - regimeDeduction);

  // 2. Topes legales LISR 2026
  // Tope global (Art. 151 último párrafo): 15% del ingreso total o 5 UMAs anuales
  const globalPersonalCap = Math.min(input.annualGrossIncome * 0.15, fiveUmasAnnual);
  // Tope PPR (Art. 151 frac. V): 10% del ingreso acumulable o 5 UMAs anuales (INDEPENDIENTE)
  const pprArt151Cap = Math.min(netTaxableBeforePersonal * 0.1, fiveUmasAnnual);
  // Tope Art. 185: $152,000 anuales (INDEPENDIENTE)
  const art185Cap = PARAMS_2026.art185MaxAnnualMxn;

  // 3. Deducciones aplicadas en la estrategia propuesta
  const rawOtherGlobal =
    Math.max(0, input.medicalDentalAnnual) + Math.max(0, input.mortgageRealInterestAnnual);
  const rawGmm = Math.max(0, input.gmmAnnualPremium);
  const appliedGlobalPersonal = Math.min(globalPersonalCap, rawGmm + rawOtherGlobal);

  // Priorizar atribución proporcional/marginal del GMM dentro de la bolsa global
  const appliedGmm = Math.min(rawGmm, appliedGlobalPersonal);
  const appliedOtherGlobal = Math.max(0, appliedGlobalPersonal - appliedGmm);

  const appliedPprArt151 = Math.min(pprArt151Cap, Math.max(0, input.pprArt151Annual));
  const appliedArt185 = Math.min(art185Cap, Math.max(0, input.art185Annual));
  const appliedColegiaturas = Math.max(0, input.colegiaturasAnnual);

  const totalDeductionsApplied =
    appliedGlobalPersonal + appliedPprArt151 + appliedArt185 + appliedColegiaturas;

  // 4. Escenario Actual (sin deducciones personales) vs Propuesto vs Óptimo Legal
  const currentScenario = computeAnnualIsr2026(netTaxableBeforePersonal);
  const proposedScenario = computeAnnualIsr2026(
    Math.max(0, netTaxableBeforePersonal - totalDeductionsApplied)
  );

  // Óptimo legal aprovechando el 100% de Bolsa Global + PPR Art. 151 + Colegiaturas actuales
  // (Art. 185 se incluye solo si el usuario lo activó o si quiere comparar óptimo estándar)
  const optimalTotalDeductions =
    globalPersonalCap + pprArt151Cap + appliedColegiaturas + (appliedArt185 > 0 ? art185Cap : 0);
  const optimalScenario = computeAnnualIsr2026(
    Math.max(0, netTaxableBeforePersonal - optimalTotalDeductions)
  );

  const annualTaxSavings = Math.max(0, currentScenario.isrAnnual - proposedScenario.isrAnnual);
  const optimalTaxSavings = Math.max(0, currentScenario.isrAnnual - optimalScenario.isrAnnual);
  const leftOnTableSavings = Math.max(0, optimalTaxSavings - annualTaxSavings);
  const droppedBracket = proposedScenario.bracketIndex < currentScenario.bracketIndex;

  // 5. Costo real neto de GMM y PPR después de la devolución SAT
  // Atribución exacta marginal: cuánto ISR ahorra específicamente el GMM y el PPR
  const isrWithoutGmm = computeAnnualIsr2026(
    Math.max(0, netTaxableBeforePersonal - (totalDeductionsApplied - appliedGmm))
  ).isrAnnual;
  const gmmTaxRefund = Math.max(0, isrWithoutGmm - proposedScenario.isrAnnual);
  const gmmNetCost = Math.max(0, rawGmm - gmmTaxRefund);
  const gmmDiscountPct = rawGmm > 0 ? (gmmTaxRefund / rawGmm) * 100 : 0;

  const totalPprAnd185 = appliedPprArt151 + appliedArt185;
  const isrWithoutPpr = computeAnnualIsr2026(
    Math.max(0, netTaxableBeforePersonal - (totalDeductionsApplied - totalPprAnd185))
  ).isrAnnual;
  const pprTaxRefund = Math.max(0, isrWithoutPpr - proposedScenario.isrAnnual);
  const totalPprRaw = Math.max(0, input.pprArt151Annual) + Math.max(0, input.art185Annual);
  const pprNetOutOfPocket = Math.max(0, totalPprRaw - pprTaxRefund);
  const pprDiscountPct = totalPprRaw > 0 ? (pprTaxRefund / totalPprRaw) * 100 : 0;

  // 6. Proyección patrimonial a N años reinvirtiendo la devolución anual del SAT
  const horizon = Math.max(5, Math.min(35, input.reinvestHorizonYears));
  const r = input.reinvestReturnPct / 100;
  let bal = 0;
  let cumRef = 0;
  const reinvestSeries = [{ year: 0, cumulativeRefunds: 0, reinvestedCapital: 0 }];

  for (let yr = 1; yr <= horizon; yr++) {
    bal = (bal + annualTaxSavings) * (1 + r);
    cumRef += annualTaxSavings;
    reinvestSeries.push({
      year: yr,
      cumulativeRefunds: cumRef,
      reinvestedCapital: bal,
    });
  }

  return {
    fiveUmasAnnual,
    netTaxableBeforePersonal,
    globalPersonalCap,
    pprArt151Cap,
    art185Cap,
    appliedGlobalPersonal,
    appliedGmm,
    appliedOtherGlobal,
    appliedPprArt151,
    appliedArt185,
    appliedColegiaturas,
    totalDeductionsApplied,
    currentScenario,
    proposedScenario,
    optimalScenario,
    annualTaxSavings,
    optimalTaxSavings,
    leftOnTableSavings,
    droppedBracket,
    gmmTaxRefund,
    gmmNetCost,
    gmmDiscountPct,
    pprTaxRefund,
    pprNetOutOfPocket,
    pprDiscountPct,
    reinvestFinalCapital: bal,
    reinvestTotalTaxRefunds: cumRef,
    reinvestSeries,
  };
}
