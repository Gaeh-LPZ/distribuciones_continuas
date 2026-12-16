"use client";

import React, { useMemo, useState } from "react";
import {
  calcularBinomial,
  type FilaBinomialCalc,
} from "../lib/distribuciones";

const roundSvg = (n: number) =>
  Number.isFinite(n) ? Number(n.toFixed(2)) : 0;

function GraficaBinomialSvg({
  datos,
  media,
  xSeleccionado,
}: {
  datos: FilaBinomialCalc[];
  media: number;
  xSeleccionado: number;
}) {
  if (!datos.length) {
    return (
      <div className="flex min-h-[210px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
        Ingresa valores válidos para visualizar la gráfica de la distribución.
      </div>
    );
  }

  const maxP = Math.max(...datos.map((d) => d.probabilidad), 0.01);
  const w = 640;
  const h = 235;
  const padL = 48;
  const padR = 16;
  const padT = 24;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const pasoX = plotW / datos.length;
  const barW = roundSvg(Math.max(4, pasoX * 0.68));

  const valToX = (val: number) => padL + ((val + 0.5) / datos.length) * plotW;
  const muX = roundSvg(Math.max(padL, Math.min(padL + plotW, valToX(media))));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto max-h-[250px]"
        role="img"
        aria-label="Gráfica de distribución binomial"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = roundSvg(padT + plotH * (1 - frac));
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
                x={padL - 6}
                y={roundSvg(y + 4)}
                textAnchor="end"
                fontSize="10"
                fill="#64748b"
              >
                {(frac * maxP).toFixed(2)}
              </text>
            </g>
          );
        })}

        {datos.map((fila, idx) => {
          const barH = roundSvg((fila.probabilidad / maxP) * plotH);
          const xCenter = padL + idx * pasoX + pasoX / 2;
          const xLeft = roundSvg(xCenter - barW / 2);
          const yTop = roundSvg(padT + plotH - barH);
          const activa = fila.k === xSeleccionado;

          return (
            <g key={fila.k}>
              <rect
                x={xLeft}
                y={yTop}
                width={barW}
                height={roundSvg(Math.max(0, barH))}
                rx={2}
                fill={activa ? "#dc2626" : "#1d4ed8"}
              />
              {(datos.length <= 25 ||
                idx % Math.ceil(datos.length / 15) === 0) && (
                <text
                  x={roundSvg(xCenter)}
                  y={h - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#334155"
                >
                  {fila.k}
                </text>
              )}
            </g>
          );
        })}

        <line
          x1={muX}
          y1={padT - 4}
          x2={muX}
          y2={padT + plotH}
          stroke="#0f172a"
          strokeWidth="1.75"
          strokeDasharray="4 3"
        />
        <text
          x={muX}
          y={padT - 8}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill="#0f172a"
        >
          μ = {media.toFixed(2)}
        </text>
      </svg>
    </div>
  );
}

