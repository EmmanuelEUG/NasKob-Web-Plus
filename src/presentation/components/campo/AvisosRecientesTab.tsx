import React, { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCheck, PlusCircle, AlertTriangle } from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { MetricasEstructura, RespuestaAlertasPila } from '@/domain/models/campo';
import { BarraTecnicaBigO } from './BarraTecnicaBigO';

interface Props {
  modoTecnico: boolean;
  municipios: string[];
  regiones: string[];
}

export const AvisosRecientesTab: React.FC<Props> = ({ modoTecnico, municipios, regiones }) => {
  const [datos, setDatos] = useState<RespuestaAlertasPila | null>(null);
  const [ultimasMetricas, setUltimasMetricas] = useState<MetricasEstructura | null>(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mostrarForm, setMostrarForm] = useState(false);

  const [municipio, setMunicipio] = useState('Villaflores');
  const [region, setRegion] = useState('Frailesca');
  const [tipo, setTipo] = useState('Lluvia intensa');
  const [mensaje, setMensaje] = useState('');
  const [severidad, setSeveridad] = useState<'critica' | 'precaucion'>('critica');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiCampoAdapter.listarAlertas(12);
      setDatos(resp);
      setUltimasMetricas(resp.metricas);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al cargar avisos.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleRegistrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando || mensaje.trim().length < 4) return;
    setEnviando(true);
    setError(null);
    try {
      const res = (await apiCampoAdapter.crearAlerta({
        fecha: new Date().toISOString().slice(0, 10),
        region,
        municipio,
        tipo,
        mensaje: mensaje.trim(),
        severidad,
      })) as { metricas: MetricasEstructura };
      setMensaje('');
      setMostrarForm(false);
      await cargar();
      setUltimasMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el aviso.');
    } finally {
      setEnviando(false);
    }
  };

  const handleMarcarUltimo = async () => {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const res = (await apiCampoAdapter.desapilarAlerta()) as { metricas: MetricasEstructura };
      await cargar();
      setUltimasMetricas(res.metricas);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No hay avisos por revisar.');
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
              <Bell className="w-4 h-4 text-terra" />
              <span>Avisos recientes del clima</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Siempre aparece primero el aviso más nuevo para que sepas de inmediato qué está pasando en el campo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMostrarForm((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-ink text-white text-xs font-bold flex items-center gap-1.5 hover:bg-ink-light"
            >
              <PlusCircle className="w-4 h-4 text-maize" />
              <span>Nuevo aviso</span>
            </button>
            <button
              type="button"
              onClick={handleMarcarUltimo}
              disabled={enviando || !datos || datos.total_activas === 0}
              className="px-3.5 py-2 rounded-xl bg-ok-bg text-ok border border-ok/30 text-xs font-bold flex items-center gap-1.5 hover:bg-ok hover:text-white disabled:opacity-40 transition-all"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Marcar más reciente como visto</span>
            </button>
          </div>
        </div>

        {mostrarForm && (
          <form onSubmit={handleRegistrar} className="bg-cream/60 rounded-xl p-4 border border-cream-line space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="text-xs font-bold text-ink space-y-1">
                <span>Municipio</span>
                <select
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                  className="w-full rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
                >
                  {(municipios.length ? municipios : ['Villaflores']).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-ink space-y-1">
                <span>Región</span>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
                >
                  {(regiones.length ? regiones : ['Frailesca']).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-ink space-y-1">
                <span>Tipo de aviso</span>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  className="w-full rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
                >
                  <option value="Lluvia intensa">Lluvia intensa</option>
                  <option value="Calor extremo">Calor extremo</option>
                  <option value="Racha de viento">Racha de viento</option>
                  <option value="Sequía corta">Sequía corta</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <label className="sm:col-span-3 text-xs font-bold text-ink space-y-1">
                <span>¿Qué está ocurriendo en el campo?</span>
                <input
                  type="text"
                  required
                  placeholder="Ej. Tormenta fuerte en zona baja, revisar drenajes antes de la tarde"
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  className="w-full rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-bold text-ink space-y-1">
                <span>Nivel</span>
                <select
                  value={severidad}
                  onChange={(e) => setSeveridad(e.target.value as 'critica' | 'precaucion')}
                  className="w-full rounded-xl border border-cream-line bg-white px-3 py-2 text-xs"
                >
                  <option value="critica">Crítico</option>
                  <option value="precaucion">Precaución</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-ok text-white text-xs font-bold hover:opacity-95"
            >
              Publicar aviso ahora
            </button>
          </form>
        )}

        {error && <div className="p-3 rounded-xl bg-terra-bg text-terra text-xs font-bold">{error}</div>}

        <BarraTecnicaBigO
          visible={modoTecnico}
          metricas={ultimasMetricas}
          justificacion="Se usa una Pila enlazada (Stack — LIFO) para que el aviso climático más reciente entre y salga siempre desde la cima en tiempo constante O(1)."
        />
      </div>

      {/* Lista LIFO visual */}
      <div className="space-y-2.5">
        {cargando ? (
          <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
            Cargando avisos recientes...
          </div>
        ) : datos && datos.alertas.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
            ¡Todo en orden! No hay avisos climáticos pendientes por revisar.
          </div>
        ) : (
          datos?.alertas.map((a, idx) => (
            <div
              key={a.id}
              className={`bg-white rounded-2xl border p-4 shadow-sm flex items-start gap-3 ${
                idx === 0 ? 'border-terra/50 ring-2 ring-terra/15' : 'border-cream-line'
              }`}
            >
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  a.severidad === 'critica' ? 'bg-terra-bg text-terra' : 'bg-warn-bg text-warn'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {idx === 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-terra text-white text-[10px] font-extrabold uppercase">
                      Más reciente
                    </span>
                  )}
                  <span className="text-xs font-extrabold text-ink">{a.tipo}</span>
                  <span className="text-xs text-ink-muted">• {a.municipio} ({a.region})</span>
                  <span className="text-[11px] font-mono text-ink-muted ml-auto">{a.fecha}</span>
                </div>
                <p className="text-xs text-ink/90 mt-1">{a.mensaje}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
