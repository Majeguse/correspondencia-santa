import { FieldValue } from "@google-cloud/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";
import { generarRespuesta } from "@/lib/santa";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const ciudad = typeof body.ciudad === "string" ? body.ciudad.trim() : "";
  const carta = typeof body.carta === "string" ? body.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400 }
    );
  }

  if (nombre.length > 80 || ciudad.length > 80) {
    return NextResponse.json(
      { error: "El nombre y la ciudad no deben superar los 80 caracteres." },
      { status: 400 }
    );
  }

  if (carta.length > 500) {
    return NextResponse.json(
      { error: "Tu carta no puede superar los 500 caracteres." },
      { status: 400 }
    );
  }

  const resultado = await generarRespuesta({ nombre, ciudad, carta });
  const personalidad = "Santa Clásico + Maker/Tech";
  let docId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  let guardadaEnFirestore = false;

  try {
    const db = getFirestore();
    const docRef = await db.collection("cartas").add({
      nombre: nombre.slice(0, 80),
      ciudad: ciudad.slice(0, 80),
      carta: carta.slice(0, 500),
      respuesta: resultado.respuesta,
      personalidad,
      origen: resultado.origen,
      modelo: resultado.modelo,
      createdAt: FieldValue.serverTimestamp(),
    });
    docId = docRef.id;
    guardadaEnFirestore = true;
  } catch (dbError) {
    console.error("No se pudo guardar la carta en Firestore:", dbError);
  }

  const cartaGuardada = {
    id: docId,
    nombre: nombre.slice(0, 80),
    ciudad: ciudad.slice(0, 80),
    respuesta: resultado.respuesta,
    personalidad,
    origen: resultado.origen,
    modelo: resultado.modelo,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json(
    {
      carta: cartaGuardada,
      respuesta: resultado.respuesta,
      origen: resultado.origen,
      modelo: resultado.modelo,
      guardadaEnFirestore,
    },
    { status: 201 }
  );
}
