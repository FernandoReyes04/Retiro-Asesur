import React, { useState } from 'react';
import { CheckCircle2, Shield, FileText, Scale, X, MessageCircle } from 'lucide-react';

type LegalDocId = 'privacidad' | 'terminos' | 'deslinde';

interface LegalFooterProps {
  advisorName: string;
}

const LEGAL_DOCS: Record<
  LegalDocId,
  { title: string; subtitle: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacidad: {
    title: 'Aviso de Privacidad Integral',
    subtitle: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)',
    sections: [
      {
        heading: '1. Cero recolección automática en el simulador',
        body: 'El simulador interactivo de retiro opera 100% de forma local en tu navegador. Los montos, edades, salarios o parámetros que captures no se envían, almacenan ni comparten en ningún servidor externo, base de datos ni cookie de rastreo.',
      },
      {
        heading: '2. Datos proporcionados voluntariamente por WhatsApp',
        body: 'Únicamente cuando decides iniciar conversación voluntariamente vía WhatsApp con Gerardo Reyes (Asesur), los datos que decidas compartir serán utilizados exclusivamente para brindarte orientación personalizada sobre planeación de retiro, AFORE o Planes Personales de Retiro (PPR), elaborar cotizaciones formales y dar seguimiento a tu solicitud.',
      },
      {
        heading: '3. Protección y confidencialidad',
        body: 'Tu información es tratada con estricta confidencialidad y nunca será vendida, cedida ni transferida a terceros ajenos al proceso de cotización o emisión formal que tú autorices expresamente con la institución aseguradora o financiera correspondiente.',
      },
      {
        heading: '4. Derechos ARCO y revocación',
        body: 'En cualquier momento puedes ejercer tus derechos de Acceso, Rectificación, Cancelación u Oposición (ARCO), así como revocar tu consentimiento de contacto, enviando un mensaje directo al WhatsApp oficial de atención (981 132 8190).',
      },
    ],
  },
  terminos: {
    title: 'Términos de Uso y Condiciones',
    subtitle: 'Portal informativo y simulador educativo Asesur · Gerardo Reyes',
    sections: [
      {
        heading: '1. Carácter estrictamente informativo y educativo',
        body: 'El contenido de este blog, las guías explicativas y los resultados arrojados por el simulador tienen fines exclusivamente informativos y de educación financiera. No constituyen una oferta vinculante, contrato de seguro, póliza emitida, resolución oficial de pensión ni asesoría fiscal o contable definitiva.',
      },
      {
        heading: '2. Naturaleza de las proyecciones y rangos',
        body: 'Los rendimientos mostrados son supuestos ilustrativos basados en referencias históricas de largo plazo. Los mercados financieros presentan volatilidad (incluidos periodos negativos); rendimientos pasados no garantizan rendimientos futuros. Los valores definitivos dependerán del comportamiento real del mercado, la inflación, la UDI y las condiciones particulares del contrato que en su caso se suscriba.',
      },
      {
        heading: '3. Marco fiscal y normativo',
        body: 'Las referencias a la Ley del Seguro Social (Ley 97), comisiones CONSAR 2026, UMA 2026 y Ley del ISR (Arts. 93, 151 y 185) reflejan el marco vigente a la fecha de actualización y están sujetas a reformas legislativas o criterios de la autoridad fiscal (SAT) o de seguridad social (IMSS). Se recomienda validar la situación fiscal particular con un contador público.',
      },
      {
        heading: '4. Limitación de responsabilidad del asesor',
        body: 'Gerardo Reyes y Asesur no asumen responsabilidad por decisiones financieras, fiscales o patrimoniales tomadas únicamente con base en las simulaciones de este portal sin haber realizado previamente una sesión formal de diagnóstico y la revisión de las condiciones generales oficiales de la institución emisora.',
      },
    ],
  },
  deslinde: {
    title: 'Deslinde Institucional y Derechos de Autor',
    subtitle: 'Propiedad intelectual e independencia operativa',
    sections: [
      {
        heading: '1. Independencia frente a organismos públicos y marcas',
        body: 'Este portal es una herramienta independiente de asesoría patrimonial operada por Gerardo Reyes (Asesur). No representa ni forma parte oficial del IMSS, CONSAR, SAT ni del Gobierno Federal. Las marcas, nombres de AFOREs o instituciones mencionadas pertenecen a sus respectivos titulares y se citan únicamente con fines informativos.',
      },
      {
        heading: '2. Propiedad intelectual',
        body: 'El diseño, estructura, textos explicativos y código de este portal están protegidos por la legislación vigente en materia de derechos de autor. Queda prohibida su reproducción comercial no autorizada o su alteración con fines engañosos.',
      },
      {
        heading: '3. Uso autorizado de reportes PDF',
        body: 'El usuario puede imprimir o guardar en PDF sus simulaciones exclusivamente para uso personal y análisis conjunto con su asesor.',
      },
    ],
  },
};

