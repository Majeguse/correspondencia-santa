"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

interface CartaItem {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  personalidad?: string;
  origen?: "gemini" | "plantilla";
  modelo?: string;
  createdAt: string | null;
}

const SUGERENCIAS_RAPIDAS = [
  {
    emoji: "🤖",
    etiqueta: "Robot navideño",
    texto: "Quiero aprender a programar y construir un robot navideño genial",
  },
  {
    emoji: "🚀",
    etiqueta: "Kit de ciencia",
    texto: "Deseo un kit de robótica y experimentos para armar en familia",
  },
  {
    emoji: "🐶",
    etiqueta: "Un perrito",
    texto: "Quiero un perro juguetón y mucha alegría para mi casa",
  },
  {
    emoji: "🎮",
    etiqueta: "Crear videojuegos",
    texto: "Quiero aprender a diseñar mis propios videojuegos y compartirlos",
  },
];

const COPOS = [
  { left: "4%", size: "1rem", duration: "12s", delay: "0s" },
  { left: "13%", size: "1.3rem", duration: "15s", delay: "2.5s" },
  { left: "24%", size: "0.95rem", duration: "13s", delay: "5s" },
  { left: "37%", size: "1.2rem", duration: "17s", delay: "1.2s" },
  { left: "51%", size: "1rem", duration: "14s", delay: "4s" },
  { left: "64%", size: "1.35rem", duration: "16s", delay: "1.8s" },
  { left: "77%", size: "0.95rem", duration: "11.5s", delay: "4.5s" },
  { left: "88%", size: "1.25rem", duration: "15s", delay: "0.7s" },
  { left: "95%", size: "1rem", duration: "13.5s", delay: "3.2s" },
];

