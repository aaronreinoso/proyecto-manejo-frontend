---
name: Nuevo Issue
about: Reporta un bug, solicita una característica o sugiere una mejora para el backend
title: ''
labels: ''
assignees: ''
---

##  Tipo de Issue

<!-- Marca con una "x" el tipo de issue correspondiente -->

- [ ]  Bug / Error
- [ ]  Nueva característica
- [ ]  Mejora de documentación
- [ ]  Mejora de rendimiento
- [ ]  Refactorización
- [ ]  Seguridad
- [ ]  Base de datos
- [ ]  Pregunta
- [ ]  Otro

---

## Descripción

<!-- Una descripción clara y concisa del issue -->

---

## Para Bugs - Información de reproducción

<!-- Completa esta sección SOLO si es un bug -->

### Pasos para reproducir

1. Hacer una petición a '...'
2. Con los siguientes parámetros '...'
3. Ver el error

### Comportamiento esperado

<!-- ¿Qué esperabas que sucediera? -->

### Comportamiento actual

<!-- ¿Qué está sucediendo actualmente? -->

### Detalles de la petición

**Endpoint afectado:**
```
Method: GET/POST/PATCH/DELETE
URL: /api/...
```

**Payload:**
```json
{
  "ejemplo": "datos"
}
```

**Respuesta del servidor:**
```json
{
  "statusCode": 500,
  "message": "Error message",
  "error": "Internal Server Error"
}
```

### Logs del servidor

```
[Nest] 12345  - 28/10/2024, 10:30:00   ERROR [ExceptionHandler] Error message
```

### Información del entorno

- **Node.js:** [ej. 18.17.0]
- **NestJS:** [ej. 10.0.0]
- **PostgreSQL:** [ej. 15.3]
- **Sistema Operativo:** [ej. Ubuntu 22.04]

---

## Para Nuevas Características - Propuesta

<!-- Completa esta sección SOLO si es una nueva característica -->

### Motivación

<!-- ¿Por qué es necesaria esta característica? ¿Qué problema resuelve? -->

### Casos de uso

1. Como [tipo de usuario], quiero [objetivo] para [beneficio]
2. Como [tipo de usuario], quiero [objetivo] para [beneficio]

### Propuesta de implementación

**Endpoints propuestos:**
```
POST /api/... - Descripción
GET /api/... - Descripción
PATCH /api/... - Descripción
DELETE /api/... - Descripción
```

**Estructura de datos:**
```typescript
// Entities, DTOs, interfaces
export class ExampleEntity {
  id: string;
  name: string;
  // ...
}
```

**Cambios en la base de datos:**
- [ ] Nueva tabla/entidad
- [ ] Modificación de tabla existente
- [ ] Nuevas relaciones
- [ ] Índices adicionales

**Dependencias externas:**
<!-- ¿Se necesitan nuevas librerías? -->

### Consideraciones

**Seguridad:**
- [ ] Requiere autenticación
- [ ] Requiere autorización específica
- [ ] Maneja datos sensibles

**Rendimiento:**
- [ ] Consultas complejas
- [ ] Necesita caché
- [ ] Procesamiento asíncrono

**Documentación:**
- [ ] README.md
- [ ] Swagger/OpenAPI
- [ ] Variables de entorno

---

## Impacto en el frontend

- [ ] ✅ Sí, requiere cambios en el frontend
- [ ] ❌ No requiere cambios en el frontend

**Si sí, describe los cambios necesarios:**

---

##  Prioridad

- [ ]  Alta - Crítica
- [ ]  Media - Importante
- [ ] Baja - Mejora incremental

---

## Posible solución

<!-- Si tienes alguna idea de cómo resolver/implementar esto, compártela aquí -->

---

## 🔗 Issues/PRs relacionados

<!-- Enlaza issues o PRs relacionados -->

---

## Capturas de pantalla o ejemplos

<!-- Añade capturas, logs, diagramas, mockups de API, etc. -->

---

## Checklist

- [ ] He buscado en los issues existentes para evitar duplicados
- [ ] He proporcionado toda la información relevante
- [ ] He definido la prioridad del issue
- [ ] He considerado el impacto en otras partes del sistema

---

## Información adicional

<!-- Cualquier otro contexto relevante -->