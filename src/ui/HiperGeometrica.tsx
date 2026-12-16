"use client";

import React, { useEffect, useState } from "react";
import {
  calcularHipergeometrica,
  type ModoHiper,
  type ResultadoHiper,
} from "../lib/distribuciones";

type PestanaActiva = "grafica" | "tabla" | "procedimiento" | "momentos";

const MODOS_PROBABILIDAD: ModoHiper[] = [
  "Exactamente k",
  "Al menos k",
  "Como máximo k",
  "Más de k",
  "Menos de k",
  "Entre a y b (incluidos)",
];

function etiquetaModo(modo: ModoHiper, aVal: string, bVal: string): string {
  const a = aVal.trim() || "k";
  const b = bVal.trim() || "b";
  switch (modo) {
    case "Exactamente k":
      return `Exactamente k: P(X=${a})`;
    case "Al menos k":
      return `Al menos k: P(X≥${a})`;
    case "Como máximo k":
      return `Como máximo k: P(X≤${a})`;
    case "Más de k":
      return `Más de k: P(X>${a})`;
    case "Menos de k":
      return `Menos de k: P(X<${a})`;
    case "Entre a y b (incluidos)":
      return `Entre a y b: P(${a}≤X≤${b})`;
  }
}

function AyudaTooltip({ mensaje }: { mensaje: string }) {
  return (
    <span className="group relative inline-flex items-center ml-2 align-middle">
      <button
        type="button"
        aria-label="Ayuda del campo"
        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-orange-600 hover:bg-amber-200 focus:outline-none cursor-help"
      >
        ?
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-full top-1/2 z-30 ml-2 w-64 -translate-y-1/2 rounded-md bg-slate-900 px-3 py-2 text-left text-xs font-normal leading-relaxed text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {mensaje}
      </span>
    </span>
  );
}

function GraficaHiperSvg({
  xs,
  ps,
  elegidos,
}: {
  xs: number[];
  ps: number[];
  elegidos: number[];
}) {
  if (!xs.length) {
    return (
      <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center text-xs text-slate-500">
        Calcula un ejercicio para visualizar la distribución hipergeométrica.
      </div>
    );
  }

  const elegidosSet = new Set(elegidos);
  const maxP = Math.max(...ps, 0.01);
  const w = 640;
  const h = 250;
  const padL = 48;
  const padR = 16;
  const padT = 22;
  const padB = 36;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const pasoX = plotW / xs.length;
  const barW = Math.max(4, pasoX * 0.68);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto max-h-[270px]"
        role="img"
        aria-label="Gráfica de barras de probabilidad hipergeométrica"
      >
        {/* Líneas guía horizontales */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padT + plotH * (1 - frac);
          return (
            <g key={frac}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray={frac === 0 ? undefined : "3 3"}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#64748b"
              >
                {(frac * maxP * 100).toFixed(1)}%
              </text>
            </g>
          );
        })}

        {/* Barras */}
        {xs.map((kVal, idx) => {
          const prob = ps[idx];
          const barH = (prob / maxP) * plotH;
          const xCenter = padL + idx * pasoX + pasoX / 2;
          const xLeft = xCenter - barW / 2;
          const yTop = padT + plotH - barH;
          const marcado = elegidosSet.has(kVal);

          return (
            <g key={kVal}>
              <rect
                x={xLeft}
                y={yTop}
                width={barW}
                height={Math.max(0, barH)}
                rx={2}
                fill={marcado ? "#1d4ed8" : "#cbd5e1"}
              />
              {xs.length <= 16 && prob > 0 && (
                <text
                  x={xCenter}
                  y={Math.max(12, yTop - 4)}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#0f172a"
                >
                  {(prob * 100).toFixed(1)}%
                </text>
              )}
              {(xs.length <= 24 || idx % Math.ceil(xs.length / 15) === 0) && (
                <text
                  x={xCenter}
                  y={h - 14}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="#334155"
                >
                  {kVal}
                </text>
              )}
            </g>
          );
        })}

        <text
          x={padL + plotW / 2}
          y={h - 2}
          textAnchor="middle"
          fontSize="10.5"
          fill="#64748b"
        >
          k · Éxitos en la muestra
        </text>
      </svg>
    </div>
  );
}

