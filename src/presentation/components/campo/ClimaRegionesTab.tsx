import React, { useEffect, useState, useCallback, useRef } from 'react';
import { GitBranch, ListOrdered, BarChart3, Map } from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { RespuestaRegionesBST, RegionBST } from '@/domain/models/campo';
import { BarraTecnicaBigO } from './BarraTecnicaBigO';

interface Props {
  modoTecnico: boolean;
  regionesDisponibles: string[];
}

export const ClimaRegionesTab: React.FC<Props> = ({ modoTecnico, regionesDisponibles }) => {
  const [recorrido, setRecorrido] = useState<'inorder' | 'postorder' | 'rama'>('postorder');
  const [regionSel, setRegionSel] = useState('Frailesca');
  const [datos, setDatos] = useState<RespuestaRegionesBST | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reqIdRef = useRef<number>(0);

  const cargar = useCallback(async () => {
    const reqId = ++reqIdRef.current;
    setCargando(true);
    setError(null);
    try {
      const resp = await apiCampoAdapter.consultarRegiones(
        recorrido,
        recorrido === 'rama' ? regionSel : undefined
      );
      if (reqId !== reqIdRef.current) return;
      setDatos(resp);
    } catch (e: unknown) {
      if (reqId !== reqIdRef.current) return;
      setError(e instanceof Error ? e.message : 'No se pudo consultar el clima regional.');
    } finally {
      if (reqId === reqIdRef.current) setCargando(false);
    }
  }, [recorrido, regionSel]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const listaRegiones: RegionBST[] =
    recorrido === 'postorder'
      ? datos?.consolidado?.regiones ?? []
      : recorrido === 'rama'
      ? datos?.rama
        ? [datos.rama]
        : []
      : datos?.regiones ?? [];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-cream-line p-4 sm:p-5 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
            <Map className="w-4 h-4 text-ok" />
            <span>Clima por regiones de Chiapas</span>
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Compara el comportamiento de la lluvia y temperatura agrupado desde cada municipio hasta su región.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setRecorrido('inorder')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              recorrido === 'inorder'
                ? 'bg-ink text-white border-ink'
                : 'bg-cream/60 text-ink border-cream-line hover:bg-cream'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            <span>Lista ordenada (A–Z)</span>
          </button>
          <button
            type="button"
            onClick={() => setRecorrido('postorder')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              recorrido === 'postorder'
                ? 'bg-ink text-white border-ink'
                : 'bg-cream/60 text-ink border-cream-line hover:bg-cream'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Promedios por región</span>
          </button>
          <button
            type="button"
            onClick={() => setRecorrido('rama')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              recorrido === 'rama'
                ? 'bg-ink text-white border-ink'
                : 'bg-cream/60 text-ink border-cream-line hover:bg-cream'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>Ver solo una región</span>
          </button>
        </div>

        {recorrido === 'rama' && (
          <div className="flex flex-wrap gap-2 pt-1">
            {(regionesDisponibles.length
              ? regionesDisponibles
              : ['Altos', 'Centro', 'Frailesca', 'Selva', 'Soconusco']
            ).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegionSel(r)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  regionSel === r
                    ? 'bg-ok text-white border-ok'
                    : 'bg-white text-ink border-cream-line hover:bg-cream'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        {recorrido === 'postorder' && datos?.consolidado && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="rounded-xl bg-cream/70 p-3 border border-cream-line">
              <div className="text-[10px] font-bold uppercase text-ink-muted">Estado</div>
              <div className="text-sm font-extrabold text-ink">{datos.consolidado.estado}</div>
            </div>
            <div className="rounded-xl bg-navy-bg/60 p-3 border border-navy/15">
              <div className="text-[10px] font-bold uppercase text-navy">Lluvia promedio/día</div>
              <div className="text-sm font-extrabold text-navy">{datos.consolidado.promedio_precipitacion_mm} mm</div>
            </div>
            <div className="rounded-xl bg-terra-bg/60 p-3 border border-terra/15">
              <div className="text-[10px] font-bold uppercase text-terra">Temp. Máx promedio</div>
              <div className="text-sm font-extrabold text-terra">{datos.consolidado.promedio_temp_max_c} °C</div>
            </div>
            <div className="rounded-xl bg-warn-bg/60 p-3 border border-warn/15">
              <div className="text-[10px] font-bold uppercase text-warn">Días alerta crítica</div>
              <div className="text-sm font-extrabold text-warn">{datos.consolidado.dias_alerta_critica}</div>
            </div>
          </div>
        )}

        {error && <div className="p-3 rounded-xl bg-terra-bg text-terra text-xs font-bold">{error}</div>}

        <BarraTecnicaBigO
          visible={modoTecnico}
          metricas={datos?.metricas ?? null}
          justificacion="La jerarquía Región → Municipios se modela con un Árbol Binario de Búsqueda (BST): In-Order lista regiones/municipios en orden alfabético, Post-Order agrega promedios desde los hijos (municipios) hacia la raíz regional, y la consulta de Rama navega directamente al subárbol elegido."
        />
      </div>

      {/* Tarjetas jerárquicas */}
      {cargando ? (
        <div className="bg-white rounded-2xl border border-cream-line p-6 text-center text-xs text-ink-muted">
          Recorriendo regiones de Chiapas...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {listaRegiones.map((reg) => (
            <div key={reg.region} className="bg-white rounded-2xl border border-cream-line p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-cream-line pb-2.5">
                <div>
                  <h4 className="text-sm font-extrabold text-ink">Región {reg.region}</h4>
                  <span className="text-[11px] text-ink-muted">{reg.total_municipios} municipios monitoreados</span>
                </div>
                {reg.promedio_precipitacion_mm !== undefined && (
                  <div className="text-right">
                    <div className="text-xs font-extrabold text-navy">{reg.promedio_precipitacion_mm} mm/día</div>
                    <div className="text-[11px] font-semibold text-terra">{reg.promedio_temp_max_c} °C máx</div>
                  </div>
                )}
              </div>

              {reg.camino_busqueda_bst && modoTecnico && (
                <div className="text-[11px] font-mono text-navy bg-navy-bg/50 px-2.5 py-1 rounded-lg">
                  Ruta en BST: {reg.camino_busqueda_bst.join(' → ')}
                </div>
              )}

              <div className="space-y-2">
                {reg.municipios.map((m) => (
                  <div key={m.municipio} className="rounded-xl bg-cream/60 border border-cream-line p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-ink">{m.municipio}</div>
                      <div className="text-[11px] text-ink-muted">
                        Acumulado: {m.lluvia_acumulada_mm} mm • Máx día: {m.lluvia_maxima_dia_mm} mm
                      </div>
                    </div>
                    <div className="text-right text-[11px]">
                      <div className="font-bold text-ink">{m.promedio_temp_max_c}°C / {m.promedio_temp_min_c}°C</div>
                      <div className="text-ink-muted">Humedad {m.promedio_humedad_pct}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
