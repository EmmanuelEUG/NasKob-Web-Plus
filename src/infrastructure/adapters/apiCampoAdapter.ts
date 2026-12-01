import {
  RespuestaAlertasPila,
  RespuestaClimaArray,
  RespuestaMunicipioHashMap,
  RespuestaRegionesBST,
  RespuestaReportesCola,
  RespuestaRotacionLista,
  RespuestaUrgenciasHeap,
  ResumenCampo,
} from '@/domain/models/campo';

function obtenerBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/v1';
  const limpio = String(envUrl).replace(/\/+$/, '');
  return limpio.endsWith('/v1') ? limpio : `${limpio}/v1`;
}

async function solicitar<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = Number(import.meta.env.VITE_API_TIMEOUT_MS || 20000);
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const resp = await fetch(`${obtenerBaseUrl()}${ruta}`, {
      ...opciones,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(opciones?.headers || {}),
      },
    });
    const texto = await resp.text();
    let datos: Record<string, unknown> | null = null;
    if (texto) {
      try {
        datos = JSON.parse(texto);
      } catch {
        datos = null;
      }
    }
    if (!resp.ok) {
      const detalle =
        (typeof datos?.detalle === 'string' && datos.detalle) ||
        (typeof datos?.detail === 'string' && datos.detail) ||
        (typeof datos?.titulo === 'string' && datos.titulo) ||
        (typeof datos?.title === 'string' && datos.title) ||
        `Error del servidor (${resp.status})`;
      throw new Error(detalle);
    }
    return datos as T;
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('La consulta tardó demasiado. Intenta de nuevo.');
    }
    if (err instanceof TypeError) {
      throw new Error('Sin conexión con el servidor. Revisa tu internet e intenta de nuevo.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const apiCampoAdapter = {
  obtenerResumen(): Promise<ResumenCampo> {
    return solicitar<ResumenCampo>('/campo/resumen');
  },

  consultarClima(params: {
    algoritmo?: 'mergesort' | 'quicksort';
    ordenar_por?: string;
    orden?: 'asc' | 'desc';
    fecha?: string;
    campo_umbral?: string;
    umbral_min?: number;
    limite?: number;
    pagina?: number;
  }): Promise<RespuestaClimaArray> {
    const qs = new URLSearchParams();
    if (params.algoritmo) qs.set('algoritmo', params.algoritmo);
    if (params.ordenar_por) qs.set('ordenar_por', params.ordenar_por);
    if (params.orden) qs.set('orden', params.orden);
    if (params.fecha) qs.set('fecha', params.fecha);
    if (params.campo_umbral) qs.set('campo_umbral', params.campo_umbral);
    if (params.umbral_min !== undefined) qs.set('umbral_min', String(params.umbral_min));
    qs.set('limite', String(params.limite ?? 24));
    qs.set('pagina', String(params.pagina ?? 1));
    return solicitar<RespuestaClimaArray>(`/campo/clima?${qs.toString()}`);
  },

  listarAlertas(limite = 12): Promise<RespuestaAlertasPila> {
    return solicitar<RespuestaAlertasPila>(`/campo/alertas?limite=${limite}`);
  },

  crearAlerta(body: {
    fecha: string;
    region: string;
    municipio: string;
    tipo: string;
    mensaje: string;
    severidad: 'normal' | 'precaucion' | 'critica';
  }) {
    return solicitar('/campo/alertas', { method: 'POST', body: JSON.stringify(body) });
  },

  desapilarAlerta() {
    return solicitar('/campo/alertas/ultima', { method: 'DELETE' });
  },

  consultarRotacion(parcelaNombre: string, direccion: 'adelante' | 'atras' = 'adelante'): Promise<RespuestaRotacionLista> {
    const qs = new URLSearchParams({ parcela_nombre: parcelaNombre, direccion });
    return solicitar<RespuestaRotacionLista>(`/campo/rotacion?${qs.toString()}`);
  },

  agregarCicloRotacion(body: {
    parcela_nombre: string;
    temporada: string;
    cultivo: string;
    familia_botanica: string;
    impacto_nitrogeno: number;
    notas: string;
    posicion?: number;
  }) {
    return solicitar('/campo/rotacion', { method: 'POST', body: JSON.stringify(body) });
  },

  eliminarCicloRotacion(cicloId: string) {
    return solicitar(`/campo/rotacion/${encodeURIComponent(cicloId)}`, { method: 'DELETE' });
  },

  listarReportes(): Promise<RespuestaReportesCola> {
    return solicitar<RespuestaReportesCola>('/campo/reportes');
  },

  crearReporte(body: {
    municipio: string;
    parcela: string;
    cultivo: string;
    dano: string;
  }) {
    return solicitar('/campo/reportes', { method: 'POST', body: JSON.stringify(body) });
  },

  atenderSiguienteReporte() {
    return solicitar('/campo/reportes/atender', { method: 'POST' });
  },

  listarUrgencias(): Promise<RespuestaUrgenciasHeap> {
    return solicitar<RespuestaUrgenciasHeap>('/campo/urgencias');
  },

  crearUrgencia(body: {
    municipio: string;
    parcela: string;
    evento: string;
    prioridad: number;
    descripcion: string;
  }) {
    return solicitar('/campo/urgencias', { method: 'POST', body: JSON.stringify(body) });
  },

  atenderUrgenciaMaxima() {
    return solicitar('/campo/urgencias/atender', { method: 'POST' });
  },

  consultarRegiones(recorrido: 'inorder' | 'postorder' | 'rama', region?: string): Promise<RespuestaRegionesBST> {
    const qs = new URLSearchParams({ recorrido });
    if (region) qs.set('region', region);
    return solicitar<RespuestaRegionesBST>(`/campo/regiones?${qs.toString()}`);
  },

  buscarMunicipio(nombre: string, limite = 25): Promise<RespuestaMunicipioHashMap> {
    return solicitar<RespuestaMunicipioHashMap>(
      `/campo/municipios/${encodeURIComponent(nombre)}?limite=${limite}`
    );
  },

  reiniciarDemo() {
    return solicitar('/campo/reiniciar-demo', { method: 'POST' });
  },
};
