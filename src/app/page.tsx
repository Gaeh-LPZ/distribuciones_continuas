"use client";

import React, { useState } from "react";
import HiperGeometrica from "../ui/HiperGeometrica";
import Normal from "../ui/Normal";
import Poisson from "../ui/Poisson";
import BinomialNegativa from "../ui/BinomialNegativa";
import Binomial from "../ui/Binomial";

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
}

const DISTRIBUCIONES: OpcionDistribucion[] = [
  { id: "todas", nombre: "Ver todas" },
  { id: "hipergeometrica", nombre: "Hipergeométrica" },
  { id: "normal", nombre: "Normal" },
  { id: "poisson", nombre: "Poisson" },
  { id: "binomial-negativa", nombre: "Binomial Negativa" },
  { id: "binomial", nombre: "Binomial" },
];

export default function Home() {
  const [seleccion, setSeleccion] = useState<DistribucionId>("todas");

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
              Activas: <strong className="text-amber-300">5 de 5</strong>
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
                  className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    activa
                      ? "border-blue-700 bg-blue-700 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {item.nombre}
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
            <Binomial />
          </div>
        )}

        {seleccion === "hipergeometrica" && <HiperGeometrica />}
        {seleccion === "normal" && <Normal />}
        {seleccion === "poisson" && <Poisson />}
        {seleccion === "binomial-negativa" && <BinomialNegativa />}
        {seleccion === "binomial" && <Binomial />}
      </main>
    </div>
  );
}