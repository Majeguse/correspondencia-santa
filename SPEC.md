# SPEC.md — La Correspondencia de Santa

## Objetivo
Construir y desplegar en Google Cloud Run la aplicación web **"La Correspondencia de Santa"**, donde cualquier persona puede escribir su carta navideña y recibir una respuesta personalizada en formato de postal de un **Santa Clásico + Maker/Tech**, impulsado por Gemini en Vertex AI (con respaldo automático a plantillas).

## Stack técnico
- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Estilos:** Tailwind CSS v4 + fuentes de Google Fonts (`Fredoka`, `Nunito`, `Caveat`) con diseño moderno, alegre y colorido pensado para niños (cielo invernal azul ártico, luces navideñas animadas, colinas nevadas, tarjetas redondeadas tipo 3D y postal con borde de bastón de caramelo)
- **IA / SDK:** `@google/genai` configurado con `vertexai: true` (sin API keys; usa ADC en local y cuenta de servicio IAM en Cloud Run)
- **Base de datos:** Cloud Firestore (`@google-cloud/firestore`, modo Native, colección `cartas`, autenticación por ADC / IAM)
- **Contenedor / Despliegue:** Docker multi-etapa (`output: 'standalone'`, puerto `8080`) en **Google Cloud Run**

## Funcionalidades
- **Formulario de carta (`src/app/page.tsx`):**
  - Campos: `Tu nombre o apodo`, `Tu ciudad` y `Tu carta para Santa` (con límite y contador de 500 caracteres).
  - Chips de sugerencias rápidas con ideas clásicas y maker/tech.
  - Botón `Enviar carta al Polo Norte` con estado de carga `"Los elfos están entregando tu carta..."`.
- **Buzón postal navideño:**
  - Pestaña **Postal de Santa**: muestra la respuesta en una postal con borde de bastón de caramelo, matasellos del Polo Norte, tipografía manuscrita y firma `"Santa Claus, Polo Norte"`.
  - Pestaña **Cartas recientes**: consulta `GET /api/cartas` (últimas 20 cartas guardadas en Firestore ordenadas por `createdAt` descendente) con botón manual `"Actualizar buzón"`.
- **Backend (`src/app/api/carta/route.ts`, `src/app/api/cartas/route.ts`, `src/lib/firestore.ts` y `src/lib/santa.ts`):**
  - `POST /api/carta`: valida campos no vacíos y máximo 500 caracteres, genera respuesta con `generarRespuesta` (Gemini `gemini-3.8-flash`) y guarda en Cloud Firestore (`cartas`). Si Firestore falla, registra el error y devuelve igual la respuesta de Santa.
  - `GET /api/cartas`: con `export const dynamic = "force-dynamic"`, devuelve las últimas 20 cartas (`id`, `nombre`, `ciudad`, `respuesta`, `personalidad`, `createdAt`).

## Estructura de archivos
- `src/app/page.tsx`: Interfaz principal en dos paneles con estética navideña y nieve sutil.
- `src/app/layout.tsx` y `src/app/globals.css`: Tipografías, paleta (rojo oscuro, verde pino, dorado y papel antiguo) y animaciones.
- `src/app/api/carta/route.ts`: Endpoints `POST` y `GET` para cartas.
- `src/lib/santa.ts`: `SANTA_SYSTEM_PROMPT` (Santa Clásico + Maker/Tech), cliente `@google/genai` con Vertex AI y plantillas de respaldo.
- `next.config.ts`: Configuración con `output: "standalone"`.
- `Dockerfile`, `.dockerignore`, `.gcloudignore`, `.gitignore`: Empaquetado para Cloud Run.

## Cómo correr en local
```bash
npm install
# (Opcional para usar Gemini en local con Vertex AI)
gcloud auth application-default login
gcloud config set project santa-gemini-mg26
gcloud auth application-default set-quota-project santa-gemini-mg26

npm run dev
```
Abrir `http://localhost:3000`.

## Cómo desplegar en Cloud Run
```bash
gcloud run deploy correspondencia-santa --source . --region us-central1 --allow-unauthenticated --set-env-vars "GOOGLE_CLOUD_PROJECT=santa-gemini-mg26,GOOGLE_CLOUD_LOCATION=global,GEMINI_MODEL=gemini-3.8-flash"
```

## Decisiones tomadas
- **Personalidad:** Santa Clásico + Maker/Tech (combina tradición del Polo Norte con electrónica, código, impresión 3D y café caliente).
- **Seguridad sin API Keys:** Se usa `vertexai: true` con ADC en local y cuenta de servicio IAM (`roles/aiplatform.user`) en Cloud Run.
- **Resiliencia:** Si la llamada a Vertex AI falla o no hay credenciales locales, `generarRespuesta` usa plantillas temáticas en español como respaldo automático.
- **Almacenamiento temporal:** Las cartas se guardan en memoria del servidor.

## Pendientes
- Guardar las cartas de forma permanente en **Cloud Firestore** (Clase 3 / Día 10).
