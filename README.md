# Image Aligner - Template Matching

Aplicación de escritorio para alinear imágenes usando template matching con OpenCV. Versión en TypeScript/Electron del proyecto Python original.

## Características

- **GUI moderna** con Electron y diseño tipo VSCode
- **Alineación de imágenes** usando detección de características (SIFT, ORB, AKAZE)
- **Template Matching** con soporte para rotación y escalado automático
- **Visualización en tiempo real** de referencia, objetivo y resultado
- **Exportación** de imágenes alineadas en múltiples formatos

## Requisitos Previos

- **Node.js** v18+ con npm
- **OpenCV** instalado en el sistema

### Instalar OpenCV (macOS)

```bash
brew install opencv
```

### Instalar OpenCV (Ubuntu/Debian)

```bash
sudo apt-get install libopencv-dev
```

### Instalar OpenCV (Windows)

Descarga e instala desde: https://opencv.org/releases/

## Instalación

```bash
cd /Users/carmonac/Projects/imgalign-ts
npm install
```

## Uso

### Desarrollo

```bash
npm run dev
```

### Compilar y ejecutar

```bash
npm run start
```

### Compilar TypeScript

```bash
npm run build
```

### Crear distribución

```bash
# Solo empaquetado
npm run pack

# Generar instalador
npm run dist
```

## Estructura del Proyecto

```
imgalign-ts/
├── src/
│   ├── main/              # Proceso principal de Electron
│   │   ├── main.ts        # Punto de entrada
│   │   └── imageAligner.ts # Lógica de alineación con OpenCV
│   ├── preload/           # Script preload para IPC
│   │   └── preload.ts
│   └── renderer/          # Proceso de renderizado
│       ├── index.html     # Interfaz de usuario
│       ├── styles.css     # Estilos
│       └── renderer.ts    # Lógica del frontend
├── dist/                  # Archivos compilados
├── release/              # Builds de distribución
└── package.json
```

## Métodos de Alineación

- **SIFT** (Scale-Invariant Feature Transform): Mejor para imágenes con diferentes escalas
- **ORB** (Oriented FAST and Rotated BRIEF): Más rápido, bueno para rotaciones
- **AKAZE** (Accelerated-KAZE): Balance entre velocidad y precisión

## Parámetros

- **Matches mínimos**: Número mínimo de coincidencias para considerar válida la alineación (5-100)
- **Ratio test**: Umbral para filtrar coincidencias falsas (0.5-0.9, recomendado: 0.75)

## Flujo de Trabajo

1. Cargar imagen de **referencia** (la imagen fija)
2. Cargar imagen **objetivo** (la imagen a alinear)
3. Ajustar parámetros según necesidad
4. Hacer clic en **🎯 Alinear Imágenes**
5. Ver el resultado y estadísticas de transformación
6. **💾 Exportar** el resultado si es satisfactorio

## Comparación con la versión Python

| Característica | Python | TypeScript |
|---------------|--------|------------|
| GUI | tkinter | Electron |
| OpenCV | opencv-python | @u4/opencv4nodejs |
| Lenguaje | Python 3 | TypeScript |
| Cross-platform | ✅ | ✅ |
| Empaquetado | PyInstaller | electron-builder |

## Tecnologías Utilizadas

- **Electron**: Framework para aplicaciones de escritorio
- **TypeScript**: Tipado estático para JavaScript
- **OpenCV**: Biblioteca de visión por computadora
- **Node.js**: Runtime JavaScript

## Troubleshooting

### Error al compilar opencv4nodejs

Si encuentras errores durante la instalación de opencv4nodejs:

```bash
# Asegúrate de tener OpenCV instalado en el sistema
brew info opencv  # macOS

# Si es necesario, compila manualmente
cd node_modules/@u4/opencv4nodejs
npm run build
```

### La aplicación no inicia

```bash
# Limpia y reinstala
rm -rf node_modules dist
npm install
npm run build
```

## Licencia

MIT

## Autor

Proyecto creado con Claude Code
