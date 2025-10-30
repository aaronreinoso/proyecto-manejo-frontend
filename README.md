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
- [Licencia](#licencia)

## Descripción

Este es un repositorio en el cual se desarrollará el Frontend para un sistema de gestión de cursos universitarios por facultades desarrollado con React y TypeScript. En este repositorio se proporcionará la interfaz de usuario, gestión de estado y comunicación con el backend


## Tecnologías

- **React 18** - Biblioteca de UI
- **TypeScript** - Superset de JavaScript con tipado estático
- **Vite** - Build tool y dev server
- **React Router** - Navegación entre páginas

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- Node.js (versión 18 o superior)
- pnpm 
- Git

## Instalación

1. Clona el repositorio:

```bash
git clone https://github.com/tu-usuario/proyecto-manejo-frontend.git
cd proyecto-manejo-frontend
```

2. Instala las dependencias:

```bash
pnpm install
```

3. Configura las variables de entorno:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus configuraciones.

## Scripts Disponibles

En el directorio del proyecto, puedes ejecutar:

### `pnpm run dev`

Abre el navegador en [http://localhost:5173](http://localhost:5173) La página se recargará automáticamente si haces cambios en el código.



## Estructura del Proyecto

```
proyecto-manejo-frontend/
├── public/
│   ├── vite.svg
│   └── react.svg
├── src/
│   ├── assets/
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

### Vite Plugins

El proyecto usa `@vitejs/plugin-react` que utiliza Babel para Fast Refresh.

Alternativamente, puedes usar `@vitejs/plugin-react-swc` que utiliza SWC para Fast Refresh, ofreciendo mejor rendimiento:

```bash
pnpm install @vitejs/plugin-react-swc --save-dev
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
pnpm run dev
```

2. Abre tu navegador en `http://localhost:5173`

3. Los cambios se reflejarán automáticamente gracias a Hot Module Replacement (HMR)

### Buenas Prácticas

- Mantén los componentes pequeños y enfocados en una sola responsabilidad
- Utiliza TypeScript para todos los archivos
- Documenta funciones y componentes complejos


## Repositorio Backend

Este frontend se conecta con el backend del proyecto. Encuentra el repositorio backend en:

[proyecto-manejo-backend](https://github.com/tu-usuario/proyecto-manejo-backend)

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