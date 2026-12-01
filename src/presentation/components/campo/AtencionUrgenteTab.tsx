import React, { useEffect, useState, useCallback } from 'react';
import { Flame, ShieldAlert, CheckCircle2, Plus } from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { MetricasEstructura, RespuestaUrgenciasHeap } from '@/domain/models/campo';
import { BarraTecnicaBigO } from './BarraTecnicaBigO';

interface Props {
  modoTecnico: boolean;
  municipios: string[];
}

export const AtencionUrgenteTab: React.FC<Props> = ({ modoTecnico, municipios }) => {
  const [datos, setDatos] = useState<RespuestaUrgenciasHeap | null>(null);
  const [metricas, setMetricas] = useState<MetricasEstructura | null>(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avisoAtendida, setAvisoAtendida] = useState<string | null>(null);

  const [municipio, setMunicipio] = useState('Tapachula');
  const [parcela, setParcela] = useState('');
  const [evento, setEvento] = useState('');
  const [prioridad, setPrioridad] = useState(85);
  const [descripcion, setDescripcion] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiCampoAdapter.listarUrgencias();
      setDatos(resp);
      setMetricas(resp.metricas);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las urgencias.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleAgregar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando || !parcela.trim() || !evento.trim() || descripcion.trim().length < 4) return;
    setEnviando(true);
    setError(null);
    try {
      const res = (await apiCampoAdapter.crearUrgencia({
        municipio,
        parcela: parcela.trim(),
        evento: evento.trim(),
        prioridad,
        descripcion: descripcion.trim(),
      })) as { metricas: MetricasEstructura };
      setParcela('');
      setEvento('');
      setDescripcion('');
      await cargar();
      setMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al registrar emergencia.');
    } finally {
      setEnviando(false);
    }
  };

  const handleAtenderMaxima = async () => {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const res = (await apiCampoAdapter.atenderUrgenciaMaxima()) as {
        atendida: { evento: string; municipio: string; prioridad: number };
        metricas: MetricasEstructura;
      };
      setAvisoAtendida(
        `Atendida urgencia máxima (${res.atendida.prioridad}/100): ${res.atendida.evento} en ${res.atendida.municipio}`
      );
      await cargar();
      setMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No hay urgencias pendientes.');
    } finally {
      setEnviando(false);
    }
  };

  const colorNivel = (p: number) =>
    p >= 80
      ? 'bg-terra text-white'
      : p >= 60
      ? 'bg-maize text-ink'
      : 'bg-ok-bg text-ok border border-ok/30';

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-cream-line p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
              <Flame className="w-4 h-4 text-terra" />
              <span>Atención urgente (de mayor a menor riesgo)</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Ordena automáticamente las parcelas en peligro según su gravedad para atender primero los casos críticos.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAtenderMaxima}
            disabled={enviando || !datos || datos.total_urgencias === 0}
            className="px-4 py-2 rounded-xl bg-terra text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-95 disabled:opacity-40 shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Atender caso más urgente</span>
          </button>
        </div>

        {avisoAtendida && (
          <div className="p-2.5 rounded-xl bg-ok-bg text-ok text-xs font-bold">{avisoAtendida}</div>
        )}

        <form onSubmit={handleAgregar} className="bg-cream/50 rounded-xl p-4 border border-cream-line space-y-3">
          <div className="text-xs font-extrabold text-ink">Reportar emergencia de campo</div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <select
              value={municipio}
              onChange={(e) => setMunicipio(e.target.value)}
              className="rounded-xl border border-cream-line bg-white px-3 py-2 text-xs font-semibold"
            >
              {(municipios.length ? municipios : ['Tapachula']).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Parcela afectada"
              value={parcela}
              onChange={(e) => setParcela(e.target.value)}
              className="rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Evento (ej. Tormenta / Sequía)"
              value={evento}
              onChange={(e) => setEvento(e.target.value)}
              className="rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
            />
            <label className="flex items-center gap-2 bg-white rounded-xl border border-cream-line px-3 py-1.5 text-xs font-bold text-ink">
              <span className="shrink-0">Urgencia:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={prioridad}
                onChange={(e) => setPrioridad(Number(e.target.value))}
                className="w-full text-right font-mono font-extrabold outline-none"
              />
            </label>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              required
              placeholder="Describe la acción urgente requerida en el terreno"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="flex-1 rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-ink text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-ink-light"
            >
              <Plus className="w-4 h-4 text-maize" />
              <span>Priorizar</span>
            </button>
          </div>
        </form>

        {error && <div className="p-3 rounded-xl bg-terra-bg text-terra text-xs font-bold">{error}</div>}

        <BarraTecnicaBigO
          visible={modoTecnico}
          metricas={metricas}
          justificacion="Se implementa una Cola con Prioridad (Binary Max-Heap propio sin heapq): insertar y extraer la emergencia más crítica toman O(log n) garantizando atención inmediata al mayor riesgo."
        />
      </div>

      {/* Tarjetas ordenadas por prioridad */}
      <div className="space-y-2.5">
        {cargando ? (
          <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
            Priorizando emergencias...
          </div>
        ) : datos && datos.urgencias.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
            Sin emergencias activas en este momento.
          </div>
        ) : (
          datos?.urgencias.map((u, idx) => (
            <div
              key={u.id}
              className={`bg-white rounded-2xl border p-4 shadow-sm flex items-start gap-3 ${
                idx === 0 ? 'border-terra ring-2 ring-terra/20' : 'border-cream-line'
              }`}
            >
              <div className={`px-2.5 py-1.5 rounded-xl font-mono text-xs font-extrabold shrink-0 ${colorNivel(u.prioridad)}`}>
                {u.prioridad}/100
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {idx === 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-terra-bg text-terra text-[10px] font-extrabold">
                      <ShieldAlert className="w-3 h-3" /> PRIORIDAD #1
                    </span>
                  )}
                  <span className="text-xs font-extrabold text-ink">{u.evento}</span>
                  <span className="text-xs text-ink-muted">• {u.municipio} ({u.parcela})</span>
                </div>
                <p className="text-xs text-ink/90 mt-1">{u.descripcion}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
