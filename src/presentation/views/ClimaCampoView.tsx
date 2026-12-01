import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  CloudSun,
  Bell,
  Sprout,
  ClipboardList,
  Flame,
  Map,
  MapPin,
  Cpu,
  RotateCcw,
} from 'lucide-react';
import { apiCampoAdapter } from '@/infrastructure/adapters/apiCampoAdapter';
import { ResumenCampo } from '@/domain/models/campo';
import { HistorialClimaTab } from '@/presentation/components/campo/HistorialClimaTab';
import { AvisosRecientesTab } from '@/presentation/components/campo/AvisosRecientesTab';
import { RotacionTierraTab } from '@/presentation/components/campo/RotacionTierraTab';
import { ReportesCampoTab } from '@/presentation/components/campo/ReportesCampoTab';
import { AtencionUrgenteTab } from '@/presentation/components/campo/AtencionUrgenteTab';
import { ClimaRegionesTab } from '@/presentation/components/campo/ClimaRegionesTab';
import { BuscarMunicipioTab } from '@/presentation/components/campo/BuscarMunicipioTab';

export type PestanaCampo =
  | 'historial'
  | 'avisos'
  | 'rotacion'
  | 'reportes'
  | 'urgencias'
  | 'regiones'
  | 'municipio';

interface ClimaCampoViewProps {
  alVolverDashboard: () => void;
}

const PESTANAS: { id: PestanaCampo; label: string; icono: React.ComponentType<{ className?: string }> }[] = [
  { id: 'historial', label: 'Historial de Clima', icono: CloudSun },
  { id: 'avisos', label: 'Avisos Recientes', icono: Bell },
  { id: 'rotacion', label: 'Rotación de Mi Tierra', icono: Sprout },
  { id: 'reportes', label: 'Reportes del Campo', icono: ClipboardList },
  { id: 'urgencias', label: 'Atención Urgente', icono: Flame },
  { id: 'regiones', label: 'Clima por Regiones', icono: Map },
  { id: 'municipio', label: 'Buscar Mi Municipio', icono: MapPin },
];

