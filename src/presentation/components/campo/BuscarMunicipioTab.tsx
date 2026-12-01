import React, { useEffect, useState, useCallback, useRef } from 'react';
import { MapPin, Search, CloudRain, Thermometer, Droplets, AlertTriangle } from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { RespuestaMunicipioHashMap } from '@/domain/models/campo';
import { BarraTecnicaBigO } from './BarraTecnicaBigO';

interface Props {
  modoTecnico: boolean;
  municipios: string[];
}

export const BuscarMunicipioTab: React.FC<Props> = ({ modoTecnico, municipios }) => {
  const [texto, setTexto] = useState('Villaflores');
  const [datos, setDatos] = useState<RespuestaMunicipioHashMap | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reqIdRef = useRef<number>(0);

  const consultar = useCallback(async (nombre: string) => {
    if (!nombre.trim()) return;
    const reqId = ++reqIdRef.current;
    setCargando(true);
    setError(null);
    try {
      const resp = await apiCampoAdapter.buscarMunicipio(nombre.trim(), 20);
      if (reqId !== reqIdRef.current) return;
      setDatos(resp);
    } catch (e: unknown) {
      if (reqId !== reqIdRef.current) return;
      setDatos(null);
      setError(e instanceof Error ? e.message : 'Municipio no encontrado.');
    } finally {
      if (reqId === reqIdRef.current) setCargando(false);
    }
  }, []);

  useEffect(() => {
    consultar('Villaflores');
  }, [consultar]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    consultar(texto);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-cream-line p-4 sm:p-5 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
            <MapPin className="w-4 h-4 text-ok" />
            <span>Buscar mi municipio al instante</span>
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Escribe el nombre de tu municipio (con o sin acentos) o tócalo abajo para ver su resumen completo de lluvias y calor.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ej. Villaflores, Tapachula, San Cristobal..."
            className="flex-1 rounded-xl border border-cream-line bg-cream/40 px-3.5 py-2.5 text-xs font-semibold text-ink"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-ink text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-ink-light"
          >
            <Search className="w-4 h-4 text-maize" />
            <span>Consultar</span>
          </button>
        </form>

        {/* Botones rápidos de municipios */}
        <div className="flex flex-wrap gap-1.5">
          {municipios.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setTexto(m);
                consultar(m);
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${
                datos?.municipio === m
                  ? 'bg-ok text-white border-ok'
                  : 'bg-cream/60 text-ink border-cream-line hover:bg-cream'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {error && <div className="p-3 rounded-xl bg-terra-bg text-terra text-xs font-bold">{error}</div>}

        <BarraTecnicaBigO
          visible={modoTecnico}
          metricas={datos?.metricas ?? null}
          justificacion="Se usa un Diccionario de Localización (Tabla Hash / HashMap propio con hashing polinomial y encadenamiento) que localiza todos los registros de un municipio en tiempo constante promedio O(1), sin recorrer los 2,208 registros."
        />
      </div>

      {cargando ? (
        <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
          Buscando registros satelitales...
        </div>
      ) : datos ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-cream-line p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-line pb-3">
              <div>
                <h4 className="text-lg font-extrabold text-ink">{datos.municipio}</h4>
                <span className="text-xs text-ink-muted">
                  Región {datos.region} • Coord: {datos.latitud.toFixed(3)}, {datos.longitud.toFixed(3)}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-ok-bg text-ok text-xs font-bold">
                {datos.resumen.total_dias} días NASA POWER
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-navy-bg/60 p-3 border border-navy/15">
                <div className="text-[10px] font-bold uppercase text-navy flex items-center gap-1">
                  <CloudRain className="w-3.5 h-3.5" /> Lluvia total (6 meses)
                </div>
                <div className="text-base font-extrabold text-navy mt-0.5">{datos.resumen.lluvia_acumulada_mm} mm</div>
                <div className="text-[11px] text-navy/80">Máx 1 día: {datos.resumen.lluvia_maxima_dia_mm} mm</div>
              </div>

              <div className="rounded-xl bg-terra-bg/60 p-3 border border-terra/15">
                <div className="text-[10px] font-bold uppercase text-terra flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5" /> Calor promedio
                </div>
                <div className="text-base font-extrabold text-terra mt-0.5">{datos.resumen.promedio_temp_max_c} °C</div>
                <div className="text-[11px] text-terra/80">Pico máx: {datos.resumen.temp_maxima_historica_c} °C</div>
              </div>

              <div className="rounded-xl bg-ok-bg/60 p-3 border border-ok/15">
                <div className="text-[10px] font-bold uppercase text-ok flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" /> Humedad media
                </div>
                <div className="text-base font-extrabold text-ok mt-0.5">{datos.resumen.promedio_humedad_pct}%</div>
                <div className="text-[11px] text-ok/80">Prom. lluvia: {datos.resumen.promedio_lluvia_mm} mm/día</div>
              </div>

              <div className="rounded-xl bg-warn-bg/60 p-3 border border-warn/15">
                <div className="text-[10px] font-bold uppercase text-warn flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Días de alerta
                </div>
                <div className="text-base font-extrabold text-warn mt-0.5">{datos.resumen.dias_alerta_critica} días</div>
                <div className="text-[11px] text-warn/80">Eventos críticos NASA</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream/80 text-ink-muted uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2">Fecha</th>
                    <th className="px-3 py-2">Lluvia (mm)</th>
                    <th className="px-3 py-2">Temp. Máx</th>
                    <th className="px-3 py-2">Temp. Mín</th>
                    <th className="px-3 py-2">Humedad</th>
                    <th className="px-3 py-2">Radiación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-line">
                  {datos.registros_recientes.slice(0, 12).map((r) => (
                    <tr key={r.fecha} className="hover:bg-cream/40">
                      <td className="px-3 py-2 font-mono font-semibold text-ink">{r.fecha}</td>
                      <td className="px-3 py-2 font-bold text-navy">{r.precipitacion_mm.toFixed(1)} mm</td>
                      <td className="px-3 py-2 font-semibold text-terra">{r.temp_max_c.toFixed(1)} °C</td>
                      <td className="px-3 py-2 text-ink-muted">{r.temp_min_c.toFixed(1)} °C</td>
                      <td className="px-3 py-2">{r.humedad_rel_pct.toFixed(0)}%</td>
                      <td className="px-3 py-2 text-ink-muted">{r.radiacion_mj.toFixed(1)} MJ/m²</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
