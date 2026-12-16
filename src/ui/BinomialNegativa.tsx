"use client";

import React, { useMemo, useState } from "react";
import {
  calcularBinomialNegativa,
  pdfNormal,
  type ModoBinNeg,
  type PuntoBinNeg,
  type TipoIntervaloBinNeg,
} from "../lib/distribuciones";

const roundSvg = (n: number) =>
  Number.isFinite(n) ? Number(n.toFixed(2)) : 0;

const MODOS_BIN_NEG: ModoBinNeg[] = [
  "P(X = k)",
  "P(X < k)",
  "P(X ≤ k)",
  "P(X > k)",
  "P(X ≥ k)",
  "Intervalo k1 … k2",
];

const INTERVALOS_BIN_NEG: TipoIntervaloBinNeg[] = [
  "k1 ≤ X ≤ k2",
  "k1 < X < k2",
  "k1 < X ≤ k2",
  "k1 ≤ X < k2",
];

type PestanaGrafica = "distribucion" | "asimetria" | "curtosis";

function GraficaDistribucionBinNegSvg({
  puntos,
  media,
  sigma,
}: {
  puntos: PuntoBinNeg[];
  media: number;
  sigma: number;
}) {
  if (!puntos.length) {
    return (
      <div className="flex min-h-[250px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-xs text-slate-500">
        Calcula un ejercicio para visualizar la distribución binomial negativa.
      </div>
    );
  }

  const maxP = Math.max(...puntos.map((pt) => pt.probabilidad), 0.01);
  const w = 640;
  const h = 260;
  const padL = 50;
  const padR = 18;
  const padT = 22;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const pasoX = plotW / puntos.length;
  const barW = roundSvg(Math.max(4, pasoX * 0.68));
  const kInicio = puntos[0].k;

  const valToX = (val: number) =>
    padL + ((val - kInicio + 0.5) / puntos.length) * plotW;

  const bandLoX = roundSvg(Math.max(padL, valToX(media - sigma)));
  const bandHiX = roundSvg(Math.min(padL + plotW, valToX(media + sigma)));
  const muX = roundSvg(Math.max(padL, Math.min(padL + plotW, valToX(media))));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto max-h-[280px]"
        role="img"
        aria-label="Gráfica PMF de Binomial Negativa"
      >
        {/* Banda μ ± σ */}
        {bandHiX > bandLoX && (
          <rect
            x={bandLoX}
            y={padT}
            width={roundSvg(bandHiX - bandLoX)}
            height={plotH}
            fill="rgba(59, 130, 246, 0.1)"
          />
        )}

        {/* Líneas guía horizontales */}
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
                x={padL - 8}
                y={roundSvg(y + 4)}
                textAnchor="end"
                fontSize="10"
                fill="#64748b"
              >
                {(frac * maxP).toFixed(3)}
              </text>
            </g>
          );
        })}

        {/* Barras */}
        {puntos.map((pt, idx) => {
          const barH = roundSvg((pt.probabilidad / maxP) * plotH);
          const xCenter = padL + idx * pasoX + pasoX / 2;
          const xLeft = roundSvg(xCenter - barW / 2);
          const yTop = roundSvg(padT + plotH - barH);

          return (
            <g key={pt.k}>
              <rect
                x={xLeft}
                y={yTop}
                width={barW}
                height={roundSvg(Math.max(0, barH))}
                rx={2}
                fill={pt.resaltado ? "#f59e0b" : "#1d4ed8"}
              />
              {(puntos.length <= 20 ||
                idx % Math.ceil(puntos.length / 12) === 0) && (
                <text
                  x={roundSvg(xCenter)}
                  y={h - 16}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#334155"
                >
                  {pt.k}
                </text>
              )}
            </g>
          );
        })}

        {/* Línea de la media μ */}
        <line
          x1={muX}
          y1={padT - 4}
          x2={muX}
          y2={padT + plotH}
          stroke="#059669"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <text
          x={muX}
          y={padT - 7}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#059669"
        >
          μ
        </text>

        <text
          x={roundSvg(padL + plotW / 2)}
          y={h - 2}
          textAnchor="middle"
          fontSize="10.5"
          fill="#64748b"
        >
          k (ensayo del r-ésimo éxito)
        </text>
      </svg>
    </div>
  );
}

