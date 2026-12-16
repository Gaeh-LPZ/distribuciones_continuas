"use client";

import React, { useMemo, useState } from "react";
import { calcularPoisson, type FilaPoissonCalc } from "../lib/distribuciones";

const roundSvg = (n: number) =>
  Number.isFinite(n) ? Number(n.toFixed(2)) : 0;

function GraficaPoissonSvg({
  datos,
  media,
  desviacion,
  xSeleccionado,
}: {
  datos: FilaPoissonCalc[];
  media: number;
  desviacion: number;
  xSeleccionado: number;
}) {
  if (!datos.length) {
    return (
      <div className="flex min-h-[210px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
        Sin datos para graficar.
      </div>
    );
  }

  const maxP = Math.max(...datos.map((d) => d.probabilidad), 0.01);
  const w = 640;
  const h = 230;
  const padL = 46;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const pasoX = plotW / datos.length;
  const barW = roundSvg(Math.max(4, pasoX * 0.65));

  const valToX = (val: number) => padL + ((val + 0.5) / datos.length) * plotW;
  const bandLoX = roundSvg(Math.max(padL, valToX(media - desviacion)));
  const bandHiX = roundSvg(Math.min(padL + plotW, valToX(media + desviacion)));
  const muX = roundSvg(Math.max(padL, Math.min(padL + plotW, valToX(media))));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto max-h-[245px]"
        role="img"
        aria-label="Gráfica de distribución de Poisson"
      >
        {bandHiX > bandLoX && (
          <rect
            x={bandLoX}
            y={padT}
            width={roundSvg(bandHiX - bandLoX)}
            height={plotH}
            fill="rgba(15, 23, 42, 0.07)"
          />
        )}

        {[0, 0.5, 1].map((frac) => {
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
          const activa = fila.x === xSeleccionado;

          return (
            <g key={fila.x}>
              <rect
                x={xLeft}
                y={yTop}
                width={barW}
                height={roundSvg(Math.max(0, barH))}
                rx={2}
                fill={activa ? "#f59e0b" : "#1d4ed8"}
              />
              {(datos.length <= 24 ||
                idx % Math.ceil(datos.length / 15) === 0) && (
                <text
                  x={roundSvg(xCenter)}
                  y={h - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#334155"
                >
                  {fila.x}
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
          strokeWidth="2"
        />
        <text
          x={muX}
          y={padT - 7}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill="#0f172a"
        >
          μ
        </text>
      </svg>
    </div>
  );
}

export default function Poisson() {
  const [lambda, setLambda] = useState("3");
  const [x, setX] = useState("2");

  const salida = useMemo(() => calcularPoisson(lambda, x), [lambda, x]);

  const xNum = Number(x);
  const xValido =
    Number.isFinite(xNum) && Number.isInteger(xNum) && xNum >= 0;

  return (
    <section
      aria-label="Calculadora de Poisson"
      className="w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-900 shadow-sm overflow-hidden"
    >
      <header className="bg-slate-900 px-6 py-4 text-white border-b-4 border-amber-500">
        <h2 className="text-xl font-bold tracking-tight">
          Calculadora de Poisson
        </h2>
        <p className="text-xs text-slate-300">
          Ingresa el promedio de eventos y cuántos quieres evaluar para ver su
          probabilidad, la tabla completa y la gráfica.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5">
        <div className="lg:col-span-4 space-y-4">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Tus datos</h3>

            <div>
              <label
                htmlFor="poisson-lambda"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Lambda (λ)
              </label>
              <input
                id="poisson-lambda"
                type="text"
                inputMode="decimal"
                value={lambda}
                onChange={(e) => setLambda(e.target.value)}
                placeholder="Ej. 4.5"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Promedio de eventos por intervalo. Debe ser mayor que 0.
              </p>
            </div>

            <div>
              <label
                htmlFor="poisson-x"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Eventos a evaluar (x)
              </label>
              <input
                id="poisson-x"
                type="text"
                inputMode="numeric"
                value={x}
                onChange={(e) => setX(e.target.value)}
                placeholder="Ej. 3"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Número entero, 0 o mayor.
              </p>
            </div>

            {salida.error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {salida.error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              Calcular probabilidad
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              ¿Qué es la distribución de Poisson?
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Calcula la probabilidad de que ocurra un número exacto de eventos
              en un intervalo de tiempo o espacio, cuando esos eventos ocurren de
              forma independiente y a un ritmo promedio constante.
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-sm font-semibold text-slate-900">
              P(X = x) = (e⁻ˡ · λˣ) / x!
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
                λ = {salida.ok ? salida.lambdaNum : "—"}
              </span>
              , la probabilidad de observar exactamente{" "}
              <span className="font-bold text-white">
                {salida.ok ? salida.xNum : "—"}
              </span>{" "}
              {xValido && xNum === 1 ? "evento" : "eventos"} es:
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
                  Más de {salida.ok ? salida.xNum : "x"} (P(X &gt;{" "}
                  {salida.ok ? salida.xNum : "x"}))
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-white">
                  {salida.masDeTexto}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Distribución de Poisson
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {salida.grafica.nota}
              </p>
            </div>

            <GraficaPoissonSvg
              datos={salida.grafica.datos}
              media={salida.grafica.media}
              desviacion={salida.grafica.desviacion}
              xSeleccionado={salida.grafica.xSeleccionado}
            />

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg bg-slate-50 px-4 py-3 border border-slate-200/70">
                <dt className="text-xs text-slate-500">
                  Media{" "}
                  <span className="font-semibold text-blue-700">μ = λ</span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {salida.estadisticos.media}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-4 py-3 border border-slate-200/70">
                <dt className="text-xs text-slate-500">
                  Varianza{" "}
                  <span className="font-semibold text-blue-700">σ² = λ</span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {salida.estadisticos.varianza}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-4 py-3 border border-slate-200/70">
                <dt className="text-xs text-slate-500">
                  Desviación estándar{" "}
                  <span className="font-semibold text-blue-700">σ = √λ</span>
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {salida.estadisticos.desviacion}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-slate-500">
              Intervalo μ ± σ: {salida.estadisticos.intervalo}.
            </p>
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
                      x
                    </th>
                    <th scope="col" className="px-4 py-2 text-right">
                      P(X = x)
                    </th>
                    <th
                      scope="col"
                      className="hidden w-1/2 px-4 py-2 sm:table-cell"
                    >
                      <span className="sr-only">Proporción</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {salida.filas.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-8 text-center text-slate-400"
                      >
                        Sin filas para mostrar.
                      </td>
                    </tr>
                  ) : (
                    salida.filas.map((fila) => {
                      const activa = xValido && fila.x === xNum;
                      return (
                        <tr
                          key={fila.x}
                          className={
                            activa
                              ? "bg-amber-100 font-semibold text-slate-900"
                              : "text-slate-700 even:bg-slate-50/60"
                          }
                        >
                          <td className="px-4 py-2 text-center tabular-nums">
                            {fila.x}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums">
                            {fila.probabilidad.toFixed(6)}
                          </td>
                          <td
                            className="hidden px-4 py-2 sm:table-cell"
                            aria-hidden="true"
                          >
                            <div className="h-2 rounded-full bg-slate-100">
                              <div
                                className={`h-2 rounded-full ${
                                  activa ? "bg-amber-500" : "bg-blue-600"
                                }`}
                                style={{
                                  width: `${roundSvg(
                                    Math.max(0, Math.min(100, fila.proporcionPct))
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