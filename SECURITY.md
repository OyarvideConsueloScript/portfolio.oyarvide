# Seguridad

## Cómo reportar un problema

Escribí a **oyarvideconsuelo@gmail.com** con el asunto «Seguridad portfolio». Incluí la página afectada, los pasos para reproducirlo y, si podés, una captura. No publiques el detalle antes de recibir respuesta.

## Alcance

Sitio estático en HTML5, un CSS y JavaScript sin librerías, en español y en inglés.

- Sin backend, sin base de datos y sin formularios.
- Sin cuentas, cookies ni almacenamiento local.
- Sin analítica ni scripts de terceros.
- Sin claves, tokens ni secretos en el repo.
- Sin dependencias de paquetes. No hay `package.json`.
- Tipografía del sistema (Helvetica, con Arial de respaldo).

## Controles aplicados

| Control | Qué hace |
|---|---|
| CSP por `<meta>` en cada página | `default-src 'self'`, imágenes `self` y `data:`, scripts solo propios, `base-uri 'none'`, `form-action 'none'`, `object-src 'none'` |
| Enlaces externos con `target="_blank"` | Todos llevan `rel="noopener noreferrer"` |
| JavaScript sin `innerHTML` | El visor de certificados arma el DOM con nodos y atributos |
| Sin recursos externos | Imágenes, estilos y scripts salen del mismo origen |
| Sin datos personales de más | Solo el mail y los perfiles públicos que ya figuran en Contacto |

## Verificación

Antes de publicar se recorre cada página en celular y escritorio, y se revisa la consola: no debe haber errores ni violaciones de CSP. Los seis tipos de falla se resuelven así.

| Tipo | Qué se comprueba |
|---|---|
| Estado vacío | Con JavaScript desactivado el contenido se lee completo. Los casos sin dato no muestran huecos ni marcas |
| Entrada inválida | No hay campos de entrada. Una URL inexistente cae en el 404 del hosting |
| Flujo interrumpido | Tras la primera carga cada página funciona sin red. Cerrar el visor de certificados con Esc, clic o recarga no deja el scroll bloqueado |
| Acción repetida | Doble clic sobre un certificado abre un solo visor. Recargar o volver atrás no duplica nada |
| Estado desactualizado | No hay sesiones. Al actualizar un archivo se renueva la caché del navegador |
| Dependencia caída | Si una imagen no carga queda su texto alternativo. Si un enlace externo falla, solo falla ese enlace. La demo de Nova depende de un sitio externo |

## Si se suma un LLM al sitio

Hoy no hay ninguno. Antes de conectar uno, cada etapa del pipeline tiene su control mínimo.

| Etapa | Control mínimo |
|---|---|
| Antes del paso 1. Cadena de suministro | Versiones fijadas, `npm audit` o `pip-audit` en CI, modelo de fuente verificada, permisos mínimos para plugins y SDKs, claves solo en variables de entorno |
| 1. Tokenization | Validar y limitar el input en el servidor, normalizar Unicode (NFKC), quitar caracteres invisibles, límite de tasa y de tokens |
| 2. Image prep | Validar el tipo real del archivo, límites de tamaño, recomprimir y quitar metadatos, guardar fuera del webroot con nombres generados |
| 3. Embeddings. Data poisoning | Escritura restringida en la base vectorial, fuentes aprobadas con procedencia, índices separados por nivel de confianza, filtros por permisos al recuperar |
| 4. Text and image merge | Los mismos filtros en todas las modalidades, procedencia etiquetada en cada parte |
| 5. Context assembly. Prompt injection y contexto oculto | Instrucciones separadas de los datos, plantillas con roles, el backend valida cada acción que propone el modelo, confirmación humana en acciones sensibles, ningún secreto en el system prompt, contexto aislado por usuario |
| 6. Transformer layers | Asumir que el modelo puede fallar, versión del modelo fijada, pruebas de regresión de seguridad al cambiarla |
| 7. Attention | Si el usuario no debe verlo, no entra al contexto. Autorización en el servidor antes de armar el prompt |
| 8. Decoder output | Salida tratada como no confiable: sin `innerHTML`, Markdown sanitizado, JSON validado contra un esquema, nada de código generado sin sandbox, filtro de fugas |
| Transversal | Autenticación en el servidor, logs y alertas, topes de costo y de herramientas, pruebas adversariales continuas, plan de respuesta a incidentes |

Orden sugerido: secretos y límites de tasa, luego sanitización de salida y CSP, luego separación de instrucciones y datos con mínimo privilegio, luego aislamiento por usuario, luego validación de archivos, y por último monitoreo y respuesta a incidentes.
