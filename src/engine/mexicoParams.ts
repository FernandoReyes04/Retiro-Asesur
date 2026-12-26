export interface AforeOption {
  id: string;
  name: string;
  commission: number; // % anual 2026 (CONSAR)
  suggestedRealReturn: number; // % real anual histórico referencia
}

export const PARAMS_2026 = {
  year: 2026,
  umaDaily: 117.31,
  umaMonthly: 117.31 * 30.4, // 3,566.224
  umaAnnual: 117.31 * 365, // 42,818.15
  tope25UmaDaily: 117.31 * 25, // 2,932.75
  tope1385UmaDaily: 117.31 * 13.85, // 1,624.74 (referencia DOF 21/10/2026)
  pmgMonthly2026: 10636.54, // Pensión Mínima Garantizada Ley 73 vigente 2026
  salarioMinimoDaily2026: 315.04,
  udi2026: 8.849589, // UDI Banxico referencia 2026
  defaultInflation: 4.0,
  defaultSmGrowth: 7.5,
  isrExemptDailyUma: 15, // Art. 93 frac. IV LISR: 15 UMAs diarias exentas en pensiones
  art151MaxUmasAnnual: 5, // 5 UMAs anuales tope deducción PPR
  art185MaxAnnualMxn: 152000, // Tope estímulo fiscal Art. 185 LISR
  fondoBienestarTopeMensual2026: 18480, // Referencia salario promedio IMSS 2026
};

export const AFORE_LIST: AforeOption[] = [
  { id: 'profuturo', name: 'Profuturo', commission: 0.54, suggestedRealReturn: 5.1 },
  { id: 'sura', name: 'SURA', commission: 0.54, suggestedRealReturn: 4.9 },
  { id: 'xxi-banorte', name: 'XXI Banorte', commission: 0.54, suggestedRealReturn: 4.5 },
  { id: 'citibanamex', name: 'Citibanamex', commission: 0.54, suggestedRealReturn: 4.4 },
  { id: 'pensionissste', name: 'PENSIONISSSTE', commission: 0.52, suggestedRealReturn: 4.4 },
  { id: 'coppel', name: 'Coppel', commission: 0.55, suggestedRealReturn: 4.3 },
  { id: 'azteca', name: 'Azteca', commission: 0.55, suggestedRealReturn: 4.3 },
  { id: 'principal', name: 'Principal', commission: 0.54, suggestedRealReturn: 4.2 },
  { id: 'inbursa', name: 'Inbursa', commission: 0.54, suggestedRealReturn: 4.1 },
  { id: 'invercap', name: 'Invercap', commission: 0.55, suggestedRealReturn: 4.0 },
];

// Cuotas graduales Modalidad 40 (Reforma 2020 LSS)
export function getM40RateByYear(year: number): number {
  if (year <= 2022) return 0.10075;
  if (year === 2023) return 0.11166;
  if (year === 2024) return 0.12256;
  if (year === 2025) return 0.13347;
  if (year === 2026) return 0.14438;
  if (year === 2027) return 0.15553;
  if (year === 2028) return 0.16668;
  if (year === 2029) return 0.17783;
  return 0.188; // 2030 en adelante
}

// Semanas mínimas requeridas Ley 97 (Reforma 2020: +25 cada año hasta 1,000 en 2031)
export function getLey97MinWeeks(retirementYear: number): number {
  if (retirementYear <= 2021) return 750;
  if (retirementYear >= 2031) return 1000;
  return 750 + (retirementYear - 2021) * 25;
}

// Factor por edad de retiro Ley 73 (Cesantía 60-64 / Vejez 65+)
export function getLey73AgeFactor(age: number): number {
  if (age < 60) return 0;
  if (age === 60) return 0.75;
  if (age === 61) return 0.8;
  if (age === 62) return 0.85;
  if (age === 63) return 0.9;
  if (age === 64) return 0.95;
  return 1.0;
}

// Tabla Oficial Artículo 167 LSS 1973 (Grupo salarial en veces UMA)
export interface Art167Bracket {
  minUma: number;
  maxUma: number;
  cuantiaBasica: number; // %
  incrementoAnual: number; // %
  label: string;
}

