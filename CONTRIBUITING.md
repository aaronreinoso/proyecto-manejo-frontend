# Contribuir a Proyecto Manejo Frontend

Antes que nada, gracias por considerar contribuir a Proyecto Manejo. Son personas como tú las que hacen que este proyecto sea mejor para todos.

## Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [Primeros Pasos](#primeros-pasos)
- [¿Cómo Puedo Contribuir?](#cómo-puedo-contribuir)
  - [Reportar Bugs](#reportar-bugs)
  - [Sugerir Mejoras](#sugerir-mejoras)
  - [Tu Primera Contribución de Código](#tu-primera-contribución-de-código)
  - [Pull Requests](#pull-requests)
- [Proceso de Desarrollo](#proceso-de-desarrollo)
- [Guías de Estilo](#guías-de-estilo)
  - [Mensajes de Commit](#mensajes-de-commit)
  - [Guía de Estilo JavaScript/TypeScript](#guía-de-estilo-javascripttypescript)
  - [Guía de Estilo CSS](#guía-de-estilo-css)
- [Notas Adicionales](#notas-adicionales)

## Código de Conducta

Este proyecto y todos los que participan en él están regidos por nuestro Código de Conducta. Al participar, se espera que mantengas este código. Por favor reporta comportamientos inaceptables a [reinosaaaron@gmail.com].

## Primeros Pasos

Antes de comenzar:
- ¿Has leído el [README](README.md)?
- Revisa los [issues existentes](../../issues)
- Asegúrate de tener Node.js 18+ instalado

### Configurando tu entorno de desarrollo

1. Haz un fork del repositorio
2. Clona tu fork:
   ```bash
   git clone https://github.com/tu-usuario/proyecto-manejo-frontend.git
   cd proyecto-manejo-frontend
   ```
3. Agrega el repositorio original como upstream:
   ```bash
   git remote add upstream https://github.com/propietario-original/proyecto-manejo-frontend.git
   ```
4. Instala las dependencias:
   ```bash
   npm install
   ```
5. Crea una rama para tus cambios:
   ```bash
   git checkout -b feature/nombre-de-tu-feature
   ```

## ¿Cómo Puedo Contribuir?

### Reportar Bugs

Antes de crear reportes de bugs, por favor verifica la lista de issues ya que podrías descubrir que no necesitas crear uno. Cuando crees un reporte de bug, por favor incluye tantos detalles como sea posible:

**Antes de enviar un reporte de bug:**
- Verifica que estás usando la última versión
- Comprueba si el problema ya ha sido reportado
- Recopila información sobre el problema

**¿Cómo envío un buen reporte de bug?**

Los bugs se rastrean como [GitHub issues](../../issues). Crea un issue y proporciona la siguiente información:

- **Usa un título claro y descriptivo** para el issue
- **Describe los pasos exactos para reproducir el problema** con tanto detalle como sea posible
- **Proporciona ejemplos específicos** para demostrar los pasos
- **Describe el comportamiento que observaste** después de seguir los pasos
- **Explica qué comportamiento esperabas ver** y por qué
- **Incluye capturas de pantalla** si es posible
- **Si el problema está relacionado con el rendimiento**, incluye un perfil de captura con tu reporte
- **Incluye información de tu entorno**: versión del navegador, sistema operativo, etc.

### Sugerir Mejoras

Esta sección te guía para enviar una sugerencia de mejora, incluyendo nuevas características y mejoras menores a funcionalidades existentes.

**Antes de enviar una sugerencia de mejora:**
- Comprueba si ya existe una propuesta similar
- Determina en qué repositorio debe ir la sugerencia
- Verifica que tu idea encaje con el alcance y objetivos del proyecto

**¿Cómo envío una buena sugerencia de mejora?**

Las sugerencias de mejora se rastrean como [GitHub issues](../../issues). Crea un issue y proporciona la siguiente información:

- **Usa un título claro y descriptivo**
- **Proporciona una descripción paso a paso de la mejora sugerida** con tantos detalles como sea posible
- **Proporciona ejemplos específicos** para demostrar los pasos
- **Describe el comportamiento actual** y **explica qué comportamiento esperabas ver** y por qué
- **Incluye capturas de pantalla o GIFs animados** que ayuden a demostrar los pasos
- **Explica por qué esta mejora sería útil** para la mayoría de los usuarios

### Tu Primera Contribución de Código

¿No estás seguro por dónde empezar a contribuir? Puedes comenzar buscando estos issues:

- `good first issue` - issues que deberían requerir solo unas pocas líneas de código
- `help wanted` - issues que deberían ser un poco más complicados

### Pull Requests

El proceso descrito aquí tiene varios objetivos:

- Mantener la calidad del proyecto
- Solucionar problemas que son importantes para los usuarios
- Involucrar a la comunidad en el trabajo hacia el mejor proyecto posible
- Habilitar un sistema sostenible para que los mantenedores revisen las contribuciones

Por favor sigue estos pasos para que tu contribución sea considerada:

1. Sigue todas las instrucciones en [la plantilla de pull request](.github/PULL_REQUEST_TEMPLATE.md)
2. Sigue las [guías de estilo](#guías-de-estilo)
3. Después de enviar tu pull request, verifica que todos los [status checks](https://help.github.com/articles/about-status-checks/) estén pasando

**¿Qué pasa si los status checks fallan?**

Si un status check falla, y crees que el fallo no está relacionado con tu cambio, por favor deja un comentario en el pull request explicando por qué crees que el fallo no está relacionado. Un mantenedor re-ejecutará el status check por ti. Si concluimos que el fallo fue un falso positivo, entonces abriremos un issue para rastrear ese problema con nuestra suite de status checks.

Mientras los prerequisitos arriba deben ser satisfechos antes de que tus pull requests sean revisados, los revisores pueden pedirte que completes trabajo de diseño adicional, tests, u otros cambios antes de que tu pull request pueda ser finalmente aceptado.

## Proceso de Desarrollo

1. **Actualiza tu fork** antes de empezar a trabajar:
   ```bash
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```

2. **Crea una rama** para tu feature o fix:
   ```bash
   git checkout -b feature/mi-nueva-feature
   # o
   git checkout -b fix/mi-bug-fix
   ```

3. **Realiza tus cambios** siguiendo las guías de estilo

4. **Ejecuta los tests** para asegurar que no rompiste nada:
   ```bash
   npm run test
   npm run lint
   ```

5. **Haz commit de tus cambios** usando mensajes descriptivos:
   ```bash
   git add .
   git commit -m "Add: nueva funcionalidad X"
   ```

6. **Push a tu fork**:
   ```bash
   git push origin feature/mi-nueva-feature
   ```

7. **Abre un Pull Request** desde tu rama hacia `main` del repositorio original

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

## Notas Adicionales

### Labels de Issues y Pull Requests

Este proyecto usa los siguientes labels:

- `bug` - Algo no está funcionando
- `enhancement` - Nueva característica o solicitud
- `documentation` - Mejoras o adiciones a la documentación
- `good first issue` - Bueno para recién llegados
- `help wanted` - Atención extra es necesaria
- `question` - Más información es solicitada
- `wontfix` - Esto no será trabajado
- `duplicate` - Este issue o pull request ya existe
- `invalid` - Esto no parece correcto

### Revisión de Código

Todos los envíos, incluyendo envíos de miembros del proyecto, requieren revisión. Usamos GitHub pull requests para este propósito. Consulta la [documentación de GitHub](https://help.github.com/articles/about-pull-requests/) para más información sobre el uso de pull requests.

### Comunidad

¿Tienes preguntas? Únete a nuestra comunidad:

- Abre un [Discussion](../../discussions) en GitHub
- Únete a nuestro servidor de Discord (si aplica)
- Síguenos en Twitter (si aplica)

## Reconocimientos

Gracias a todos los que han contribuido a este proyecto. Tu esfuerzo y tiempo son muy apreciados.

---

Nuevamente, gracias por tu interés en contribuir a Proyecto Manejo. Esperamos trabajar contigo!