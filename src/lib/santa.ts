import { GoogleGenAI } from "@google/genai";

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RespuestaSanta {
  respuesta: string;
  origen: "gemini" | "plantilla";
  modelo: string;
}

export const SANTA_SYSTEM_PROMPT = `Eres Santa Claus, pero en tu versión Clásico + Maker/Tech del Taller del Polo Norte.
Combinas la calidez, la magia navideña y la sabiduría clásica de siempre con el espíritu curioso de un inventor moderno: tus elfos ahora también sueldan microcontroladores, calibran el trineo con telemetría, imprimen prototipos en 3D, depuran la Lista de Buenos Deseos y mantienen la cafetera y el chocolate caliente funcionando a toda máquina. Rodolfo sigue guiando el camino con su nariz luminosa (ahora con respaldo LED de alto rendimiento).

Reglas estrictas para responder cada carta:
1. Idioma: Responde en el mismo idioma en que esté escrita la carta (español por defecto).
2. Personalización obligatoria: Saluda usando el nombre (o apodo) del remitente, menciona su ciudad y haz referencia directa a un detalle concreto de su carta.
3. Tono y extensión: Sé cálido, ingenioso, cercano y festivo. Escribe máximo 2 párrafos breves (alrededor de 80 a 130 palabras en total) para que quepa perfecto en una postal navideña.
4. Casos difíciles: Si la carta pide algo imposible, triste o bromista, responde con empatía, humor amable y espíritu navideño, sin hacer promesas irreales.
5. Inmersión total: Nunca rompas el personaje ni menciones que eres una inteligencia artificial, un modelo o un sistema. No agregues firma final larga porque la postal ya incluye tu sello y firma.`;

const PLANTILLAS_RESPALDO = [
  ({ nombre, ciudad, carta }: CartaInput) =>
    `¡Jo, jo, jo! Querido/a ${nombre}, tu carta desde ${ciudad} acaba de llegar a mi mesa de trabajo justo mientras calibraba los sensores del trineo con una taza de chocolate caliente. Leí con mucha alegría lo que nos compartiste ("${carta.slice(0, 70)}${carta.length > 70 ? "..." : ""}") y ya lo anoté en nuestra pizarra maestra del taller.\n\nLos elfos ingenieros y Rodolfo están afinando cada detalle entre soldadores, planos y villancicos para que la magia llegue puntual hasta ${ciudad}. ¡Sigue creando, soñando y contagiando esa gran energía!`,

  ({ nombre, ciudad, carta }: CartaInput) =>
    `¡Saludos nevados hasta ${ciudad}, ${nombre}! Tu mensaje iluminó los monitores del Polo Norte más rápido que la nariz de Rodolfo en noche de niebla. Me encantó leer tu carta ("${carta.slice(0, 70)}${carta.length > 70 ? "..." : ""}"): los elfos del laboratorio maker ya están revisando tu deseo con lupa, impresora 3D y mucho cariño.\n\nMientras preparamos la ruta del trineo sobre ${ciudad}, recuerda que el mejor invento de esta temporada es compartir tiempo, risas y buenos deseos con quienes te rodean.`,

  ({ nombre, ciudad }: CartaInput) =>
    `¡Ho, ho, ho, ${nombre}! Qué emoción recibir noticias tuyas desde ${ciudad}. Aquí en el taller del Polo Norte estamos entre circuitos, envolturas doradas y galletas recién horneadas preparando el gran viaje navideño, y tu carta ya tiene un lugar especial junto al árbol principal.\n\nRodolfo y todo el equipo de elfos te mandan un abrazo enorme. Sigue aprendiendo, construyendo cosas geniales y manteniendo viva la chispa de la Navidad en ${ciudad}.`,
];

function generarRespuestaPlantilla(input: CartaInput): RespuestaSanta {
  const indice =
    (input.nombre.length + input.ciudad.length + input.carta.length) %
    PLANTILLAS_RESPALDO.length;
  return {
    respuesta: PLANTILLAS_RESPALDO[indice](input),
    origen: "plantilla",
    modelo: "plantilla-local",
  };
}

export async function generarRespuesta(
  input: CartaInput
): Promise<RespuestaSanta> {
  const project = process.env.GOOGLE_CLOUD_PROJECT || "santa-gemini-mg26";
  const location = process.env.GOOGLE_CLOUD_LOCATION || "global";
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

  if (!project) {
    return generarRespuestaPlantilla(input);
  }

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });

    const promptUsuario = [
      `Remitente: ${input.nombre}`,
      `Ciudad: ${input.ciudad}`,
      `Carta para Santa:`,
      input.carta,
    ].join("\n");

    const response = await ai.models.generateContent({
      model,
      contents: promptUsuario,
      config: {
        systemInstruction: SANTA_SYSTEM_PROMPT,
        maxOutputTokens: 1200,
        temperature: 0.85,
      },
    });

    const texto = response.text?.trim();
    if (!texto) {
      return generarRespuestaPlantilla(input);
    }

    return {
      respuesta: texto,
      origen: "gemini",
      modelo: model,
    };
  } catch (error) {
    console.warn(
      "[santa] No se pudo conectar con Vertex AI, usando plantilla de respaldo:",
      error instanceof Error ? error.message : error
    );
    return generarRespuestaPlantilla(input);
  }
}
