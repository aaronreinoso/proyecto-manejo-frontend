# Contribuir a Proyecto Manejo Frontend

Antes que nada, gracias por considerar contribuir a Proyecto Manejo. Son personas como tú las que hacen que este proyecto sea mejor para todos.

## Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [Primeros Pasos](#primeros-pasos)
- [¿Cómo Puedo Contribuir?](#cómo-puedo-contribuir)
  - [Reportar Bugs](#reportar-bugs)
  - [Sugerir Mejoras](#sugerir-mejoras)
  - [Pull Requests](#pull-requests)
- [Proceso de Desarrollo](#proceso-de-desarrollo)
- [Guías de Estilo](#guías-de-estilo)
  - [Mensajes de Commit](#mensajes-de-commit)
  - [Guía de Estilo JavaScript/TypeScript](#guía-de-estilo-javascripttypescript)
  - [Guía de Estilo CSS](#guía-de-estilo-css)


## Código de Conducta

Este proyecto y todos los que participan en él están regidos por nuestro Código de Conducta. Al participar, se espera que mantengas este código. Por favor reporta comportamientos inaceptables a [reinosaaaron@gmail.com].

## Primeros Pasos

Antes de comenzar:
- ¿Has leído el [README](README.md)?
- Revisa los [issues existentes](../../issues)
- Asegúrate de tener Node.js 18+ instalado

### Configuración del Entorno de Desarrollo

Leer el README.md y configurar el `.env`

## ¿Cómo Puedo Contribuir?

### Reportar Bugs

Los bugs se rastrean como issues de GitHub. Antes de crear un nuevo issue de bug:

**Verifica que el bug no haya sido reportado:**
- Busca en los [issues existentes](../../issues)
- Si encuentras un issue abierto que describe el mismo problema, agrega un comentario en lugar de crear uno nuevo
- Utilizar la plantilla (ISSUE_TEMPLATE.md)

### Sugerir Mejoras

Las sugerencias de mejoras también se rastrean como issues de GitHub.

**Antes de sugerir una mejora:**
- Verifica que la sugerencia no exista ya
- Asegúrate de que la mejora está alineada con los objetivos del proyecto

**¿Cómo escribir una buena sugerencia de mejora?**

- Utilizar la plantilla (ISSUE_TEMPLATE.md)

### Pull Requests

1. Sigue las [guías de estilo](#.github)
2. Actualiza la documentación según sea necesario
3. Vincula el issue relacionado en tu PR

**Proceso de Pull Request:**

1. Crea tu rama desde `develop`:
   ```bash
   git checkout -b feature/mi-feature main
   ```
2. Realiza tus cambios y commits
3. Asegúrate de que todo funcione
4. Push a tu rama:
   ```bash
   git push origin feature/mi-feature
   ```
5. Abre un Pull Request con:
   - Título descriptivo
   - Descripción detallada de los cambios
   - Referencia al issue relacionado
   - Capturas de pantalla si aplica
   - Recuerda realizar tu PR hacia develop


## Proceso de Desarrollo

### Flujo de trabajo

### 1. Configuración Inicial
```bash
# Clonar el repositorio
git clone https://github.com/aaronreinoso/proyecto-manejo-frontend.git
cd proyecto-manejo-frontend

# Instalar dependencias
pnpm install

# Crear archivo de variables de entorno
cp .env.example .env
# Editar el archivo .env con tus configuraciones

# Ejecutar la aplicación en modo desarrollo
pnpm run dev
```

### 2. Crear una Rama de Feature
```bash
# Cambiarse a la rama develop
git checkout develop

# Actualizar develop con los últimos cambios
git pull origin develop

# Crear nueva rama desde develop
git checkout -b feature/nombre-descriptivo
```
### 4. Commit de Cambios
```bash
# Ver archivos modificados
git status

# Agregar archivos al staging
git add .

# Realizar commit con mensaje descriptivo
git commit -m "Add: descripción del cambio"
```

### 5. Actualizar tu Rama con Develop
```bash
# Cambiarse a develop
git checkout develop

# Traer los últimos cambios
git pull origin develop

# Regresar a tu rama
git checkout feature/nombre-descriptivo

# Fusionar cambios de develop
git merge develop
```

### 6. Subir Cambios
```bash
# Subir tu rama al repositorio
git push origin feature/nombre-descriptivo
```

### 7. Crear Pull Request

1. Ve al repositorio en GitHub
2. Haz clic en "Compare & pull request"
3. **Asegúrate de que el PR apunte a la rama `develop`**
4. Completa la descripción del PR usando la plantilla (PULL_REQUEST_TEMPLATE.md)
5. Solicita revisión del equipo


### Convenciones de Ramas

- `feature/*` - Nuevas características
- `fix/*` - Corrección de bugs
- `refactor/*` - Refactorización de código
- `docs/*` - Cambios en documentación
- `test/*` - Adición o modificación de tests

## Guías de Estilo

### Mensajes de Commit

- Usa el tiempo presente ("Add feature" no "Added feature")
- Usa el modo imperativo ("Move cursor to..." no "Moves cursor to...")
- Limita la primera línea a 72 caracteres o menos
- Referencia issues y pull requests libremente después de la primera línea
- Considera comenzar el mensaje de commit con un prefijo aplicable:
  - `Add:` cuando agregues una nueva característica
  - `Fix:` cuando corrijas un bug
  - `Update:` cuando actualices una característica existente
  - `Remove:` cuando elimines código o archivos
  - `Refactor:` cuando refactorices código sin cambiar funcionalidad
  - `Docs:` cuando solo cambies documentación
  - `Style:` cuando hagas cambios de formato que no afecten el código
  - `Test:` cuando agregues o modifiques tests
  - `Chore:` para cambios en el proceso de build o herramientas auxiliares

**Ejemplos:**
```
Add: implementar sistema de autenticación con JWT
Fix: corregir error en validación de formulario de registro
Update: mejorar diseño responsive del header
Refactor: simplificar lógica de componente UserProfile
Docs: actualizar guía de instalación en README
```

### Guía de Estilo JavaScript/TypeScript

- Usa 2 espacios para indentación
- Usa comillas simples para strings
- Prefiere `const` sobre `let`, evita `var`
- Usa arrow functions cuando sea apropiado
- Usa TypeScript para todos los archivos nuevos
- Documenta funciones complejas con JSDoc
- Nombra componentes usando PascalCase
- Nombra funciones y variables usando camelCase
- Usa nombres descriptivos y significativos

**Ejemplo:**
```typescript
// Bien
const calculateTotalPrice = (items: CartItem[]): number => {
  return items.reduce((total, item) => total + item.price, 0);
};

// Mal
var calc = function(i) {
  var t = 0;
  for (var x = 0; x < i.length; x++) {
    t = t + i[x].price;
  }
  return t;
};
```

### Guía de Estilo CSS

- Usa nombres de clases descriptivos
- Prefiere CSS Modules o styled-components sobre CSS global
- Usa Tailwind utility classes cuando sea apropiado
- Mantén los selectores simples y específicos
- Organiza las propiedades en orden lógico

**Ejemplo:**
```css
/* Bien */
.user-profile-card {
  display: flex;
  flex-direction: column;
  padding: 1rem;
  background-color: #ffffff;
  border-radius: 8px;
}

/* Mal */
.upc {
  border-radius: 8px;
  display: flex;
  background-color: #ffffff;
  padding: 1rem;
  flex-direction: column;
}
```



### Revisión de Código

Todos los envíos, incluyendo envíos de miembros del proyecto, requieren revisión. Usamos GitHub pull requests para este propósito. Consulta la [documentación de GitHub](https://help.github.com/articles/about-pull-requests/) para más información sobre el uso de pull requests.


## Reconocimientos

Gracias a todos los que han contribuido a este proyecto. Tu esfuerzo y tiempo son muy apreciados.

---

Nuevamente, gracias por tu interés en contribuir a Proyecto Manejo. Esperamos trabajar contigo!