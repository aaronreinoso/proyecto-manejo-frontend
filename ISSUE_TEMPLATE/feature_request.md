---
name: ✨ Nueva Característica
about: Propón una nueva funcionalidad para el frontend
title: '[FEATURE] '
labels: enhancement
assignees: ''
---

## Descripción de la característica
<!-- Una descripción clara y concisa de la funcionalidad propuesta -->

---

## Motivación
<!-- ¿Por qué es necesaria esta característica? ¿Qué problema de usuario resuelve? -->

---

## Casos de uso

1. Como [tipo de usuario], quiero [objetivo] para [beneficio]
2. Como [tipo de usuario], quiero [objetivo] para [beneficio]

---

## Mockups o diseño propuesto
<!-- Añade mockups, wireframes, o ejemplos visuales de la característica -->

---

## Propuesta de implementación

### Componentes a crear/modificar
- [ ] Nuevo componente: `NombreComponente`
- [ ] Modificar componente existente: `ComponenteExistente`
- [ ] Nueva página/ruta: `/ruta/nueva`

### Estructura de componentes
```typescript
// Ejemplo de props o interfaces
interface ExampleProps {
  id: string;
  name: string;
  onAction: () => void;
}
```

### Flujo de usuario
1. Usuario entra a la página X
2. Usuario hace clic en Y
3. Se muestra Z
4. Usuario completa la acción

---

## Integración con backend

- [ ] ✅ Requiere nuevos endpoints en el backend
- [ ] ❌ No requiere cambios en el backend

**Si sí, especifica:**
- **Endpoints necesarios:**
```
GET /api/... - Descripción
POST /api/... - Descripción
```

- **Issue relacionado en el backend:** #___

---

## Consideraciones de diseño

### Responsive
- [ ] Debe funcionar en móvil
- [ ] Debe funcionar en tablet
- [ ] Debe funcionar en desktop
- [ ] Requiere diseño específico para cada tamaño

### Accesibilidad
- [ ] Debe ser accesible para lectores de pantalla
- [ ] Debe tener navegación por teclado
- [ ] Requiere textos alternativos para imágenes
- [ ] Debe cumplir con WCAG 2.1

### UX/UI
- [ ] Requiere animaciones o transiciones
- [ ] Necesita feedback visual para el usuario
- [ ] Debe mantener consistencia con el diseño actual

---

## Dependencias

**Librerías nuevas necesarias:**
- [ ] No requiere nuevas dependencias
- [ ] Sí, requiere: [nombre de la librería]

**Razón:**

---

## Impacto en componentes existentes
<!-- ¿Esta feature afectará componentes o páginas existentes? -->

---

## Estado y gestión de datos
<!-- ¿Cómo se manejará el estado? Context, Redux, Zustand, etc. -->

---

## Prioridad

- [ ] 🔥 Alta - Crítica
- [ ] 🟡 Media - Importante
- [ ] 🟢 Baja - Mejora incremental

---

## Alternativas consideradas
<!-- ¿Has considerado otras formas de implementar esto? -->

---

## Issues/PRs relacionados
<!-- Enlaza issues o PRs relacionados: #123 -->

---

## Ejemplos o referencias
<!-- ¿Hay otras aplicaciones que implementen algo similar? Añade links o capturas -->

---

## Checklist

- [ ] He buscado en los issues existentes para evitar duplicados
- [ ] He proporcionado mockups o descripciones visuales
- [ ] He considerado el responsive y accesibilidad
- [ ] He verificado si requiere cambios en el backend
- [ ] He definido la prioridad del issue

---

## Información adicional
<!-- Cualquier otro contexto relevante -->