export const ART_167_TABLE: Art167Bracket[] = [
  { minUma: 0.0, maxUma: 1.0, cuantiaBasica: 80.0, incrementoAnual: 0.563, label: 'Hasta 1.00 UMA' },
  { minUma: 1.0001, maxUma: 1.25, cuantiaBasica: 77.11, incrementoAnual: 0.814, label: '1.01 a 1.25 UMAs' },
  { minUma: 1.2501, maxUma: 1.5, cuantiaBasica: 58.18, incrementoAnual: 1.178, label: '1.26 a 1.50 UMAs' },
  { minUma: 1.5001, maxUma: 1.75, cuantiaBasica: 49.23, incrementoAnual: 1.43, label: '1.51 a 1.75 UMAs' },
  { minUma: 1.7501, maxUma: 2.0, cuantiaBasica: 42.67, incrementoAnual: 1.615, label: '1.76 a 2.00 UMAs' },
  { minUma: 2.0001, maxUma: 2.25, cuantiaBasica: 37.65, incrementoAnual: 1.756, label: '2.01 a 2.25 UMAs' },
  { minUma: 2.2501, maxUma: 2.5, cuantiaBasica: 33.68, incrementoAnual: 1.868, label: '2.26 a 2.50 UMAs' },
  { minUma: 2.5001, maxUma: 2.75, cuantiaBasica: 30.48, incrementoAnual: 1.958, label: '2.51 a 2.75 UMAs' },
  { minUma: 2.7501, maxUma: 3.0, cuantiaBasica: 27.83, incrementoAnual: 2.033, label: '2.76 a 3.00 UMAs' },
  { minUma: 3.0001, maxUma: 3.25, cuantiaBasica: 25.6, incrementoAnual: 2.096, label: '3.01 a 3.25 UMAs' },
  { minUma: 3.2501, maxUma: 3.5, cuantiaBasica: 23.7, incrementoAnual: 2.149, label: '3.26 a 3.50 UMAs' },
  { minUma: 3.5001, maxUma: 3.75, cuantiaBasica: 22.07, incrementoAnual: 2.195, label: '3.51 a 3.75 UMAs' },
  { minUma: 3.7501, maxUma: 4.0, cuantiaBasica: 20.65, incrementoAnual: 2.235, label: '3.76 a 4.00 UMAs' },
  { minUma: 4.0001, maxUma: 4.25, cuantiaBasica: 19.39, incrementoAnual: 2.271, label: '4.01 a 4.25 UMAs' },
  { minUma: 4.2501, maxUma: 4.5, cuantiaBasica: 18.29, incrementoAnual: 2.302, label: '4.26 a 4.50 UMAs' },
  { minUma: 4.5001, maxUma: 4.75, cuantiaBasica: 17.3, incrementoAnual: 2.33, label: '4.51 a 4.75 UMAs' },
  { minUma: 4.7501, maxUma: 5.0, cuantiaBasica: 16.41, incrementoAnual: 2.355, label: '4.76 a 5.00 UMAs' },
  { minUma: 5.0001, maxUma: 5.25, cuantiaBasica: 15.61, incrementoAnual: 2.377, label: '5.01 a 5.25 UMAs' },
  { minUma: 5.2501, maxUma: 5.5, cuantiaBasica: 14.88, incrementoAnual: 2.398, label: '5.26 a 5.50 UMAs' },
  { minUma: 5.5001, maxUma: 5.75, cuantiaBasica: 14.22, incrementoAnual: 2.416, label: '5.51 a 5.75 UMAs' },
  { minUma: 5.7501, maxUma: 6.0, cuantiaBasica: 13.62, incrementoAnual: 2.433, label: '5.76 a 6.00 UMAs' },
  { minUma: 6.0001, maxUma: 999, cuantiaBasica: 13.0, incrementoAnual: 2.45, label: 'Más de 6.00 UMAs' },
];

export function lookupArt167(umaMultiple: number): Art167Bracket {
  const clamped = Math.max(0, umaMultiple);
  for (const b of ART_167_TABLE) {
    if (clamped <= b.maxUma) return b;
  }
  return ART_167_TABLE[ART_167_TABLE.length - 1];
}

// Tasa de aportación patronal + trabajador + retiro (RCV Ley 97, Reforma 2020)
// Incluye: Retiro 2% + Trabajador 1.125% + Patronal CEAV gradual (2023-2030)
export function getLey97TotalRcvRate(year: number, sbcInUmas: number): number {
  const baseFixed = 0.02 + 0.01125; // Retiro (2%) + Trabajador CEAV (1.125%)
  const progress = Math.max(0, Math.min(1, (year - 2022) / 8)); // 0 in 2022, 1 in 2030+

  // Tasa patronal CEAV 2022 = 3.150%, meta 2030 según rango en UMAs:
  let target2030Patron = 0.11875;
  if (sbcInUmas <= 1.0) target2030Patron = 0.0315;
  else if (sbcInUmas <= 1.5) target2030Patron = 0.04202;
  else if (sbcInUmas <= 2.0) target2030Patron = 0.06552;
  else if (sbcInUmas <= 2.5) target2030Patron = 0.07962;
  else if (sbcInUmas <= 3.0) target2030Patron = 0.08902;
  else if (sbcInUmas <= 3.5) target2030Patron = 0.09573;
  else if (sbcInUmas <= 4.0) target2030Patron = 0.10077;
  else target2030Patron = 0.11875;

  const currentPatron = 0.0315 + (target2030Patron - 0.0315) * progress;
  return baseFixed + currentPatron;
}

// Estimación simplificada de ISR mensual sobre el excedente de 15 UMAs diarias (Art. 96 LISR)
export function estimatePensionMonthlyISR(monthlyPension: number, umaDaily: number): number {
  const exemptMonthly = umaDaily * PARAMS_2026.isrExemptDailyUma * 30.4;
  const taxable = Math.max(0, monthlyPension - exemptMonthly);
  if (taxable <= 0) return 0;

  // Tarifa progresiva mensual aproximada LISR 2026
  const brackets = [
    { limit: 0.01, fixed: 0, rate: 0.0192 },
    { limit: 746.05, fixed: 14.32, rate: 0.064 },
    { limit: 6332.06, fixed: 371.83, rate: 0.1088 },
    { limit: 11128.02, fixed: 893.63, rate: 0.16 },
    { limit: 12935.83, fixed: 1182.88, rate: 0.1792 },
    { limit: 15487.72, fixed: 1640.18, rate: 0.2136 },
    { limit: 31236.5, fixed: 5004.12, rate: 0.2352 },
    { limit: 49233.01, fixed: 9236.89, rate: 0.3 },
    { limit: 93993.91, fixed: 22665.17, rate: 0.32 },
    { limit: 125325.21, fixed: 32691.18, rate: 0.34 },
    { limit: 375975.62, fixed: 117912.32, rate: 0.35 },
  ];

  let chosen = brackets[0];
  for (const b of brackets) {
    if (taxable >= b.limit) chosen = b;
  }
  return chosen.fixed + (taxable - chosen.limit) * chosen.rate;
}
