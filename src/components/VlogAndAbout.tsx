import React, { useState } from 'react';
import {
  Play,
  Clock,
  ArrowRight,
  Award,
  ShieldCheck,
  Users,
  MessageCircle,
  X,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface VlogEpisode {
  id: string;
  tag: string;
  duration: string;
  title: string;
  summary: string;
  keyTakeaways: string[];
  targetTab: 'ley97' | 'ppr';
  ctaLabel: string;
}

const VLOG_EPISODES: VlogEpisode[] = [
  {
    id: 'brecha-ley97',
    tag: 'Episodio 01 · Ley 97',
    duration: '4 min',
    title: '¿Por qué tu AFORE por sí sola suele cubrir menos de la mitad de tu ingreso?',
    summary:
      'Revisamos con números reales cómo impactan las semanas cotizadas, las comisiones CONSAR 2026 y la inflación en tu pensión futura.',
    keyTakeaways: [
      'En 2026 necesitas 875 semanas mínimas (+25 cada año hasta 1,000 en 2031).',
      'Si dejas de cotizar sin cumplir semanas, recibes tu saldo en una exhibición (Negativa de Pensión).',
      'Identificar tu brecha hoy te permite cerrarla con una fracción del esfuerzo mensual.',
    ],
    targetTab: 'ley97',
    ctaLabel: 'Calcular mi brecha AFORE',
  },
  {
    id: 'art151-vs-art93',
    tag: 'Episodio 02 · Estrategia PPR',
    duration: '5 min',
    title: 'Art. 151 vs. Art. 93 vs. Art. 185: cómo elegir el objetivo fiscal correcto',
    summary:
      'Explicación sin tecnicismos de cuándo conviene deducir impuestos cada año y cuándo conviene priorizar liquidez exenta a los 60 años.',
    keyTakeaways: [
      'Art. 151: deducible hoy hasta 10% del ingreso (topado a 5 UMAs = $214,091) con retiro a los 65.',
      'Art. 93: no deducible hoy, 100% exento de ISR al cumplir 60 años y 5 años de permanencia.',
      'Art. 185: estímulo adicional independiente hasta $152,000 anuales.',
    ],
    targetTab: 'ppr',
    ctaLabel: 'Comparar objetivos en el simulador',
  },
  {
    id: 'clausula-3-1',
    tag: 'Episodio 03 · Interés Compuesto',
    duration: '3 min',
    title: 'Aportar 15 o 25 años y dejar que tu capital trabaje solo hasta los 65',
    summary:
      'El poder del tiempo y la Cláusula 3.1: cómo un rango realista de rendimiento multiplica tu dinero incluso cuando ya no aportas mes a mes.',
    keyTakeaways: [
      'Empezar 3 o 5 años antes puede representar millones de diferencia en poder adquisitivo real.',
      'Los mercados tienen años positivos y negativos; por eso proyectamos con rangos realistas.',
      'Puedes terminar de aportar antes y dejar tu capital invertido ($0/mes) hasta tu edad meta.',
    ],
    targetTab: 'ppr',
    ctaLabel: 'Simular dejar crecer mi capital',
  },
];

interface VlogAndAboutProps {
  advisorName: string;
  onSelectTab: (tab: 'ley97' | 'ppr') => void;
}

export const VlogSection: React.FC<{ onSelectTab: (tab: 'ley97' | 'ppr') => void }> = ({
  onSelectTab,
}) => {
  const [activeEpisode, setActiveEpisode] = useState<VlogEpisode | null>(null);

  return (
    <section id="vlog" className="scroll-mt-24 no-print">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#C9963B]">
            <Sparkles className="w-3.5 h-3.5" />
            Vlog · Cápsulas de Retiro
          </span>
          <h2 className="font-display text-2xl sm:text-4xl text-[#0B192C] mt-0.5">
            Aprende en minutos antes de simular
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md">
          Guías rápidas en lenguaje claro para entender tu AFORE, tus beneficios fiscales y cómo
          planear tu retiro sin letras chiquitas.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {VLOG_EPISODES.map((ep) => (
          <article
            key={ep.id}
            className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              {/* Video thumbnail header */}
              <button
                type="button"
                onClick={() => setActiveEpisode(ep)}
                className="w-full text-left relative bg-gradient-to-br from-[#0B192C] via-[#132945] to-[#0F766E] p-5 h-36 flex flex-col justify-between cursor-pointer overflow-hidden"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#E5B869] backdrop-blur-xs">
                    {ep.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-200">
                    <Clock className="w-3 h-3" />
                    {ep.duration}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#C9963B] group-hover:scale-105 transition-transform text-white inline-flex items-center justify-center shadow-md shrink-0">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </span>
                  <span className="text-xs font-semibold text-white/90">
                    Ver cápsula y puntos clave
                  </span>
                </div>
              </button>

              <div className="p-5">
                <h3 className="text-sm sm:text-base font-bold text-[#0B192C] leading-snug">
                  {ep.title}
                </h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{ep.summary}</p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-1 flex items-center justify-between gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveEpisode(ep)}
                className="text-xs font-bold text-[#0B192C] hover:text-[#C9963B] transition-colors cursor-pointer py-2"
              >
                Ver resumen
              </button>
              <button
                type="button"
                onClick={() => onSelectTab(ep.targetTab)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] hover:underline cursor-pointer py-2"
              >
                {ep.ctaLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Episode Reader / Video Modal */}
      {activeEpisode && (
        <div
          className="fixed inset-0 z-50 bg-[#0B192C]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveEpisode(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C9963B]">
                  {activeEpisode.tag} · {activeEpisode.duration}
                </span>
                <h3 className="font-display text-2xl text-[#0B192C] mt-1 leading-tight">
                  {activeEpisode.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveEpisode(null)}
                aria-label="Cerrar cápsula"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {activeEpisode.summary}
            </p>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#0B192C]">Puntos clave de esta cápsula:</p>
              <ul className="space-y-2 text-xs text-slate-700">
                {activeEpisode.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  const tab = activeEpisode.targetTab;
                  setActiveEpisode(null);
                  onSelectTab(tab);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B192C] hover:bg-[#162b47] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                {activeEpisode.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveEpisode(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export const AboutMeSection: React.FC<VlogAndAboutProps> = ({ advisorName, onSelectTab }) => {
  return (
    <section id="sobre-mi" className="scroll-mt-24 no-print">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Avatar & Identity Card */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#0B192C] to-[#1a365d] text-[#E5B869] flex items-center justify-center font-display text-4xl shadow-md border-4 border-amber-50">
              AS
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C9963B]">
              Sobre mí · Asesur
            </span>
            <h2 className="font-display text-3xl text-[#0B192C] mt-1">{advisorName}</h2>
            <p className="text-xs font-semibold text-[#0F766E] mt-1">
              Especialista en Planeación de Retiro (Ley 97 & PPR)
            </p>
          </div>

          {/* Bio & Pillars */}
          <div className="lg:col-span-8 space-y-5">
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Creé este espacio y simulador interactivo con un solo propósito:{' '}
              <strong className="text-[#0B192C]">
                que entiendas tu retiro con números claros, sin promesas irreales ni letras chiquitas
              </strong>
              . Como asesor en <strong>Asesur</strong>, acompaño a profesionistas, empleados y
              emprendedores a diagnosticar su AFORE, aprovechar sus beneficios fiscales legales y
              construir un plan de retiro a la medida de su vida real.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                <ShieldCheck className="w-5 h-5 text-[#0F766E] mb-2" />
                <p className="text-xs font-bold text-[#0B192C]">Transparencia total</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Mostramos rangos realistas, inflación, bono y cargos reales del plan.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                <Award className="w-5 h-5 text-[#C9963B] mb-2" />
                <p className="text-xs font-bold text-[#0B192C]">Enfoque legal 2026</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Basado en Ley 97, comisiones CONSAR y artículos 93, 151 y 185 LISR.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                <Users className="w-5 h-5 text-[#0B192C] mb-2" />
                <p className="text-xs font-bold text-[#0B192C]">Asesoría 1 a 1</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Revisamos tu caso paso a paso y te entrego tu diagnóstico en PDF.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectTab('ppr')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#162b47] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Probar el simulador ahora
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Hola ${advisorName}, vi tu vlog de Asesur Retiro y me gustaría revisar mi estrategia de retiro.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Agendar asesoría por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
