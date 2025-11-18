---
name: 🐛 Reporte de Bug
about: Reporta un error o comportamiento inesperado en el frontend
title: '[BUG] '
labels: bug
assignees: ''
---

## Descripción del Bug
<!-- Una descripción clara y concisa del error -->

---

## Pasos para reproducir

1. Ve a la página '...'
2. Haz clic en '...'
3. Desplázate hasta '...'
4. Observa el error

---

## Comportamiento esperado
<!-- ¿Qué esperabas que sucediera? -->

---

## Comportamiento actual
<!-- ¿Qué está sucediendo actualmente? -->

---

## Capturas de pantalla o videos
<!-- Añade capturas de pantalla o videos del error. Es MUY útil para bugs visuales -->

---

## Errores de consola

**Errores en la consola del navegador:**
```
Error message here...
```

**Errores de red (si aplica):**
```
Failed to fetch: ...
Status: 404/500/etc
```

---

## Información del entorno

### Navegador
- [ ] Chrome (Versión: ___)
- [ ] Firefox (Versión: ___)
- [ ] Safari (Versión: ___)
- [ ] Edge (Versión: ___)
- [ ] Otro: ___

### Dispositivo
- [ ] Desktop (Sistema Operativo: ___)
- [ ] Tablet (Modelo: ___)
- [ ] Móvil (Modelo: ___)

**Tamaño de pantalla:** [ej. 1920x1080, 375x667]

**Versión del Frontend:**
- React: 18.x
- Node.js: [ej. 18.17.0]
- Navegador: [Chrome 120, Firefox 121, etc.]

---

## Componente o página afectada
<!-- ¿En qué componente o ruta ocurre el error? -->
**Ruta:** `/ruta/de/la/pagina`
**Componente:** `NombreDelComponente`

---

## Estado de la aplicación
<!-- ¿El usuario estaba autenticado? ¿Había datos cargados? -->

**Usuario autenticado:** 
- [ ] Sí
- [ ] No

**Estado relevante:**
```typescript
// Si es relevante, describe el estado de la aplicación
{
  user: {...},
  selectedCourse: {...}
}
```

---

## Integración con backend
- [ ] ✅ El error está relacionado con llamadas al backend
- [ ] ❌ El error es solo del frontend

**Si sí, proporciona detalles:**
- **Endpoint afectado:** `GET/POST/etc /api/...`
- **Respuesta del servidor:** 
```json
{
  "statusCode": 500,
  "message": "Error message"
}
```

---

## Responsive/UI
- [ ] El error ocurre en todos los tamaños de pantalla
- [ ] El error ocurre solo en móvil
- [ ] El error ocurre solo en tablet
- [ ] El error ocurre solo en desktop

---

## Frecuencia
- [ ] Siempre
- [ ] A veces
- [ ] Una sola vez
- [ ] Solo en ciertas condiciones (especificar):

---

## Prioridad

- [ ] 🔥 Alta - Crítica (rompe funcionalidad principal)
- [ ] 🟡 Media - Importante (afecta experiencia de usuario)
- [ ] 🟢 Baja - Mejora incremental o estética

---

## Posible solución
<!-- Si tienes alguna idea de cómo resolver esto, compártela aquí -->

---

## Issues/PRs relacionados
<!-- Enlaza issues o PRs relacionados: #123 -->

---

## Checklist

- [ ] He buscado en los issues existentes para evitar duplicados
- [ ] He proporcionado capturas de pantalla o videos
- [ ] He incluido errores de consola (si los hay)
- [ ] He especificado el navegador y dispositivo
- [ ] He definido la prioridad del issue

---

## Información adicional
<!-- Cualquier otro contexto relevante -->