function GraficaFormaBinNegSvg({
  modo,
  puntos,
  media,
  sigma,
  alfa3,
  alfa4,
}: {
  modo: "asimetria" | "curtosis";
  puntos: PuntoBinNeg[];
  media: number;
  sigma: number;
  alfa3: number | null;
  alfa4: number | null;
}) {
  if (!puntos.length || !(sigma > 0)) {
    return (
      <div className="flex min-h-[250px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-xs text-slate-500">
        Calcula un ejercicio para comparar la forma con la normal estándar.
      </div>
    );
  }

  const w = 640;
  const h = 260;
  const padL = 50;
  const padR = 18;
  const padT = 22;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const estandarizados = puntos.map((pt) => ({
    z: (pt.k - media) / sigma,
    densidad: pt.probabilidad * sigma,
  }));

  const zMin = Math.min(-4, ...estandarizados.map((d) => d.z)) - 0.3;
  const zMax = Math.max(4, ...estandarizados.map((d) => d.z)) + 0.3;
  const zSpan = zMax - zMin;

  const zToPx = (z: number) => roundSvg(padL + ((z - zMin) / zSpan) * plotW);
  const barW = roundSvg(Math.max(4, (0.8 / sigma / zSpan) * plotW));

  const maxH = Math.max(
    0.42,
    ...estandarizados.map((d) => d.densidad)
  );

  // En curtosis usamos escala log10 de 1e-5 a maxLog, igual que plotter_forma.py
  const minLog = -5;
  const maxLog = Math.log10(Math.max(1, maxH * 2));
  const yToPx = (val: number) => {
    if (modo === "asimetria") {
      const frac = Math.max(0, Math.min(1, val / (maxH * 1.15)));
      return roundSvg(padT + plotH * (1 - frac));
    }
    const clamped = Math.max(1e-5, val);
    const frac = (Math.log10(clamped) - minLog) / (maxLog - minLog);
    return roundSvg(padT + plotH * (1 - Math.max(0, Math.min(1, frac))));
  };

  // Curva normal estándar
  const curvaPts: string[] = [];
  const steps = 140;
  for (let i = 0; i <= steps; i++) {
    const z = zMin + (zSpan * i) / steps;
    const normVal = pdfNormal(z);
    if (modo === "curtosis" && normVal < 1e-5) continue;
    const px = zToPx(z);
    const py = yToPx(normVal);
    curvaPts.push(`${curvaPts.length === 0 ? "M" : "L"} ${px} ${py}`);
  }

  const textoForma =
    modo === "asimetria"
      ? alfa3 === null
        ? "Asimetría no definida"
        : `α₃ = ${alfa3.toFixed(4)} (${
            Math.abs(alfa3) <= 1e-9
              ? "simétrica"
              : alfa3 > 0
              ? "cola larga a la derecha"
              : "cola larga a la izquierda"
          })`
      : alfa4 === null
      ? "Curtosis no definida"
      : `α₄ = ${alfa4.toFixed(4)} (exceso = ${(alfa4 - 3).toFixed(4)}, ${
          alfa4 - 3 > 1e-9
            ? "leptocúrtica"
            : alfa4 - 3 < -1e-9
            ? "platicúrtica"
            : "mesocúrtica"
        })`;

  return (
    <div className="space-y-2">
      <div className="rounded-lg border border-slate-200 bg-white p-2">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full h-auto max-h-[280px]"
          role="img"
          aria-label={`Gráfica de ${modo} de Binomial Negativa`}
        >
          {/* Guías horizontales */}
          {(modo === "asimetria" ? [0, 0.25, 0.5, 0.75, 1] : [-5, -4, -3, -2, -1, 0]).map(
            (tick) => {
              const y =
                modo === "asimetria"
                  ? roundSvg(padT + plotH * (1 - tick))
                  : yToPx(Math.pow(10, tick));
              const etiqueta =
                modo === "asimetria"
                  ? (tick * maxH * 1.15).toFixed(2)
                  : `10^${tick}`;
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={w - padR}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={roundSvg(y + 4)}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#64748b"
                  >
                    {etiqueta}
                  </text>
                </g>
              );
            }
          )}

          {/* Barras estandarizadas */}
          {estandarizados.map((item, idx) => {
            if (modo === "curtosis" && item.densidad < 1e-5) return null;
            const xCenter = zToPx(item.z);
            const yTop = yToPx(item.densidad);
            const yBase = roundSvg(padT + plotH);
            return (
              <rect
                key={idx}
                x={roundSvg(xCenter - barW / 2)}
                y={yTop}
                width={barW}
                height={roundSvg(Math.max(0, yBase - yTop))}
                rx={1.5}
                fill="rgba(29, 78, 216, 0.78)"
              />
            );
          })}

          {/* Curva Normal estándar de referencia */}
          <path
            d={curvaPts.join(" ")}
            fill="none"
            stroke="#ec4899"
            strokeWidth="2.2"
          />

          {/* Eje Z */}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((zt) => {
            const px = zToPx(zt);
            if (px < padL || px > w - padR) return null;
            return (
              <text
                key={zt}
                x={px}
                y={h - 16}
                textAnchor="middle"
                fontSize="10"
                fill="#334155"
              >
                {zt}
              </text>
            );
          })}

          <text
            x={roundSvg(padL + plotW / 2)}
            y={h - 2}
            textAnchor="middle"
            fontSize="10.5"
            fill="#64748b"
          >
            z = (k − μ) / σ
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-blue-700 inline-block" />
            Binomial negativa
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-pink-500 inline-block" />
            Normal estándar (referencia)
          </span>
        </div>
        <span className="font-semibold text-slate-800">{textoForma}</span>
      </div>
    </div>
  );
}

