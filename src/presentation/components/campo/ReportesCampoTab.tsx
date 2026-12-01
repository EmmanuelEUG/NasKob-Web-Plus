import React, { useEffect, useState, useCallback } from 'react';
import { ClipboardList, Send, CheckCircle, Clock } from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { MetricasEstructura, RespuestaReportesCola } from '@/domain/models/campo';
import { BarraTecnicaBigO } from './BarraTecnicaBigO';

interface Props {
  modoTecnico: boolean;
  municipios: string[];
}

export const ReportesCampoTab: React.FC<Props> = ({ modoTecnico, municipios }) => {
  const [datos, setDatos] = useState<RespuestaReportesCola | null>(null);
  const [metricas, setMetricas] = useState<MetricasEstructura | null>(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ultimoAtendido, setUltimoAtendido] = useState<string | null>(null);

  const [municipio, setMunicipio] = useState('Villaflores');
  const [parcela, setParcela] = useState('');
  const [cultivo, setCultivo] = useState('Maíz');
  const [dano, setDano] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiCampoAdapter.listarReportes();
      setDatos(resp);
      setMetricas(resp.metricas);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al cargar reportes.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando || !parcela.trim() || dano.trim().length < 4) return;
    setEnviando(true);
    setError(null);
    try {
      const res = (await apiCampoAdapter.crearReporte({
        municipio,
        parcela: parcela.trim(),
        cultivo,
        dano: dano.trim(),
      })) as { metricas: MetricasEstructura };
      setParcela('');
      setDano('');
      await cargar();
      setMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar el reporte.');
    } finally {
      setEnviando(false);
    }
  };

  const handleAtender = async () => {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const res = (await apiCampoAdapter.atenderSiguienteReporte()) as {
        atendido: { numero_reporte: string; municipio: string };
        metricas: MetricasEstructura;
      };
      setUltimoAtendido(`Atendido ${res.atendido.numero_reporte} (${res.atendido.municipio})`);
      await cargar();
      setMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No hay reportes en fila.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-cream-line p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-navy" />
              <span>Reportes del campo (atención por turno)</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Los reportes de daños por lluvia, sequía o plaga se atienden en estricto orden de llegada para que nadie se quede atrás.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAtender}
            disabled={enviando || !datos || datos.total_en_fila === 0}
            className="px-4 py-2 rounded-xl bg-ok text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-95 disabled:opacity-40 shrink-0"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Atender siguiente en fila</span>
          </button>
        </div>

        {ultimoAtendido && (
          <div className="p-2.5 rounded-xl bg-ok-bg text-ok text-xs font-bold">{ultimoAtendido}</div>
        )}

        {/* Formulario de envío */}
        <form onSubmit={handleEnviar} className="bg-cream/50 rounded-xl p-4 border border-cream-line space-y-3">
          <div className="text-xs font-extrabold text-ink">Enviar nuevo reporte de afectación</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={municipio}
              onChange={(e) => setMunicipio(e.target.value)}
              className="rounded-xl border border-cream-line bg-white px-3 py-2 text-xs font-semibold"
            >
              {(municipios.length ? municipios : ['Villaflores']).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Nombre de tu parcela o ejido"
              value={parcela}
              onChange={(e) => setParcela(e.target.value)}
              className="rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Cultivo (ej. Maíz, Frijol, Café)"
              value={cultivo}
              onChange={(e) => setCultivo(e.target.value)}
              className="rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              required
              placeholder="Describe brevemente el daño (encharcamiento, granizo, plaga...)"
              value={dano}
              onChange={(e) => setDano(e.target.value)}
              className="flex-1 rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-ink text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-ink-light"
            >
              <Send className="w-3.5 h-3.5 text-maize" />
              <span>Registrar reporte</span>
            </button>
          </div>
        </form>

        {error && <div className="p-3 rounded-xl bg-terra-bg text-terra text-xs font-bold">{error}</div>}

        <BarraTecnicaBigO
          visible={modoTecnico}
          metricas={metricas}
          justificacion="Se implementa una Cola (Queue — FIFO) con nodos enlazados y punteros frente/final: encolar y atender el siguiente reporte ejecutan en O(1), garantizando atención justa secuencial."
        />
      </div>

      {/* Fila FIFO */}
      <div className="space-y-2.5">
        {cargando ? (
          <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
            Cargando fila de reportes...
          </div>
        ) : datos && datos.reportes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
            No hay reportes pendientes en la fila.
          </div>
        ) : (
          datos?.reportes.map((rep, idx) => (
            <div
              key={rep.id}
              className={`bg-white rounded-2xl border p-4 shadow-sm flex items-start gap-3 ${
                idx === 0 ? 'border-ok/50 ring-2 ring-ok/15' : 'border-cream-line'
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-cream flex items-center justify-center font-extrabold text-xs text-ink shrink-0">
                #{idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-navy">{rep.numero_reporte}</span>
                  {idx === 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-ok text-white text-[10px] font-bold">
                      Siguiente en turno
                    </span>
                  )}
                  <span className="text-xs font-bold text-ink">{rep.parcela}</span>
                  <span className="text-xs text-ink-muted">• {rep.municipio} ({rep.cultivo})</span>
                </div>
                <p className="text-xs text-ink/90 mt-1">{rep.dano}</p>
              </div>
              <Clock className="w-4 h-4 text-ink-muted shrink-0" />
            </div>
          ))
        )}
      </div>
    </div>
  );
};
