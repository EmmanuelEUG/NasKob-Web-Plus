import React from 'react';
import { Cpu, Clock, Layers } from 'lucide-react';
import { MetricasEstructura } from '@/domain/models/campo';

interface BarraTecnicaBigOProps {
  visible: boolean;
  metricas: MetricasEstructura | null;
  justificacion: string;
}

export const BarraTecnicaBigO: React.FC<BarraTecnicaBigOProps> = ({
  visible,
  metricas,
  justificacion,
}) => {
  if (!visible || !metricas) return null;

  const extras = Object.entries(metricas.operaciones_extra || {}).filter(
    ([, val]) => val !== null && val !== undefined && val !== ''
  );

  return (
    <div className="mt-4 rounded-xl border border-navy/25 bg-navy-bg/70 p-3.5 text-xs text-navy space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-extrabold">
          <Cpu className="w-4 h-4 text-navy" />
          <span>{metricas.estructura}</span>
          <span className="text-navy/60">•</span>
          <span className="font-semibold text-navy-light">{metricas.algoritmo}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-navy text-white font-mono font-bold text-[11px]">
            {metricas.complejidad}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-navy/20 font-mono font-semibold text-[11px]">
            <Clock className="w-3 h-3" />
            {metricas.tiempo_ms.toFixed(3)} ms
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-navy/20 font-mono text-[11px]">
            <Layers className="w-3 h-3" />
            n={metricas.elementos_procesados}
            {metricas.comparaciones > 0 ? ` | comp=${metricas.comparaciones}` : ''}
          </span>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-navy/90">{justificacion}</p>

      {extras.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {extras.map(([k, v]) => (
            <span
              key={k}
              className="px-2 py-0.5 rounded-md bg-white/90 border border-navy/15 font-mono text-[10px] text-navy"
            >
              {k}: {Array.isArray(v) ? v.join(' → ') : String(v)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
