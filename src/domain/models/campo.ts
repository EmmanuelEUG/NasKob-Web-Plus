export interface MetricasEstructura {
  estructura: string;
  algoritmo: string;
  complejidad: string;
  tiempo_ms: number;
  elementos_procesados: number;
  comparaciones: number;
  operaciones_extra: Record<string, unknown>;
}

export interface ResumenCampo {
  fuente: string;
  reto_nasa: string;
  archivo_csv: string;
  total_registros: number;
  fecha_inicio: string;
  fecha_fin: string;
  regiones: string[];
  municipios: string[];
  dias_alerta_critica: number;
  dias_precaucion: number;
  estadisticas_hashmap: Record<string, number>;
}

export interface RegistroClima {
  fecha: string;
  region: string;
  municipio: string;
  latitud: number;
  longitud: number;
  precipitacion_mm: number;
  temp_max_c: number;
  temp_min_c: number;
  humedad_rel_pct: number;
  radiacion_mj: number;
  nivel_alerta: 'normal' | 'precaucion' | 'critica';
}

export interface RespuestaClimaArray {
  modo: 'ordenamiento' | 'busqueda_binaria' | 'busqueda_lineal';
  total_encontrados: number;
  pagina: number;
  limite: number;
  registros: RegistroClima[];
  metricas: MetricasEstructura;
}

export interface AlertaClimatica {
  id: string;
  secuencia: number;
  fecha: string;
  region: string;
  municipio: string;
  tipo: string;
  mensaje: string;
  severidad: 'normal' | 'precaucion' | 'critica';
}

export interface RespuestaAlertasPila {
  total_activas: number;
  cima: AlertaClimatica | null;
  alertas: AlertaClimatica[];
  metricas: MetricasEstructura;
}

export interface CicloRotacionCampo {
  id: string;
  parcela_nombre: string;
  orden: number;
  temporada: string;
  cultivo: string;
  familia_botanica: string;
  impacto_nitrogeno: number;
  notas: string;
}

export interface AnalisisSueloRotacion {
  total_ciclos: number;
  cultivos_distintos: number;
  balance_nitrogeno: number;
  alerta_monocultivo: boolean;
  repeticiones_detectadas: string[];
  diagnostico_suelo: string;
}

export interface RespuestaRotacionLista {
  parcela_nombre: string;
  parcelas_disponibles: string[];
  direccion: string;
  ciclos: CicloRotacionCampo[];
  analisis_suelo: AnalisisSueloRotacion;
  metricas: MetricasEstructura;
}

export interface ReporteCampo {
  id: string;
  secuencia: number;
  numero_reporte: string;
  municipio: string;
  parcela: string;
  cultivo: string;
  dano: string;
  estado: string;
}

export interface RespuestaReportesCola {
  total_en_fila: number;
  siguiente_por_atender: ReporteCampo | null;
  reportes: ReporteCampo[];
  metricas: MetricasEstructura;
}

export interface UrgenciaAgricola {
  id: string;
  municipio: string;
  parcela: string;
  evento: string;
  prioridad: number;
  descripcion: string;
}

export interface RespuestaUrgenciasHeap {
  total_urgencias: number;
  mas_urgente: UrgenciaAgricola | null;
  urgencias: UrgenciaAgricola[];
  metricas: MetricasEstructura;
}

export interface ResumenMunicipioBST {
  municipio: string;
  latitud: number;
  longitud: number;
  total_dias: number;
  promedio_precipitacion_mm: number;
  lluvia_acumulada_mm: number;
  lluvia_maxima_dia_mm: number;
  promedio_temp_max_c: number;
  promedio_temp_min_c: number;
  promedio_humedad_pct: number;
  dias_alerta_critica: number;
}

export interface RegionBST {
  region: string;
  total_municipios: number;
  total_registros?: number;
  promedio_precipitacion_mm?: number;
  promedio_temp_max_c?: number;
  dias_alerta_critica?: number;
  camino_busqueda_bst?: string[];
  municipios: ResumenMunicipioBST[];
}

export interface RespuestaRegionesBST {
  recorrido: 'inorder' | 'postorder' | 'rama';
  regiones?: RegionBST[];
  consolidado?: {
    estado: string;
    total_regiones: number;
    total_municipios: number;
    total_registros: number;
    promedio_precipitacion_mm: number;
    promedio_temp_max_c: number;
    dias_alerta_critica: number;
    regiones: RegionBST[];
  };
  rama?: RegionBST;
  metricas: MetricasEstructura;
}

export interface RespuestaMunicipioHashMap {
  municipio: string;
  region: string;
  latitud: number;
  longitud: number;
  resumen: {
    total_dias: number;
    lluvia_acumulada_mm: number;
    promedio_lluvia_mm: number;
    lluvia_maxima_dia_mm: number;
    promedio_temp_max_c: number;
    temp_maxima_historica_c: number;
    promedio_humedad_pct: number;
    dias_alerta_critica: number;
  };
  registros_recientes: RegistroClima[];
  metricas: MetricasEstructura;
}