export default function BinomialNegativa() {
  const [r, setR] = useState("3");
  const [p, setP] = useState("0.5000");
  const [modo, setModo] = useState<ModoBinNeg>("P(X = k)");
  const [k, setK] = useState("5");
  const [tipoIntervalo, setTipoIntervalo] =
    useState<TipoIntervaloBinNeg>("k1 ≤ X ≤ k2");
  const [k1, setK1] = useState("3");
  const [k2, setK2] = useState("6");
  const [pestana, setPestana] = useState<PestanaGrafica>("distribucion");

  const salida = useMemo(
    () =>
      calcularBinomialNegativa(r, p, modo, k, tipoIntervalo, k1, k2),
    [r, p, modo, k, tipoIntervalo, k1, k2]
  );

  const manejarLimpiar = () => {
    setR("3");
    setP("0.5000");
    setModo("P(X = k)");
    setK("5");
    setTipoIntervalo("k1 ≤ X ≤ k2");
    setK1("3");
    setK2("6");
    setPestana("distribucion");
  };

  return (
    <section
      aria-label="Distribución Binomial Negativa"
      className="w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-900 shadow-sm overflow-hidden"
    >
      {/* Cabecera unificada */}
      <header className="bg-slate-900 px-6 py-4 text-white border-b-4 border-amber-500 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Binomial Negativa
          </h2>
          <p className="text-xs text-slate-300">
            Distribución de Pascal · X ~ NB(r, p) · Ensayo k donde ocurre el r-ésimo éxito
          </p>
        </div>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-amber-300 border border-slate-700">
          Variable aleatoria discreta
        </span>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5">
        {/* Panel izquierdo: Parámetros y Resultados */}
        <div className="lg:col-span-4 space-y-4">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Parámetros</h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="bn-r"
                  className="block text-xs font-bold text-slate-800 mb-1"
                >
                  r (éxitos objetivo)
                </label>
                <input
                  id="bn-r"
                  type="text"
                  inputMode="numeric"
                  value={r}
                  onChange={(e) => setR(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="bn-p"
                  className="block text-xs font-bold text-slate-800 mb-1"
                >
                  p (prob. de éxito)
                </label>
                <input
                  id="bn-p"
                  type="text"
                  inputMode="decimal"
                  value={p}
                  onChange={(e) => setP(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="bn-modo"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Calcular
              </label>
              <select
                id="bn-modo"
                value={modo}
                onChange={(e) => setModo(e.target.value as ModoBinNeg)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {MODOS_BIN_NEG.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {modo !== "Intervalo k1 … k2" ? (
              <div>
                <label
                  htmlFor="bn-k"
                  className="block text-xs font-bold text-slate-800 mb-1"
                >
                  k (k ≥ r)
                </label>
                <input
                  id="bn-k"
                  type="text"
                  inputMode="numeric"
                  value={k}
                  onChange={(e) => setK(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>
            ) : (
              <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div>
                  <label
                    htmlFor="bn-tipo-int"
                    className="block text-[11px] font-bold text-slate-700 mb-1"
                  >
                    Tipo de intervalo
                  </label>
                  <select
                    id="bn-tipo-int"
                    value={tipoIntervalo}
                    onChange={(e) =>
                      setTipoIntervalo(e.target.value as TipoIntervaloBinNeg)
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    {INTERVALOS_BIN_NEG.map((ti) => (
                      <option key={ti} value={ti}>
                        {ti}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="bn-k1"
                      className="block text-[11px] font-bold text-slate-700 mb-1"
                    >
                      k1
                    </label>
                    <input
                      id="bn-k1"
                      type="text"
                      inputMode="numeric"
                      value={k1}
                      onChange={(e) => setK1(e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bn-k2"
                      className="block text-[11px] font-bold text-slate-700 mb-1"
                    >
                      k2
                    </label>
                    <input
                      id="bn-k2"
                      type="text"
                      inputMode="numeric"
                      value={k2}
                      onChange={(e) => setK2(e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

            {salida.error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {salida.error}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                Calcular
              </button>
              <button
                type="button"
                onClick={manejarLimpiar}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Limpiar
              </button>
            </div>
          </form>

          {/* Tarjeta de Resultados y Estadísticos */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <h3 className="text-base font-bold text-slate-900">Resultados</h3>

            <div className="rounded-xl bg-slate-900 p-4 text-white">
              <p className="text-xs text-slate-300">
                {salida.error ? "Probabilidad" : salida.tituloProb}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-3xl font-bold tabular-nums text-amber-300">
                  {salida.error ? "Error" : salida.probabilidadTexto}
                </span>
                {!salida.error && (
                  <span className="text-xs text-slate-300">
                    {salida.porcentajeTexto}
                  </span>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] text-slate-500">Media (μ)</dt>
                <dd className="text-base font-bold tabular-nums text-slate-900">
                  {salida.mediaTexto}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] text-slate-500">Varianza (σ²)</dt>
                <dd className="text-base font-bold tabular-nums text-slate-900">
                  {salida.varianzaTexto}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] text-slate-500">Desv. estándar (σ)</dt>
                <dd className="text-base font-bold tabular-nums text-slate-900">
                  {salida.desvTexto}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] text-slate-500">Asimetría (α₃)</dt>
                <dd className="text-base font-bold tabular-nums text-slate-900">
                  {salida.asimetriaTexto}
                </dd>
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                <dt className="text-[11px] text-slate-500">Curtosis (α₄)</dt>
                <dd className="text-base font-bold tabular-nums text-slate-900">
                  {salida.curtosisTexto}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Panel derecho: Gráfica con pestañas Distribución / Asimetría / Curtosis */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Gráfica</h3>

            <div
              role="tablist"
              className="inline-flex rounded-lg bg-slate-100 p-1 gap-1"
            >
              {(
                [
                  ["distribucion", "Distribución"],
                  ["asimetria", "Asimetría"],
                  ["curtosis", "Curtosis"],
                ] as const
              ).map(([id, label]) => {
                const activa = pestana === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activa}
                    onClick={() => setPestana(id)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      activa
                        ? "bg-blue-700 text-white shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {pestana === "distribucion" && (
            <div className="space-y-3">
              <GraficaDistribucionBinNegSvg
                puntos={salida.grafica.puntos}
                media={salida.grafica.media}
                sigma={salida.grafica.sigma}
              />
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 px-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-500 inline-block" />
                  Evento seleccionado
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-600 inline-block" />
                  Media μ = {salida.mediaTexto}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-3 rounded-xs bg-blue-500/20 border border-blue-400/50 inline-block" />
                  Intervalo μ ± σ ({salida.desvTexto})
                </span>
              </div>
            </div>
          )}

          {pestana === "asimetria" && (
            <GraficaFormaBinNegSvg
              modo="asimetria"
              puntos={salida.grafica.puntos}
              media={salida.grafica.media}
              sigma={salida.grafica.sigma}
              alfa3={salida.grafica.alfa3}
              alfa4={salida.grafica.alfa4}
            />
          )}

          {pestana === "curtosis" && (
            <GraficaFormaBinNegSvg
              modo="curtosis"
              puntos={salida.grafica.puntos}
              media={salida.grafica.media}
              sigma={salida.grafica.sigma}
              alfa3={salida.grafica.alfa3}
              alfa4={salida.grafica.alfa4}
            />
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <strong>Fórmula PMF:</strong>{" "}
            <span className="font-mono">
              P(X = k) = C(k − 1, r − 1) · pʳ · (1 − p)ᵏ⁻ʳ
            </span>{" "}
            para <span className="font-mono">k = r, r + 1, …</span>[cite: 24, 30]
          </div>
        </div>
      </div>
    </section>
  );
}