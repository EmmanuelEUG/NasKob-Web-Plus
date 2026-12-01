import React, { useEffect, useState, useCallback } from 'react';
import { Sprout, ArrowRight, ArrowLeftRight, Plus, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { MetricasEstructura, RespuestaRotacionLista } from '@/domain/models/campo';
import { BarraTecnicaBigO } from './BarraTecnicaBigO';

interface Props {
  modoTecnico: boolean;
}

const CULTIVOS_COMUNES = [
  { nombre: 'Maíz Criollo', familia: 'Gramínea', nitrogeno: -25 },
  { nombre: 'Frijol Negro', familia: 'Leguminosa', nitrogeno: 30 },
  { nombre: 'Calabaza Chihua', familia: 'Cucurbitácea', nitrogeno: -10 },
  { nombre: 'Cacahuate', familia: 'Leguminosa', nitrogeno: 25 },
  { nombre: 'Sorgo Forrajero', familia: 'Gramínea', nitrogeno: -15 },
  { nombre: 'Chile Habanero', familia: 'Solanácea', nitrogeno: -20 },
];

export const RotacionTierraTab: React.FC<Props> = ({ modoTecnico }) => {
  const [parcela, setParcela] = useState('Parcela Villaflores Norte');
  const [direccion, setDireccion] = useState<'adelante' | 'atras'>('adelante');
  const [datos, setDatos] = useState<RespuestaRotacionLista | null>(null);
  const [metricas, setMetricas] = useState<MetricasEstructura | null>(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [temporada, setTemporada] = useState('PV-2026');
  const [cultivoIdx, setCultivoIdx] = useState(1);
  const [notas, setNotas] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiCampoAdapter.consultarRotacion(parcela, direccion);
      setDatos(resp);
      setMetricas(resp.metricas);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la rotación.');
    } finally {
      setCargando(false);
    }
  }, [parcela, direccion]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleAgregar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setError(null);
    const sel = CULTIVOS_COMUNES[cultivoIdx];
    try {
      const res = (await apiCampoAdapter.agregarCicloRotacion({
        parcela_nombre: parcela,
        temporada: temporada.trim() || 'PV-2026',
        cultivo: sel.nombre,
        familia_botanica: sel.familia,
        impacto_nitrogeno: sel.nitrogeno,
        notas: notas.trim() || 'Registrado desde Clima y Campo',
      })) as { metricas: MetricasEstructura };
      setNotas('');
      await cargar();
      setMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al agregar ciclo.');
    } finally {
      setEnviando(false);
    }
  };

  const handleEliminar = async (id: string) => {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const res = (await apiCampoAdapter.eliminarCicloRotacion(id)) as { metricas: MetricasEstructura };
      await cargar();
      setMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo quitar el ciclo.');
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
              <Sprout className="w-4 h-4 text-ok" />
              <span>Rotación de mi tierra (ciclo a ciclo)</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Sigue la cadena de siembras de tu terreno para evitar desgaste del suelo y saber cuándo conviene sembrar frijol o leguminosa.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={parcela}
              onChange={(e) => setParcela(e.target.value)}
              className="rounded-xl border border-cream-line bg-cream/50 px-3 py-2 text-xs font-bold text-ink"
            >
              {(datos?.parcelas_disponibles.length
                ? datos.parcelas_disponibles
                : ['Parcela Villaflores Norte', 'Parcela Tapachula Sur']
              ).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setDireccion((d) => (d === 'adelante' ? 'atras' : 'adelante'))}
              className="px-3 py-2 rounded-xl border border-cream-line bg-cream/60 hover:bg-cream text-xs font-bold text-ink flex items-center gap-1.5"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{direccion === 'adelante' ? 'Del más antiguo al nuevo' : 'Del más nuevo al antiguo'}</span>
            </button>
          </div>
        </div>

        {/* Diagnóstico del suelo */}
        {datos && (
          <div
            className={`rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
              datos.analisis_suelo.alerta_monocultivo
                ? 'bg-terra-bg/60 border-terra/30 text-terra'
                : 'bg-ok-bg/70 border-ok/30 text-ok'
            }`}
          >
            <div className="flex items-start gap-2 text-xs font-bold">
              {datos.analisis_suelo.alerta_monocultivo ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                <div>{datos.analisis_suelo.diagnostico_suelo}</div>
                {datos.analisis_suelo.repeticiones_detectadas.length > 0 && (
                  <div className="text-[11px] font-semibold mt-0.5">
                    Cultivo repetido seguido: {datos.analisis_suelo.repeticiones_detectadas.join(', ')}
                  </div>
                )}
              </div>
            </div>
            <div className="text-xs font-extrabold shrink-0">
              Balance nitrógeno: {datos.analisis_suelo.balance_nitrogeno > 0 ? '+' : ''}
              {datos.analisis_suelo.balance_nitrogeno} pts
            </div>
          </div>
        )}

        {/* Cadena visual de ciclos (Lista Enlazada) */}
        {cargando ? (
          <div className="p-6 text-center text-xs text-ink-muted">Cargando historial de siembras...</div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 py-2">
            {datos?.ciclos.map((c, idx) => (
              <React.Fragment key={c.id}>
                <div className="bg-cream/60 border border-cream-line rounded-xl p-3 min-w-[175px] max-w-[220px] space-y-1 relative group">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
                      {c.temporada}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleEliminar(c.id)}
                      className="text-ink-muted hover:text-terra p-1 rounded"
                      title="Quitar ciclo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-sm font-extrabold text-ink">{c.cultivo}</div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-ink-muted">{c.familia_botanica}</span>
                    <span
                      className={`font-bold ${
                        c.impacto_nitrogeno >= 0 ? 'text-ok' : 'text-terra'
                      }`}
                    >
                      N {c.impacto_nitrogeno >= 0 ? '+' : ''}
                      {c.impacto_nitrogeno}
                    </span>
                  </div>
                  {c.notas && <p className="text-[11px] text-ink-muted leading-snug pt-0.5">{c.notas}</p>}
                </div>
                {idx < (datos?.ciclos.length ?? 0) - 1 && (
                  <ArrowRight className="w-4 h-4 text-ink-light shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Formulario para añadir ciclo */}
        <form onSubmit={handleAgregar} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-cream-line items-end">
          <label className="text-xs font-bold text-ink space-y-1">
            <span>Temporada</span>
            <input
              type="text"
              value={temporada}
              onChange={(e) => setTemporada(e.target.value)}
              placeholder="Ej. PV-2026"
              className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs"
            />
          </label>
          <label className="text-xs font-bold text-ink space-y-1">
            <span>Cultivo sembrado</span>
            <select
              value={cultivoIdx}
              onChange={(e) => setCultivoIdx(Number(e.target.value))}
              className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs"
            >
              {CULTIVOS_COMUNES.map((c, idx) => (
                <option key={c.nombre} value={idx}>
                  {c.nombre} ({c.nitrogeno >= 0 ? `+${c.nitrogeno}` : c.nitrogeno} N)
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-ink space-y-1">
            <span>Nota rápida</span>
            <input
              type="text"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej. Buena lluvia en agosto"
              className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs"
            />
          </label>
          <button
            type="submit"
            disabled={enviando}
            className="px-4 py-2 rounded-xl bg-ink text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-ink-light disabled:opacity-40"
          >
            <Plus className="w-4 h-4 text-maize" />
            <span>Añadir ciclo</span>
          </button>
        </form>

        {error && <div className="p-3 rounded-xl bg-terra-bg text-terra text-xs font-bold">{error}</div>}

        <BarraTecnicaBigO
          visible={modoTecnico}
          metricas={metricas}
          justificacion="La rotación de cultivos es una Lista Doblemente Enlazada (LinkedList): cada ciclo apunta al anterior y al siguiente para recorrer hacia adelante/atrás en O(n) y detectar monocultivo consecutivo comparando nodos adyacentes."
        />
      </div>
    </div>
  );
};