export const ClimaCampoView: React.FC<ClimaCampoViewProps> = ({ alVolverDashboard }) => {
  const [pestana, setPestana] = useState<PestanaCampo>('historial');
  const [modoTecnico, setModoTecnico] = useState<boolean>(false);
  const [resumen, setResumen] = useState<ResumenCampo | null>(null);
  const [reiniciando, setReiniciando] = useState(false);
  const [mensajeReset, setMensajeReset] = useState<string | null>(null);
  const [claveRefresco, setClaveRefresco] = useState(0);

  useEffect(() => {
    apiCampoAdapter
      .obtenerResumen()
      .then(setResumen)
      .catch(() => setResumen(null));
  }, []);

  const handleReiniciarDemo = async () => {
    setReiniciando(true);
    setMensajeReset(null);
    try {
      await apiCampoAdapter.reiniciarDemo();
      setClaveRefresco((n) => n + 1);
      setMensajeReset('Datos iniciales restaurados correctamente.');
      setTimeout(() => setMensajeReset(null), 3500);
    } catch {
      setMensajeReset('No se pudo restaurar la semilla inicial.');
    } finally {
      setReiniciando(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-cream text-ink flex flex-col">
      {/* Encabezado limpio y amigable */}
      <header className="sticky top-0 z-20 bg-white border-b border-cream-line px-4 py-3 shadow-xs">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={alVolverDashboard}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cream-line bg-cream/70 hover:bg-cream text-ink text-xs font-bold transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Mis Parcelas</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-ok-bg border border-ok/20 flex items-center justify-center">
                <CloudSun className="w-4 h-4 text-ok" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-extrabold text-ink leading-tight">
                  Clima y Campo
                </h1>
                <p className="text-[11px] text-ink-muted leading-tight">
                  Información satelital NASA para Chiapas
                </p>
              </div>
            </div>
          </div>

          {/* Interruptor discreto de Modo Técnico (apagado por defecto para el agricultor) */}
          <div className="flex items-center gap-2">
            {modoTecnico && (
              <button
                type="button"
                onClick={handleReiniciarDemo}
                disabled={reiniciando}
                className="px-2.5 py-1.5 rounded-lg border border-cream-line bg-cream/70 hover:bg-cream text-[11px] font-bold text-ink flex items-center gap-1"
                title="Restaurar datos iniciales de prueba"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${reiniciando ? 'animate-spin' : ''}`} />
                <span>Restaurar datos</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setModoTecnico((v) => !v)}
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                modoTecnico
                  ? 'bg-navy text-white border-navy shadow-xs'
                  : 'bg-white text-ink-muted border-cream-line hover:text-ink'
              }`}
              title="Mostrar estructuras de datos y complejidad Big-O"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Modo Técnico (Big-O)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="max-w-5xl w-full mx-auto px-4 py-5 space-y-5 flex-1">
        {/* Franja informativa NASA */}
        {resumen && (
          <div className="bg-gradient-to-r from-ink to-ink-light rounded-2xl p-4 sm:p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-maize">
                NASA Space Apps • {resumen.reto_nasa}
              </div>
              <div className="text-sm sm:text-base font-extrabold mt-0.5">
                {resumen.total_registros.toLocaleString('es-MX')} registros diarios en {resumen.municipios.length} municipios de Chiapas
              </div>
              <div className="text-[11px] text-white/80">
                Temporada {resumen.fecha_inicio} al {resumen.fecha_fin} • {resumen.dias_alerta_critica} eventos de alerta detectados
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-[11px] font-bold">
              <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20">
                5 Regiones
              </span>
              <span className="px-3 py-1 rounded-full bg-maize text-ink">
                Datos NASA POWER
              </span>
            </div>
          </div>
        )}

        {mensajeReset && (
          <div className="p-3 rounded-xl bg-ok-bg border border-ok/30 text-ok text-xs font-bold">
            {mensajeReset}
          </div>
        )}

        {/* Navegación por las 7 herramientas amigables */}
        <nav className="flex flex-wrap gap-2" aria-label="Herramientas de Clima y Campo">
          {PESTANAS.map(({ id, label, icono: Icono }) => {
            const activa = pestana === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPestana(id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                  activa
                    ? 'bg-ink text-white border-ink shadow-sm'
                    : 'bg-white text-ink border-cream-line hover:bg-cream/80'
                }`}
              >
                <Icono className={`w-4 h-4 ${activa ? 'text-maize' : 'text-ok'}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Vista de la pestaña activa */}
        <div key={`${pestana}-${claveRefresco}`}>
          {pestana === 'historial' && (
            <HistorialClimaTab
              modoTecnico={modoTecnico}
              fechaInicio={resumen?.fecha_inicio || '2026-05-01'}
              fechaFin={resumen?.fecha_fin || '2026-10-31'}
            />
          )}
          {pestana === 'avisos' && (
            <AvisosRecientesTab
              modoTecnico={modoTecnico}
              municipios={resumen?.municipios || []}
              regiones={resumen?.regiones || []}
            />
          )}
          {pestana === 'rotacion' && <RotacionTierraTab modoTecnico={modoTecnico} />}
          {pestana === 'reportes' && (
            <ReportesCampoTab
              modoTecnico={modoTecnico}
              municipios={resumen?.municipios || []}
            />
          )}
          {pestana === 'urgencias' && (
            <AtencionUrgenteTab
              modoTecnico={modoTecnico}
              municipios={resumen?.municipios || []}
            />
          )}
          {pestana === 'regiones' && (
            <ClimaRegionesTab
              modoTecnico={modoTecnico}
              regionesDisponibles={resumen?.regiones || []}
            />
          )}
          {pestana === 'municipio' && (
            <BuscarMunicipioTab
              modoTecnico={modoTecnico}
              municipios={resumen?.municipios || []}
            />
          )}
        </div>
      </main>
    </div>
  );
};
