# NasKob Web Plus — Aplicación Agrícola con Datos Satelitales NASA

Interfaz web PWA (React 19 + TypeScript + Tailwind CSS + MapLibre) para agricultores de Chiapas en el marco del reto **NASA Space Apps Challenge: _Field Shift: Adapting Farms with NASA Data_**.

**Autor:** Emmanuel Urbina Guerrero — Universidad Politécnica de Chiapas (IT2iD)  
**Backend:** [EmmanuelEUG/NasKob-API-Plus](https://github.com/EmmanuelEUG/NasKob-API-Plus)

## Módulos Principales
1. **Mis Parcelas y Evaluación de Rotación:** Delimitación de parcelas en mapa vectorial offline de Chiapas, historial de suelo, manejo/prioridades y comparación de escenarios agronómicos.
2. **Clima y Campo (Nuevo Módulo Integrado):** Diseñado en lenguaje sencillo para productores, respaldado por 7 estructuras de datos en tiempo real sobre 2,208 registros satelitales NASA POWER:
   - **Historial de Clima** *(Arreglo + MergeSort/QuickSort + Búsqueda Binaria y Lineal)*
   - **Avisos Recientes** *(Pila LIFO)*
   - **Rotación de Mi Tierra** *(Lista Doblemente Enlazada)*
   - **Reportes del Campo** *(Cola FIFO)*
   - **Atención Urgente** *(Cola con Prioridad — Binary Max-Heap)*
   - **Clima por Regiones** *(Árbol Binario de Búsqueda BST: In-Order, Post-Order y Rama)*
   - **Buscar Mi Municipio** *(Diccionario de Localización — HashMap propio $O(1)$)*
   - **Interruptor "Modo Técnico (Big-O)"** (apagado por defecto) para mostrar complejidad, tiempos en ms y estadísticas internas durante presentaciones académicas.

## Ejecución Local
```bash
npm install
npm run dev
```
