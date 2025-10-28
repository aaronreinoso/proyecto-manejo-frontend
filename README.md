# Proyecto Manejo - Frontend

Sistema de gestión para escuela de manejo desarrollado con React, TypeScript y Vite.

## Tabla de Contenidos

- [Descripción](#descripción)
- [Tecnologías](#tecnologías)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Scripts Disponibles](#scripts-disponibles)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Configuración](#configuración)
- [Variables de Entorno](#variables-de-entorno)
- [Desarrollo](#desarrollo)
- [Build para Producción](#build-para-producción)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

## Descripción

Frontend del sistema de gestión para escuela de manejo que permite administrar estudiantes, instructores, vehículos, clases y exámenes. Construido con React 18 y TypeScript para garantizar un código robusto y mantenible.

## Tecnologías

- **React 18** - Biblioteca de UI
- **TypeScript** - Superset de JavaScript con tipado estático
- **Vite** - Build tool y dev server
- **React Router** - Navegación entre páginas
- **ESLint** - Linter para mantener calidad de código

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- Node.js (versión 18 o superior)
- npm o yarn
- Git

## Instalación

1. Clona el repositorio:

```bash
git clone https://github.com/tu-usuario/proyecto-manejo-frontend.git
cd proyecto-manejo-frontend
```

2. Instala las dependencias:

```bash
npm install
```

3. Configura las variables de entorno:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus configuraciones.

## Scripts Disponibles

En el directorio del proyecto, puedes ejecutar:

### `npm run dev`

Inicia el servidor de desarrollo en modo watch. Abre [http://localhost:5173](http://localhost:5173) para verlo en el navegador.

La página se recargará automáticamente si haces cambios en el código.

### `npm run build`

Compila la aplicación para producción en la carpeta `dist`.

Optimiza la compilación para el mejor rendimiento. Los archivos son minificados y los nombres incluyen hashes.

### `npm run preview`

Previsualiza localmente la versión de producción después de ejecutar `npm run build`.

### `npm run lint`

Ejecuta ESLint para analizar el código y encontrar problemas.

### `npm run lint:fix`

Ejecuta ESLint y corrige automáticamente los problemas que sea posible.

## Estructura del Proyecto

```
proyecto-manejo-frontend/
├── public/
│   ├── vite.svg
│   └── react.svg
├── src/
│   ├── assets/
│   ├── components/
│   ├── App.tsx
│   ├── App.css
│   ├── main.tsx
│   └── index.css
├── .eslintrc.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── package.json
└── README.md
```

## Configuración

### ESLint

El proyecto incluye configuración de ESLint para React y TypeScript. La configuración básica se encuentra en `.eslintrc.js`.

Para una aplicación de producción, se recomienda habilitar reglas con type-aware:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])
```

### Vite Plugins

El proyecto usa `@vitejs/plugin-react` que utiliza Babel para Fast Refresh.

Alternativamente, puedes usar `@vitejs/plugin-react-swc` que utiliza SWC para Fast Refresh, ofreciendo mejor rendimiento:

```bash
npm install @vitejs/plugin-react-swc --save-dev
```

Actualiza `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
})
```

**Nota:** El React Compiler actualmente no es compatible con SWC. Ver [este issue](https://github.com/vitejs/vite-plugin-react/issues/428) para seguir el progreso.

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=Sistema de Manejo
```

**Importante:** Todas las variables de entorno deben comenzar con el prefijo `VITE_` para estar disponibles en el código del cliente.

## Desarrollo

1. Inicia el servidor de desarrollo:

```bash
npm run dev
```

2. Abre tu navegador en `http://localhost:5173`

3. Los cambios se reflejarán automáticamente gracias a Hot Module Replacement (HMR)

### Buenas Prácticas

- Usa componentes funcionales con hooks
- Mantén los componentes pequeños y enfocados en una sola responsabilidad
- Utiliza TypeScript para todos los archivos
- Implementa lazy loading para rutas y componentes grandes
- Documenta funciones y componentes complejos

## Build para Producción

Para crear una versión optimizada para producción:

```bash
npm run build
```

Los archivos optimizados se generarán en el directorio `dist/`.

Para probar la versión de producción localmente:

```bash
npm run preview
```

## Repositorio Backend

Este frontend se conecta con el backend del proyecto. Encuentra el repositorio backend en:

[proyecto-manejo-backend](https://github.com/tu-usuario/proyecto-manejo-backend)

## Contribuir

Las contribuciones son bienvenidas. Por favor, sigue estos pasos:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/NuevaCaracteristica`)
3. Commit tus cambios (`git commit -m 'Add: descripción del cambio'`)
4. Push a la rama (`git push origin feature/NuevaCaracteristica`)
5. Abre un Pull Request

### Convención de Commits

- `Add:` para nuevas características
- `Fix:` para corrección de bugs
- `Update:` para actualizaciones
- `Remove:` para eliminación de código
- `Refactor:` para refactorización de código

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## Autor y Colaboradores

Aaron Reinoso - [GitHub](https://github.com/aaronreinoso)
Javier Peña  - [GitHub](https://github.com/javierpea)
Kerly Chicaiza - [GitHub](https://github.com/kerly1811-mi)
Henry Lagua - [GitHub](https://github.com/Hlagua)
Pedro Supe - [GitHub](https://github.com/Daniel14S's)
Melany Cevallos - [GitHub](https://github.com/SalyC15's)

## Contacto

Para preguntas o sugerencias, por favor abre un issue en el repositorio.