export default function Binomial() {
  const [n, setN] = useState("12");
  const [x, setX] = useState("4");
  const [p, setP] = useState("0.4");

  const salida = useMemo(() => calcularBinomial(n, x, p), [n, x, p]);

  const xNum = Number(x);
  const xValido =
    Number.isFinite(xNum) && Number.isInteger(xNum) && xNum >= 0;

  const handleLimpiar = () => {
    setN("");
    setX("");
    setP("");
  };

  return (
    <section
      aria-label="Calculadora Binomial"
      className="w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-900 shadow-sm overflow-hidden"
    >
      <header className="bg-slate-900 px-6 py-4 text-white border-b-4 border-amber-500">
        <h2 className="text-xl font-bold tracking-tight">
          Calculadora Binomial
        </h2>
        <p className="text-xs text-slate-300">
          Calcula probabilidades de distribución binomial (ensayos independientes
          con probabilidad constante).
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5">
        <div className="lg:col-span-4 space-y-4">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              Datos del problema
            </h3>

            <div>
              <label
                htmlFor="binomial-n"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Número de ensayos (n)
              </label>
              <input
                id="binomial-n"
                type="text"
                inputMode="numeric"
                value={n}
                onChange={(e) => setN(e.target.value)}
                placeholder="Ej. 12"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Ensayos independientes (n ≥ 1).
              </p>
            </div>

            <div>
              <label
                htmlFor="binomial-x"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Número de éxitos (x)
              </label>
              <input
                id="binomial-x"
                type="text"
                inputMode="numeric"
                value={x}
                onChange={(e) => setX(e.target.value)}
                placeholder="Ej. 4"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Número de éxitos deseados (0 ≤ x ≤ n).
              </p>
            </div>

            <div>
              <label
                htmlFor="binomial-p"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Probabilidad de éxito (p)
              </label>
              <input
                id="binomial-p"
                type="text"
                inputMode="decimal"
                value={p}
                onChange={(e) => setP(e.target.value)}
                placeholder="Ej. 0.4"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Probabilidad de éxito en cada ensayo (0 a 1).
              </p>
            </div>

            {salida.error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {salida.error}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                Calcular
              </button>
              <button
                type="button"
                onClick={handleLimpiar}
                className="w-full rounded-lg border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Limpiar
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              ¿Qué es la distribución Binomial?
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Modela el número de éxitos en una secuencia de{" "}
              <span className="font-semibold text-slate-800">n</span> ensayos
              independientes entre sí, donde cada ensayo tiene exactamente dos
              resultados posibles (éxito o fracaso) con probabilidad fija{" "}
              <span className="font-semibold text-slate-800">p</span>.
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-sm font-semibold text-slate-900">
              P(X = x) = C(n, x) · pˣ · qⁿ⁻ˣ
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
          <div
            aria-live="polite"
            className="rounded-xl bg-slate-900 p-6 text-white shadow-2xs"
          >
            <p className="text-xs sm:text-sm text-slate-300">
              Con{" "}
              <span className="font-bold text-white">
                n = {salida.ok ? salida.nNum : "—"}
              </span>{" "}
              y{" "}
              <span className="font-bold text-white">
                p = {salida.ok ? salida.pNum : "—"}
              </span>
              , la probabilidad de observar exactamente{" "}
              <span className="font-bold text-white">
                {salida.ok ? salida.xNum : "—"}
              </span>{" "}
              {xValido && xNum === 1 ? "éxito" : "éxitos"} es:
            </p>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-3xl sm:text-4xl font-bold tabular-nums text-amber-300">
                {salida.error ? "Error" : salida.resultadoExacto}
              </span>
              <span className="text-xs sm:text-sm text-slate-300">
                {salida.error
                  ? salida.error
                  : `P(X = ${salida.xNum}) · ${salida.porcentajeExacto}`}
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-700 pt-4">
              <div>
                <dt className="text-xs text-slate-400">
                  Como máximo {salida.ok ? salida.xNum : "x"} (P(X ≤{" "}
                  {salida.ok ? salida.xNum : "x"}))
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-white">
                  {salida.comoMaximoTexto}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">
                  Al menos {salida.ok ? salida.xNum : "x"} (P(X ≥{" "}
                  {salida.ok ? salida.xNum : "x"}))
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-white">
                  {salida.alMenosTexto}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Gráfica de la distribución
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {salida.grafica.nota ||
                  "La barra roja destaca P(X = x). La línea punteada marca la media μ."}
              </p>
            </div>

            <GraficaBinomialSvg
              datos={salida.grafica.datos}
              media={salida.grafica.media}
              xSeleccionado={salida.grafica.xSeleccionado}
            />

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg bg-slate-50 px-4 py-3 border border-slate-200/70">
                <dt className="text-xs text-slate-500">
                  Media{" "}
                  <span className="font-semibold text-blue-700">μ = n·p</span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {salida.estadisticos.media}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-4 py-3 border border-slate-200/70">
                <dt className="text-xs text-slate-500">
                  Varianza{" "}
                  <span className="font-semibold text-blue-700">
                    σ² = n·p·q
                  </span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {salida.estadisticos.varianza}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-4 py-3 border border-slate-200/70">
                <dt className="text-xs text-slate-500">
                  Desv. estándar{" "}
                  <span className="font-semibold text-blue-700">σ</span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {salida.estadisticos.desviacion}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-4 py-3 border border-slate-200/70">
                <dt className="text-xs text-slate-500">
                  Prob. fracaso{" "}
                  <span className="font-semibold text-blue-700">q = 1−p</span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {salida.estadisticos.q}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="mb-3 text-base font-bold text-slate-900">
              Tabla de probabilidades
            </h3>

            <div className="max-h-72 overflow-auto rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-xs">
                <thead className="sticky top-0 bg-blue-50 text-slate-900 font-bold">
                  <tr>
                    <th scope="col" className="px-4 py-2 text-center">
                      k
                    </th>
                    <th scope="col" className="px-4 py-2 text-right">
                      P(X = k)
                    </th>
                    <th scope="col" className="px-4 py-2 text-right">
                      P(X ≤ k)
                    </th>
                    <th
                      scope="col"
                      className="hidden w-2/5 px-4 py-2 sm:table-cell"
                    >
                      <span className="sr-only">Proporción</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {salida.filas.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-slate-400"
                      >
                        Sin filas para mostrar.
                      </td>
                    </tr>
                  ) : (
                    salida.filas.map((fila) => {
                      const activa = xValido && fila.k === xNum;
                      return (
                        <tr
                          key={fila.k}
                          className={
                            activa
                              ? "bg-red-50 font-semibold text-slate-900"
                              : "text-slate-700 even:bg-slate-50/60"
                          }
                        >
                          <td className="px-4 py-2 text-center tabular-nums">
                            {fila.k}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums">
                            {fila.probabilidad.toFixed(6)}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums text-slate-500">
                            {fila.acumulada.toFixed(6)}
                          </td>
                          <td
                            className="hidden px-4 py-2 sm:table-cell"
                            aria-hidden="true"
                          >
                            <div className="h-2 rounded-full bg-slate-100">
                              <div
                                className={`h-2 rounded-full ${
                                  activa ? "bg-red-600" : "bg-blue-600"
                                }`}
                                style={{
                                  width: `${roundSvg(
                                    Math.max(
                                      0,
                                      Math.min(100, fila.proporcionPct)
                                    )
                                  )}%`,
                                }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}