const LUCES = [
  "#ef4444",
  "#fbbf24",
  "#10b981",
  "#38bdf8",
  "#f43f5e",
  "#fbbf24",
  "#34d399",
  "#60a5fa",
  "#ef4444",
  "#fbbf24",
  "#10b981",
  "#38bdf8",
];

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestana, setPestana] = useState<"postal" | "recientes">("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaItem | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaItem[]>([]);

  const cargarCartasRecientes = useCallback(async () => {
    setCargandoRecientes(true);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso si hay error de red al refrescar
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !ciudad.trim() || !carta.trim()) {
      setError("¡Falta un dato! Escribe tu nombre, tu ciudad y tu carta.");
      return;
    }

    setEnviando(true);
    setPestana("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          ciudad: ciudad.trim(),
          carta: carta.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error || "Los elfos tuvieron un contratiempo al enviar tu carta."
        );
        return;
      }

      const nueva: CartaItem = data.carta;
      setPostalActual(nueva);
      setCartasRecientes((prev) => [nueva, ...prev].slice(0, 20));
      setCarta("");
    } catch {
      setError("No se pudo contactar al Polo Norte. ¡Intenta otra vez!");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden pb-16">
      {/* Nieve brillante de fondo */}
      <div aria-hidden="true">
        {COPOS.map((copo, idx) => (
          <span
            key={idx}
            className="snowflake"
            style={{
              left: copo.left,
              fontSize: copo.size,
              animationDuration: copo.duration,
              animationDelay: copo.delay,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      {/* Colinas nevadas decorativas al fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 140"
          className="h-20 w-full sm:h-28"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(255,255,255,0.12)"
            d="M0,64 C240,120 480,10 720,64 C960,118 1200,20 1440,72 L1440,140 L0,140 Z"
          />
          <path
            fill="rgba(255,255,255,0.2)"
            d="M0,96 C300,40 600,130 900,82 C1150,42 1320,105 1440,90 L1440,140 L0,140 Z"
          />
        </svg>
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Cabecera alegre con guirnalda de luces */}
        <header className="relative mb-8 overflow-hidden rounded-3xl border-2 border-white/30 bg-gradient-to-r from-[#dc2626] via-[#e11d48] to-[#b91c1c] px-6 pb-6 pt-8 text-white shadow-2xl">
          {/* Guirnalda de luces navideñas */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 flex justify-around border-b border-black/15 bg-slate-950/20 px-4 py-1.5"
          >
            {LUCES.map((color, i) => (
              <span
                key={i}
                className="twinkle-bulb h-3 w-3 rounded-full"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 10px ${color}`,
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            ))}
          </div>

          <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {/* Ilustración SVG amigable de Santa */}
              <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 p-2 shadow-inner backdrop-blur sm:flex">
                <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
                  <circle cx="32" cy="36" r="18" fill="#fde68a" />
                  <path d="M14 34 C14 14, 50 14, 50 34 Z" fill="#ef4444" />
                  <rect x="12" y="29" width="40" height="7" rx="3.5" fill="#ffffff" />
                  <circle cx="50" cy="18" r="5" fill="#ffffff" />
                  <circle cx="25" cy="36" r="2.2" fill="#1e293b" />
                  <circle cx="39" cy="36" r="2.2" fill="#1e293b" />
                  <circle cx="32" cy="40" r="3" fill="#f87171" />
                  <path
                    d="M16 40 C16 56, 48 56, 48 40 C42 46, 22 46, 16 40 Z"
                    fill="#ffffff"
                  />
                </svg>
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-slate-900 shadow">
                  ✨ Buzón Mágico del Polo Norte
                </span>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white drop-shadow sm:text-4xl">
                  La Correspondencia de Santa
                </h1>
                <p className="mt-1 text-sm font-semibold text-rose-100">
                  ¡Escribe tu carta navideña! Santa y sus elfos inventores te responderán al instante.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl border-2 border-amber-300/80 bg-[#0f2e59]/90 px-4 py-3 shadow-lg sm:self-center">
              <span className="text-3xl" aria-hidden="true">
                📬
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Cartas guardadas
                </p>
                <p className="font-display text-2xl font-bold text-white">
                  {cartasRecientes.length}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Diseño en dos paneles */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Panel izquierdo: Formulario */}
          <section className="magic-card rounded-3xl p-6 lg:col-span-5">
            <div className="mb-5 flex items-center gap-3 border-b-2 border-sky-100 pb-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-2xl">
                ✏️
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#be123c]">
                  Escribe tu carta
                </h2>
                <p className="text-sm font-medium text-slate-600">
                  Usa un apodo y tu ciudad (sin datos personales).
                </p>
              </div>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-4">
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-bold text-slate-800"
                >
                  Tu nombre o apodo
                </label>
                <input
                  id="nombre"
                  type="text"
                  maxLength={80}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía, Mateo o tu apodo"
                  className="w-full rounded-2xl border-2 border-sky-200 bg-sky-50/60 px-4 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#e11d48] focus:bg-white focus:outline-none focus:ring-4 focus:ring-rose-200"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-bold text-slate-800"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  type="text"
                  maxLength={80}
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Bogotá, Medellín, Ciudad de México"
                  className="w-full rounded-2xl border-2 border-sky-200 bg-sky-50/60 px-4 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#e11d48] focus:bg-white focus:outline-none focus:ring-4 focus:ring-rose-200"
                  required
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-bold text-slate-800"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      carta.length >= 460
                        ? "bg-rose-100 text-rose-700"
                        : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    {carta.length}/500
                  </span>
                </div>
                <textarea
                  id="carta"
                  rows={4}
                  maxLength={500}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Santa, este año me gustaría..."
                  className="w-full resize-none rounded-2xl border-2 border-sky-200 bg-sky-50/60 px-4 py-3 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#e11d48] focus:bg-white focus:outline-none focus:ring-4 focus:ring-rose-200"
                  required
                />
              </div>

              {/* Chips divertidos de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  💡 Ideas rápidas (toca una)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SUGERENCIAS_RAPIDAS.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCarta(item.texto)}
                      className="flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3 py-2 text-left text-xs font-bold text-emerald-900 transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-100"
                    >
                      <span className="text-base">{item.emoji}</span>
                      <span>{item.etiqueta}</span>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-800"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="w-full cursor-pointer rounded-2xl border-b-4 border-[#9f1239] bg-gradient-to-r from-[#ef4444] to-[#e11d48] px-6 py-3.5 font-display text-base font-bold text-white shadow-lg transition hover:brightness-105 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {enviando
                  ? "Los elfos están entregando tu carta..."
                  : "Enviar carta al Polo Norte 🚀✉️"}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón con dos pestañas */}
          <section className="magic-card flex flex-col rounded-3xl p-6 lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-sky-100 pb-4">
              <div className="flex gap-2" role="tablist" aria-label="Buzón de Santa">
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestana === "postal"}
                  onClick={() => setPestana("postal")}
                  className={`cursor-pointer rounded-2xl px-4 py-2 font-display text-sm font-bold transition ${
                    pestana === "postal"
                      ? "bg-[#059669] text-white shadow-md"
                      : "bg-sky-100 text-slate-700 hover:bg-sky-200"
                  }`}
                >
                  💌 Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestana === "recientes"}
                  onClick={() => {
                    setPestana("recientes");
                    cargarCartasRecientes();
                  }}
                  className={`cursor-pointer rounded-2xl px-4 py-2 font-display text-sm font-bold transition ${
                    pestana === "recientes"
                      ? "bg-[#059669] text-white shadow-md"
                      : "bg-sky-100 text-slate-700 hover:bg-sky-200"
                  }`}
                >
                  🎄 Cartas recientes ({cartasRecientes.length})
                </button>
              </div>

              {pestana === "recientes" && (
                <button
                  type="button"
                  onClick={cargarCartasRecientes}
                  disabled={cargandoRecientes}
                  className="cursor-pointer rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 transition hover:bg-sky-100 disabled:opacity-50"
                >
                  {cargandoRecientes ? "Actualizando..." : "🔄 Actualizar buzón"}
                </button>
              )}
            </div>

            {pestana === "postal" ? (
              <div className="flex flex-1 flex-col justify-center">
                {enviando ? (
                  <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-sky-300 bg-sky-50/80 px-6 py-16 text-center">
                    <div className="mb-3 text-5xl animate-bounce" aria-hidden="true">
                      🛷✨
                    </div>
                    <p className="font-display text-2xl font-bold text-[#be123c]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      Santa está leyendo tu mensaje junto a Rodolfo y el árbol gigante.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="postcard-candy-border rounded-3xl p-2.5 shadow-xl">
                    <div className="rounded-2xl bg-[#fffdf7] p-6 sm:p-8">
                      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b-2 border-dashed border-amber-200 pb-4">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                            ✈ Correo Exprés · Polo Norte
                          </span>
                          <p className="mt-2.5 text-base font-bold text-slate-700">
                            Para:{" "}
                            <span className="text-[#be123c]">
                              {postalActual.nombre}
                            </span>{" "}
                            <span className="text-slate-500">
                              ({postalActual.ciudad})
                            </span>
                          </p>
                        </div>

                        {/* Sello postal colorido */}
                        <div className="flex h-16 w-16 rotate-3 flex-col items-center justify-center rounded-xl border-2 border-dashed border-rose-400 bg-amber-50 text-center shadow">
                          <span className="text-2xl leading-none" aria-hidden="true">
                            🦌
                          </span>
                          <span className="mt-1 text-[9px] font-extrabold uppercase tracking-tight text-rose-700">
                            Polo Norte
                          </span>
                        </div>
                      </div>

                      <div className="whitespace-pre-line font-handwriting text-2xl leading-relaxed text-slate-800 sm:text-[27px]">
                        {postalActual.respuesta}
                      </div>

                      <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t-2 border-dashed border-amber-200 pt-4">
                        <div>
                          <p className="font-handwriting text-2xl font-bold text-[#be123c]">
                            Santa Claus, Polo Norte
                          </p>
                          <p className="text-xs font-semibold text-slate-500">
                            {postalActual.origen === "gemini"
                              ? `✨ Escrita con magia de Gemini (${postalActual.modelo})`
                              : "✨ Archivo clásico del Taller Maker"}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-900">
                          ⭐ {postalActual.personalidad || "Santa Clásico + Maker/Tech"}
                        </span>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-sky-300 bg-gradient-to-b from-sky-50 to-white px-6 py-16 text-center">
                    <span className="mb-3 text-5xl" aria-hidden="true">
                      🎅🎁
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#be123c]">
                      ¡Tu buzón mágico está listo!
                    </h3>
                    <p className="mt-2 max-w-md text-sm font-semibold text-slate-600">
                      Completa el formulario de la izquierda y presiona enviar para recibir tu postal firmada por Santa Claus.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="max-h-[540px] flex-1 space-y-3 overflow-y-auto pr-1">
                {cartasRecientes.length === 0 ? (
                  <div className="rounded-3xl border-2 border-dashed border-sky-300 bg-sky-50/70 px-6 py-12 text-center text-sm font-semibold text-slate-600">
                    Todavía no hay cartas guardadas en el libro de Santa. ¡Sé el primero en escribir!
                  </div>
                ) : (
                  cartasRecientes.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => {
                        setPostalActual(item);
                        setPestana("postal");
                      }}
                      className="cursor-pointer rounded-2xl border-2 border-sky-100 bg-sky-50/50 p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-base font-bold text-[#be123c]">
                          {item.nombre}{" "}
                          <span className="font-sans text-sm font-semibold text-slate-500">
                            · {item.ciudad}
                          </span>
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                            {item.personalidad || "Santa Clásico + Maker/Tech"}
                          </span>
                          {item.createdAt && (
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-500 shadow-sm">
                              {new Date(item.createdAt).toLocaleTimeString("es-ES", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm font-semibold text-emerald-800">
                        🎅 {item.respuesta}
                      </p>
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