export default function HiperGeometrica() {
  const [N, setN] = useState("12");
  const [m, setM] = useState("4");
  const [n, setNmuestra] = useState("3");
  const [modo, setModo] = useState<ModoHiper>("Al menos k");
  const [kOrA, setKOrA] = useState("2");
  const [b, setB] = useState("3");
  const [pestana, setPestana] = useState<PestanaActiva>("grafica");
  const [salida, setSalida] = useState<ResultadoHiper>(() =>
    calcularHipergeometrica("12", "4", "3", "Al menos k", "2", "3")
  );

  const limiteBHabilitado = modo === "Entre a y b (incluidos)";

  const ejecutarCalculo = (
    nVal = N,
    mVal = m,
    muestraVal = n,
    modoVal = modo,
    aVal = kOrA,
    bVal = b
  ) => {
    setSalida(
      calcularHipergeometrica(nVal, mVal, muestraVal, modoVal, aVal, bVal)
    );
  };

  useEffect(() => {
    ejecutarCalculo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const manejarNuevo = () => {
    setN("");
    setM("");
    setNmuestra("");
    setModo("Exactamente k");
    setKOrA("");
    setB("");
    setSalida(calcularHipergeometrica("", "", "", "Exactamente k", "", ""));
  };

  const manejarEjemplo = () => {
    setN("12");
    setM("4");
    setNmuestra("3");
    setModo("Al menos k");
    setKOrA("2");
    setB("3");
    setSalida(
      calcularHipergeometrica("12", "4", "3", "Al menos k", "2", "3")
    );
  };

  const manejarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ejecutarCalculo();
  };

  return (
    <section
      aria-label="Distribución hipergeométrica"
      className="w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-900 shadow-sm overflow-hidden"
    >
      <header className="bg-slate-900 px-6 py-4 text-white border-b-4 border-amber-500">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              HiperGeo · Distribución hipergeométrica
            </h2>
            <p className="text-xs text-slate-300">
              Muestreo aleatorio sin reemplazo · Cálculo, procedimiento y visualización
            </p>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-amber-300 border border-slate-700">
            Variable aleatoria discreta
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5">
        <form
          onSubmit={manejarSubmit}
          className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 shadow-2xs"
        >
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Datos del problema
              </h3>
              <p className="text-xs text-slate-500">
                Muestreo aleatorio sin reemplazo
              </p>
            </div>

            <div>
              <label className="flex items-center text-xs font-bold text-slate-800 mb-1">
                <span>N · Tamaño de la población</span>
                <AyudaTooltip mensaje="N es el número TOTAL de elementos. Ejemplo: si hay 20 focos en una caja, N = 20." />
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={N}
                onChange={(e) => setN(e.target.value)}
                placeholder="Ej. 12"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center text-xs font-bold text-slate-800 mb-1">
                <span>m · Elementos de clase A</span>
                <AyudaTooltip mensaje="m es cuántos elementos tienen la característica que buscas." />
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={m}
                onChange={(e) => setM(e.target.value)}
                placeholder="Ej. 4"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center text-xs font-bold text-slate-800 mb-1">
                <span>n · Tamaño de la muestra</span>
                <AyudaTooltip mensaje="n es cuántos elementos seleccionas SIN reemplazo." />
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={n}
                onChange={(e) => setNmuestra(e.target.value)}
                placeholder="Ej. 3"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Tipo de probabilidad
              </label>
              <select
                value={modo}
                onChange={(e) => setModo(e.target.value as ModoHiper)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {MODOS_PROBABILIDAD.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {etiquetaModo(opcion, kOrA, b)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center text-xs font-bold text-slate-800 mb-1">
                <span>k (o límite a)</span>
                <AyudaTooltip mensaje="Cantidad de éxitos o límite inferior a." />
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={kOrA}
                onChange={(e) => setKOrA(e.target.value)}
                placeholder="Ej. 2"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                className={`flex items-center text-xs font-bold mb-1 ${
                  limiteBHabilitado ? "text-slate-800" : "text-slate-400"
                }`}
              >
                <span>Límite b</span>
                <AyudaTooltip mensaje="Solo se usa para 'Entre a y b'." />
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={b}
                disabled={!limiteBHabilitado}
                onChange={(e) => setB(e.target.value)}
                placeholder="Ej. 3"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            {salida.error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {salida.error}
              </p>
            )}
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              Calcular probabilidad
            </button>
            <button
              type="button"
              onClick={manejarNuevo}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Nuevo ejercicio
            </button>
            <button
              type="button"
              onClick={manejarEjemplo}
              className="w-full rounded-lg bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              Cargar ejemplo del PDF
            </button>
          </div>
        </form>

        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Resultado de la probabilidad
            </p>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-blue-700 break-words">
              {salida.error ? "Error" : salida.resultadoTexto}
            </div>
            <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {salida.error ?? salida.interpretacion}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="px-2">
              <p className="text-[11px] font-bold uppercase text-slate-500">
                Media E[X]
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {salida.estadisticos.media}
              </p>
            </div>
            <div className="px-2 sm:border-l sm:border-slate-200">
              <p className="text-[11px] font-bold uppercase text-slate-500">
                Varianza Var(X)
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {salida.estadisticos.varianza}
              </p>
            </div>
            <div className="px-2 sm:border-l sm:border-slate-200">
              <p className="text-[11px] font-bold uppercase text-slate-500">
                Desv. estándar σ
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {salida.estadisticos.desviacion}
              </p>
            </div>
          </div>

          <div className="flex-1 rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden flex flex-col">
            <div
              role="tablist"
              className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1"
            >
              {(
                [
                  ["grafica", "Gráfica"],
                  ["tabla", "Tabla de probabilidades"],
                  ["procedimiento", "Procedimiento"],
                  ["momentos", "Momentos y forma"],
                ] as const
              ).map(([id, titulo]) => {
                const activa = pestana === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activa}
                    onClick={() => setPestana(id)}
                    className={`rounded-t-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      activa
                        ? "bg-blue-700 text-white"
                        : "bg-blue-50/70 text-slate-600 hover:bg-blue-100/70"
                    }`}
                  >
                    {titulo}
                  </button>
                );
              })}
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              {pestana === "grafica" && (
                <div className="space-y-3">
                  <GraficaHiperSvg
                    xs={salida.grafica.xs}
                    ps={salida.grafica.ps}
                    elegidos={salida.grafica.elegidos}
                  />
                  <p className="text-xs text-slate-500">{salida.grafica.nota}</p>
                </div>
              )}

              {pestana === "tabla" && (
                <div className="overflow-x-auto rounded-lg border border-slate-200 max-h-80 overflow-y-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-xs">
                    <thead className="bg-blue-50 text-slate-900 font-bold sticky top-0">
                      <tr>
                        <th className="px-3 py-2.5 text-center">k</th>
                        <th className="px-3 py-2.5 text-center">P(X=k)</th>
                        <th className="px-3 py-2.5 text-center">Porcentaje</th>
                        <th className="px-3 py-2.5 text-center">P(X≤k)</th>
                        <th className="px-3 py-2.5 text-center">
                          Incluido en evento
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {salida.filas.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-8 text-center text-slate-400"
                          >
                            Sin filas para mostrar.
                          </td>
                        </tr>
                      ) : (
                        salida.filas.map((fila) => (
                          <tr
                            key={fila.k}
                            className={
                              fila.incluido === "Sí" ? "bg-sky-50 font-medium" : ""
                            }
                          >
                            <td className="px-3 py-2 text-center">{fila.k}</td>
                            <td className="px-3 py-2 text-center">
                              {fila.probabilidad}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {fila.porcentaje}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {fila.acumulada}
                            </td>
                            <td className="px-3 py-2 text-center font-semibold">
                              {fila.incluido}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {pestana === "procedimiento" && (
                <pre className="min-h-[240px] whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 overflow-y-auto">
                  {salida.procedimiento || "Calcula un ejercicio para ver los pasos."}
                </pre>
              )}

              {pestana === "momentos" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      ["1er MOMENTO μ₁ = E[X]", salida.momentos.mu1],
                      ["2do MOMENTO μ₂ = E[X²]", salida.momentos.mu2],
                      ["3er MOMENTO μ₃ = E[X³]", salida.momentos.mu3],
                      ["4to MOMENTO μ₄ = E[X⁴]", salida.momentos.mu4],
                    ].map(([titulo, valor]) => (
                      <div
                        key={titulo}
                        className="rounded-lg border border-slate-200 bg-blue-50/70 p-3"
                      >
                        <p className="text-[10px] font-bold uppercase text-slate-500">
                          {titulo}
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {valor}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-[10px] font-bold uppercase text-slate-500">
                        Simetría de la v.a. (α₃)
                      </p>
                      <p className="mt-1 text-sm font-bold text-blue-700">
                        {salida.momentos.alpha3Valor}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-700">
                        {salida.momentos.alpha3Desc}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-[10px] font-bold uppercase text-slate-500">
                        Forma / Curtosis de la v.a. (α₄)
                      </p>
                      <p className="mt-1 text-sm font-bold text-blue-700">
                        {salida.momentos.alpha4Valor}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-700">
                        {salida.momentos.alpha4Desc}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}