export const LegalFooter: React.FC<LegalFooterProps> = ({ advisorName }) => {
  const [openDoc, setOpenDoc] = useState<LegalDocId | null>(null);
  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="border-t border-slate-200/80 bg-white mt-auto">
        <div className="max-w-7xl 2xl:max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
          {/* Top Row: Brand Disclaimer + Advisor Contact */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
            <div className="space-y-1.5 max-w-2xl">
              <p className="font-bold text-[#0B192C] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                ASESUR · Blog de Retiro y Simulador Patrimonial
              </p>
              <p className="leading-relaxed">
                Las proyecciones son estimaciones ilustrativas basadas en la Ley del Seguro Social
                1997, Reforma de Pensiones 2020, comisiones CONSAR 2026, UMA 2026 ($117.31) y Ley
                del ISR (Arts. 93, 151 y 185). No constituyen resolución oficial del IMSS, asesoría
                fiscal definitiva ni rendimiento garantizado.
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-xs font-semibold text-[#0B192C]">
                Asesor: <span className="text-[#C9963B]">{advisorName}</span>
              </div>
              <a
                href={`https://wa.me/529811328190?text=${encodeURIComponent(
                  `Hola ${advisorName}, te escribo desde el portal de Asesur Retiro.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                981 132 8190
              </a>
            </div>
          </div>

          {/* Bottom Legal Bar: Policies, Terms, Rights */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-slate-500">
            <p className="text-slate-400">
              © {currentYear} Asesur · {advisorName}. Todos los derechos reservados. Simulación 100%
              privada en tu navegador.
            </p>

            <div className="no-print flex flex-wrap items-center gap-x-4 gap-y-1.5 font-semibold">
              <button
                type="button"
                onClick={() => setOpenDoc('privacidad')}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0B192C] transition-colors cursor-pointer"
              >
                <Shield className="w-3 h-3 text-[#0F766E]" />
                Aviso de Privacidad
              </button>
              <button
                type="button"
                onClick={() => setOpenDoc('terminos')}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0B192C] transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3 text-[#C9963B]" />
                Términos y Deslinde Legal
              </button>
              <button
                type="button"
                onClick={() => setOpenDoc('deslinde')}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0B192C] transition-colors cursor-pointer"
              >
                <Scale className="w-3 h-3 text-slate-500" />
                Derechos e Independencia
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Document Modal */}
      {openDoc && (
        <div
          className="fixed inset-0 z-50 bg-[#0B192C]/60 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          onClick={() => setOpenDoc(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-xl space-y-4 border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C9963B]">
                  Asesur · {advisorName}
                </p>
                <h3 className="font-display text-2xl text-[#0B192C] mt-0.5">
                  {LEGAL_DOCS[openDoc].title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{LEGAL_DOCS[openDoc].subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                aria-label="Cerrar documento legal"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {LEGAL_DOCS[openDoc].sections.map((sec, i) => (
                <div key={i} className="space-y-1">
                  <h4 className="font-bold text-[#0B192C]">{sec.heading}</h4>
                  <p>{sec.body}</p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                className="px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-[#162b47] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
