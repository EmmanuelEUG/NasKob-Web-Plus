import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Calendar, CloudRain, Thermometer, Search, ArrowUpDown, Filter } from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { RespuestaClimaArray } from '@/domain/models/campo';
import { BarraTecnicaBigO } from './BarraTecnicaBigO';

interface Props {
  modoTecnico: boolean;
  fechaInicio: string;
  fechaFin: string;
}

export const HistorialClimaTab: React.FC<Props> = ({ modoTecnico, fechaInicio, fechaFin }) => {
  const [modoConsulta, setModoConsulta] = useState<'ordenar' | 'fecha' | 'umbral'>('ordenar');
  const [algoritmo, setAlgoritmo] = useState<'mergesort' | 'quicksort'>('mergesort');
  const [ordenarPor, setOrdenarPor] = useState<string>('precipitacion_mm');
  const [orden, setOrden] = useState<'desc' | 'asc'>('desc');
  const [fechaBuscada, setFechaBuscada] = useState<string>(fechaInicio || '2026-09-22');
  const [campoUmbral, setCampoUmbral] = useState<string>('precipitacion_mm');
  const [umbralMin, setUmbralMin] = useState<string>('30');

  const [datos, setDatos] = useState<RespuestaClimaArray | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const reqIdRef = useRef<number>(0);

  const cargar = useCallback(async () => {
    const reqId = ++reqIdRef.current;
    setCargando(true);
    setError(null);
    try {
      let resp: RespuestaClimaArray;
      if (modoConsulta === 'fecha') {
        if (!fechaBuscada) {
          setError('Elige una fecha válida para buscar.');
          setCargando(false);
          return;
        }
        resp = await apiCampoAdapter.consultarClima({ fecha: fechaBuscada, limite: 24 });
      } else if (modoConsulta === 'umbral') {
        const valorNum = Number(umbralMin);
        if (umbralMin.trim() === '' || !Number.isFinite(valorNum)) {
          setError('Ingresa un valor numérico válido para el umbral.');
          setCargando(false);
          return;
        }
        resp = await apiCampoAdapter.consultarClima({
          campo_umbral: campoUmbral,
          umbral_min: valorNum,
          limite: 30,
        });
      } else {
        resp = await apiCampoAdapter.consultarClima({
          algoritmo,
          ordenar_por: ordenarPor,
          orden,
          limite: 20,
        });
      }
      if (reqId !== reqIdRef.current) return;
      setDatos(resp);
    } catch (e: unknown) {
      if (reqId !== reqIdRef.current) return;
      setError(e instanceof Error ? e.message : 'No se pudo consultar el clima.');
    } finally {
      if (reqId === reqIdRef.current) setCargando(false);
    }
  }, [modoConsulta, algoritmo, ordenarPor, orden, fechaBuscada, campoUmbral, umbralMin]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-cream-line p-4 sm:p-5 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-ink">Historial diario del clima (NASA POWER)</h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Revisa qué días llovió más, cuándo hizo más calor o consulta exactamente cómo estuvo el clima en una fecha.
          </p>
        </div>

        {/* Selector de acción amigable */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setModoConsulta('ordenar')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              modoConsulta === 'ordenar'
                ? 'bg-ink text-white border-ink shadow-sm'
                : 'bg-cream/60 text-ink border-cream-line hover:bg-cream'
            }`}
          >
            <ArrowUpDown className="w-4 h-4" />
            <span>Ordenar días</span>
          </button>
          <button
            type="button"
            onClick={() => setModoConsulta('fecha')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              modoConsulta === 'fecha'
                ? 'bg-ink text-white border-ink shadow-sm'
                : 'bg-cream/60 text-ink border-cream-line hover:bg-cream'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Buscar una fecha</span>
          </button>
          <button
            type="button"
            onClick={() => setModoConsulta('umbral')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              modoConsulta === 'umbral'
                ? 'bg-ink text-white border-ink shadow-sm'
                : 'bg-cream/60 text-ink border-cream-line hover:bg-cream'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Días con lluvia o calor fuerte</span>
          </button>
        </div>

        {/* Controles por modo */}
        {modoConsulta === 'ordenar' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <label className="text-xs font-bold text-ink space-y-1">
              <span>Ver por:</span>
              <select
                value={ordenarPor}
                onChange={(e) => setOrdenarPor(e.target.value)}
                className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs font-semibold text-ink"
              >
                <option value="precipitacion_mm">Cantidad de lluvia (mm)</option>
                <option value="temp_max_c">Calor máximo (°C)</option>
                <option value="humedad_rel_pct">Humedad del aire (%)</option>
                <option value="fecha">Fecha del registro</option>
              </select>
            </label>
            <label className="text-xs font-bold text-ink space-y-1">
              <span>Mostrar primero:</span>
              <select
                value={orden}
                onChange={(e) => setOrden(e.target.value as 'desc' | 'asc')}
                className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs font-semibold text-ink"
              >
                <option value="desc">Más alto / más reciente primero</option>
                <option value="asc">Más bajo / más antiguo primero</option>
              </select>
            </label>
            <label className="text-xs font-bold text-ink space-y-1">
              <span>Método de ordenamiento:</span>
              <select
                value={algoritmo}
                onChange={(e) => setAlgoritmo(e.target.value as 'mergesort' | 'quicksort')}
                className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs font-semibold text-ink"
              >
                <option value="mergesort">MergeSort (estable)</option>
                <option value="quicksort">QuickSort (rápido)</option>
              </select>
            </label>
          </div>
        )}

        {modoConsulta === 'fecha' && (
          <div className="flex flex-col sm:flex-row gap-3 items-end pt-1">
            <label className="flex-1 text-xs font-bold text-ink space-y-1">
              <span>Elige el día ({fechaInicio} a {fechaFin}):</span>
              <input
                type="date"
                value={fechaBuscada}
                min={fechaInicio || '2026-05-01'}
                max={fechaFin || '2026-10-31'}
                onChange={(e) => setFechaBuscada(e.target.value)}
                className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs font-semibold text-ink"
              />
            </label>
            <button
              type="button"
              onClick={cargar}
              className="px-4 py-2 rounded-xl bg-ok text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-95"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Buscar fecha</span>
            </button>
          </div>
        )}

        {modoConsulta === 'umbral' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-1">
            <label className="text-xs font-bold text-ink space-y-1">
              <span>Condición climática:</span>
              <select
                value={campoUmbral}
                onChange={(e) => {
                  const val = e.target.value;
                  setCampoUmbral(val);
                  setUmbralMin(val === 'temp_max_c' ? '35' : '30');
                }}
                className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs font-semibold text-ink"
              >
                <option value="precipitacion_mm">Lluvia mayor o igual a (mm)</option>
                <option value="temp_max_c">Calor mayor o igual a (°C)</option>
                <option value="humedad_rel_pct">Humedad mayor o igual a (%)</option>
              </select>
            </label>
            <label className="text-xs font-bold text-ink space-y-1">
              <span>A partir de:</span>
              <input
                type="number"
                step="1"
                value={umbralMin}
                onChange={(e) => setUmbralMin(e.target.value)}
                className="w-full rounded-xl border border-cream-line bg-cream/40 px-3 py-2 text-xs font-semibold text-ink"
              />
            </label>
            <button
              type="button"
              onClick={cargar}
              className="px-4 py-2 rounded-xl bg-ok text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-95"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filtrar días</span>
            </button>
          </div>
        )}

        <BarraTecnicaBigO
          visible={modoTecnico}
          metricas={datos?.metricas ?? null}
          justificacion="Los 2,208 registros diarios de NASA POWER se almacenan en un arreglo contiguo: MergeSort/QuickSort ordenan en O(n log n), la búsqueda por fecha usa Búsqueda Binaria en O(log n) y el filtrado por umbral recorre linealmente en O(n)."
        />
      </div>

      {/* Tabla de resultados */}
      <div className="bg-white rounded-2xl border border-cream-line shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-cream-line flex items-center justify-between">
          <span className="text-xs font-extrabold text-ink">
            {cargando
              ? 'Consultando registros satelitales...'
              : `${datos?.total_encontrados ?? 0} días encontrados (mostrando ${datos?.registros.length ?? 0})`}
          </span>
        </div>

        {error && (
          <div className="p-4 text-xs font-semibold text-terra bg-terra-bg/50">{error}</div>
        )}

        {!cargando && !error && datos && datos.registros.length === 0 && (
          <div className="p-6 text-center text-xs text-ink-muted">
            No se encontraron registros climáticos para ese criterio. Prueba otra fecha o umbral.
          </div>
        )}

        {!cargando && !error && datos && datos.registros.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream/80 text-ink-muted uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5">Fecha</th>
                  <th className="px-3 py-2.5">Municipio</th>
                  <th className="px-3 py-2.5">Región</th>
                  <th className="px-3 py-2.5">Lluvia</th>
                  <th className="px-3 py-2.5">Temp. Máx/Mín</th>
                  <th className="px-3 py-2.5">Humedad</th>
                  <th className="px-3 py-2.5">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-line">
                {datos.registros.map((r, idx) => (
                  <tr key={`${r.fecha}-${r.municipio}-${idx}`} className="hover:bg-cream/40">
                    <td className="px-3 py-2 font-mono font-semibold text-ink">{r.fecha}</td>
                    <td className="px-3 py-2 font-bold text-ink">{r.municipio}</td>
                    <td className="px-3 py-2 text-ink-muted">{r.region}</td>
                    <td className="px-3 py-2 font-bold text-navy inline-flex items-center gap-1">
                      <CloudRain className="w-3.5 h-3.5 text-navy-light" />
                      {r.precipitacion_mm.toFixed(1)} mm
                    </td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center gap-1 font-semibold text-terra">
                        <Thermometer className="w-3.5 h-3.5" />
                        {r.temp_max_c.toFixed(1)}°
                      </span>
                      <span className="text-ink-muted"> / {r.temp_min_c.toFixed(1)}°C</span>
                    </td>
                    <td className="px-3 py-2 text-ink">{r.humedad_rel_pct.toFixed(0)}%</td>
                    <td className="px-3 py-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.nivel_alerta === 'critica'
                            ? 'bg-terra-bg text-terra'
                            : r.nivel_alerta === 'precaucion'
                            ? 'bg-warn-bg text-warn'
                            : 'bg-ok-bg text-ok'
                        }`}
                      >
                        {r.nivel_alerta === 'critica'
                          ? 'Atención'
                          : r.nivel_alerta === 'precaucion'
                          ? 'Precaución'
                          : 'Normal'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
