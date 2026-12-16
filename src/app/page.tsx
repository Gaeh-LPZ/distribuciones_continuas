"use client";

import React, { useState } from "react";
import HiperGeometrica from "../ui/HiperGeometrica";
import Normal from "../ui/Normal";
import Poisson from "../ui/Poisson";
import BinomialNegativa from "../ui/BinomialNegativa";

type DistribucionId =
  | "todas"
  | "hipergeometrica"
  | "normal"
  | "poisson"
  | "binomial-negativa"
  | "binomial";

interface OpcionDistribucion {
  id: DistribucionId;
  nombre: string;
  disponible: boolean;
}

const DISTRIBUCIONES: OpcionDistribucion[] = [
  { id: "todas", nombre: "Ver todas", disponible: true },
  { id: "hipergeometrica", nombre: "Hipergeométrica", disponible: true },
  { id: "normal", nombre: "Normal", disponible: true },
  { id: "poisson", nombre: "Poisson", disponible: true },
  { id: "binomial-negativa", nombre: "Binomial Negativa", disponible: true },
  { id: "binomial", nombre: "Binomial", disponible: false },
];

export default function Home() {
  const [seleccion, setSeleccion] = useState<DistribucionId>("todas");
  const distribucionActual = DISTRIBUCIONES.find((d) => d.id === seleccion);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white border-b-4 border-amber-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Next.js · TypeScript · pnpm
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">
              Unificación de Distribuciones de Probabilidad
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Lógica matemática, validación de entradas, resultados y gráficas activas
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-slate-200">
              Activas: <strong className="text-amber-300">4</strong>
            </span>
            <span className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-slate-200">
              Pendiente: <strong className="text-slate-300">Binomial</strong>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
        <section
          aria-label="Selector de distribuciones"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          <div className="flex flex-wrap gap-2">
            {DISTRIBUCIONES.map((item) => {
              const activa = seleccion === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSeleccion(item.id)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
                    activa
                      ? "border-blue-700 bg-blue-700 text-white"
                      : item.disponible
                      ? "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                      : "border-dashed border-slate-300 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <span>{item.nombre}</span>
                  {!item.disponible && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        activa
                          ? "bg-blue-800 text-blue-100"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      Pendiente
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {seleccion === "todas" && (
          <div className="space-y-8">
            <HiperGeometrica />
            <Normal />
            <Poisson />
            <BinomialNegativa />
          </div>
        )}

        {seleccion === "hipergeometrica" && <HiperGeometrica />}
        {seleccion === "normal" && <Normal />}
        {seleccion === "poisson" && <Poisson />}
        {seleccion === "binomial-negativa" && <BinomialNegativa />}

        {seleccion === "binomial" && (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2 shadow-2xs">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              Pendiente de código / captura
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              {distribucionActual?.nombre}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Cuando te pasen el código o capturas de{" "}
              <strong>Binomial</strong>, lo sumamos a{" "}
              <code>lib/distribuciones.ts</code> y creamos su componente.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}