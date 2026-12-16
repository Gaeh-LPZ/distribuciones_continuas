"use client";

import React, { useMemo, useState } from "react";
import { calcularNormal, pdfNormal } from "../lib/distribuciones";

export type ModoPrecisionNormal = "tabla" | "exacto";

export type TabNormal =
  | "prob"
  | "perc"
  | "binom"
  | "media"
  | "prop"
  | "param"
  | "suma"
  | "tabla";

export type TipoProbNormal =
  | "le"
  | "lt"
  | "ge"
  | "gt"
  | "btw_lt"
  | "btw_le"
  | "out";

export type TipoPercNormal = "le" | "gt" | "central";
export type TipoBinomNormal = "le" | "lt" | "ge" | "gt" | "eq" | "btw";
export type IncognitaParamNormal = "sigma" | "mu" | "ambos";
export type TipoSumaNormal = "total" | "comb";

const TABS_NORMAL: { id: TabNormal; sub: string; label: string }[] = [
  { id: "prob", sub: "P(a<X<b)", label: "PROB" },
  { id: "perc", sub: "percentil", label: "INV" },
  { id: "binom", sub: "np, √npq", label: "B→N" },
  { id: "media", sub: "σ/√n", label: "X̄" },
  { id: "prop", sub: "proporción", label: "p̂" },
  { id: "param", sub: "hallar µ o σ", label: "µ,σ?" },
  { id: "suma", sub: "sumas, X±Y", label: "ΣX" },
  { id: "tabla", sub: "P(Z≤z)", label: "Φ(z)" },
];

function CampanaNormalSvg({
  mu,
  sd,
  regiones,
  etiquetaX,
}: {
  mu: number;
  sd: number;
  regiones: [number, number][];
  etiquetaX: string;
}) {
  const safeSd = sd > 0 && Number.isFinite(sd) ? sd : 1;
  const safeMu = Number.isFinite(mu) ? mu : 0;
  const w = 600;
  const h = 190;
  const padL = 26;
  const padR = 20;
  const padT = 14;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxPdf = pdfNormal(0);

  const xToPx = (xVal: number) => {
    const z = (xVal - safeMu) / safeSd;
    const clamped = Math.max(-4, Math.min(4, z));
    return padL + ((clamped + 4) / 8) * plotW;
  };

  const puntos: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const z = -4 + (8 * i) / steps;
    const px = padL + ((z + 4) / 8) * plotW;
    const py = padT + plotH * (1 - pdfNormal(z) / maxPdf);
    puntos.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto max-h-[205px]"
        role="img"
        aria-label="Campana de distribución normal con área sombreada"
      >
        {regiones.map(([lo, hi], idx) => {
          const xStart = Number.isFinite(lo) ? xToPx(lo) : padL;
          const xEnd = Number.isFinite(hi) ? xToPx(hi) : padL + plotW;
          if (!(xEnd > xStart)) return null;
          const subPts: string[] = [`M ${xStart.toFixed(1)} ${padT + plotH}`];
          const nSub = 60;
          for (let s = 0; s <= nSub; s++) {
            const px = xStart + ((xEnd - xStart) * s) / nSub;
            const z = ((px - padL) / plotW) * 8 - 4;
            const py = padT + plotH * (1 - pdfNormal(z) / maxPdf);
            subPts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
          }
          subPts.push(`L ${xEnd.toFixed(1)} ${padT + plotH} Z`);
          return (
            <path
              key={idx}
              d={subPts.join(" ")}
              fill="rgba(29, 78, 216, 0.22)"
            />
          );
        })}

        <path
          d={puntos.join(" ")}
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
        />

        <line
          x1={padL}
          y1={padT + plotH}
          x2={padL + plotW}
          y2={padT + plotH}
          stroke="#475569"
          strokeWidth="1"
        />

        {[-3, -2, -1, 0, 1, 2, 3].map((kz) => {
          const px = padL + ((kz + 4) / 8) * plotW;
          const valX = safeMu + kz * safeSd;
          return (
            <g key={kz}>
              <line
                x1={px}
                y1={padT + plotH}
                x2={px}
                y2={padT + plotH + 4}
                stroke="#475569"
              />
              <text
                x={px}
                y={padT + plotH + 15}
                textAnchor="middle"
                fontSize="9.5"
                fill="#334155"
              >
                {Number(valX.toFixed(2))}
              </text>
              <text
                x={px}
                y={padT + plotH + 26}
                textAnchor="middle"
                fontSize="9"
                fill="#64748b"
              >
                z={kz}
              </text>
            </g>
          );
        })}

        <text
          x={w - padR}
          y={padT + plotH - 4}
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          fill="#0f172a"
        >
          {etiquetaX}
        </text>
      </svg>
    </div>
  );
}

export default function Normal() {
  const [precision, setPrecision] = useState<ModoPrecisionNormal>("tabla");
  const [tab, setTab] = useState<TabNormal>("prob");
  const [copiado, setCopiado] = useState(false);

  const [probMu, setProbMu] = useState("0");
  const [probSd, setProbSd] = useState("1");
  const [probType, setProbType] = useState<TipoProbNormal>("lt");
  const [probA, setProbA] = useState("1.25");
  const [probB, setProbB] = useState("2");
  const [probIsVar, setProbIsVar] = useState(false);

  const [percMu, setPercMu] = useState("70");
  const [percSd, setPercSd] = useState("10");
  const [percType, setPercType] = useState<TipoPercNormal>("le");
  const [percP, setPercP] = useState("0.10");
  const [percIsVar, setPercIsVar] = useState(false);

  const [binN, setBinN] = useState("100");
  const [binP, setBinP] = useState("0.5");
  const [binType, setBinType] = useState<TipoBinomNormal>("le");
  const [binK, setBinK] = useState("60");
  const [binK2, setBinK2] = useState("55");

  const [medMu, setMedMu] = useState("50");
  const [medSd, setMedSd] = useState("10");
  const [medN, setMedN] = useState("25");
  const [medType, setMedType] = useState<TipoProbNormal>("le");
  const [medA, setMedA] = useState("53");
  const [medB, setMedB] = useState("55");
  const [medIsVar, setMedIsVar] = useState(false);

  const [propP, setPropP] = useState("40%");
  const [propN, setPropN] = useState("200");
  const [propType, setPropType] = useState<TipoProbNormal>("gt");
  const [propA, setPropA] = useState("45%");
  const [propB, setPropB] = useState("50%");

  const [paramInc, setParamInc] = useState<IncognitaParamNormal>("sigma");
  const [paramMu, setParamMu] = useState("70");
  const [paramSd, setParamSd] = useState("10");
  const [paramT1, setParamT1] = useState<"le" | "gt">("gt");
  const [paramX1, setParamX1] = useState("80");
  const [paramP1, setParamP1] = useState("10%");
  const [paramT2, setParamT2] = useState<"le" | "gt">("gt");
  const [paramX2, setParamX2] = useState("90");
  const [paramP2, setParamP2] = useState("5%");

  const [sumaKind, setSumaKind] = useState<TipoSumaNormal>("total");
  const [sumaMu, setSumaMu] = useState("20");
  const [sumaSd, setSumaSd] = useState("2");
  const [sumaN, setSumaN] = useState("30");
  const [sumaC1, setSumaC1] = useState("1");
  const [sumaMu1, setSumaMu1] = useState("50");
  const [sumaS1, setSumaS1] = useState("3");
  const [sumaC2, setSumaC2] = useState("-1");
  const [sumaMu2, setSumaMu2] = useState("45");
  const [sumaS2, setSumaS2] = useState("4");
  const [sumaType, setSumaType] = useState<TipoProbNormal>("gt");
  const [sumaA, setSumaA] = useState("610");
  const [sumaB, setSumaB] = useState("620");

  const salida = useMemo(
    () =>
      calcularNormal(precision, tab, {
        probMu,
        probSd,
        probType,
        probA,
        probB,
        probIsVar,
        percMu,
        percSd,
        percType,
        percP,
        percIsVar,
        binN,
        binP,
        binType,
        binK,
        binK2,
        medMu,
        medSd,
        medN,
        medType,
        medA,
        medB,
        medIsVar,
        propP,
        propN,
        propType,
        propA,
        propB,
        paramInc,
        paramMu,
        paramSd,
        paramT1,
        paramX1,
        paramP1,
        paramT2,
        paramX2,
        paramP2,
        sumaKind,
        sumaMu,
        sumaSd,
        sumaN,
        sumaC1,
        sumaMu1,
        sumaS1,
        sumaC2,
        sumaMu2,
        sumaS2,
        sumaType,
        sumaA,
        sumaB,
      }),
    [
      precision,
      tab,
      probMu,
      probSd,
      probType,
      probA,
      probB,
      probIsVar,
      percMu,
      percSd,
      percType,
      percP,
      percIsVar,
      binN,
      binP,
      binType,
      binK,
      binK2,
      medMu,
      medSd,
      medN,
      medType,
      medA,
      medB,
      medIsVar,
      propP,
      propN,
      propType,
      propA,
      propB,
      paramInc,
      paramMu,
      paramSd,
      paramT1,
      paramX1,
      paramP1,
      paramT2,
      paramX2,
      paramP2,
      sumaKind,
      sumaMu,
      sumaSd,
      sumaN,
      sumaC1,
      sumaMu1,
      sumaS1,
      sumaC2,
      sumaMu2,
      sumaS2,
      sumaType,
      sumaA,
      sumaB,
    ]
  );

  const tieneDosLimites = (t: TipoProbNormal) =>
    t === "btw_lt" || t === "btw_le" || t === "out";
  const letraSuma = sumaKind === "total" ? "T" : "W";
  const tabActivaInfo = TABS_NORMAL.find((item) => item.id === tab);

  const copiarProc = async () => {
    if (!salida.procedimientoTexto) return;
    try {
      await navigator.clipboard.writeText(salida.procedimientoTexto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <section
      aria-label="Calculadora de la distribución normal"
      className="w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-900 shadow-sm overflow-hidden"
    >
      <header className="bg-slate-900 px-6 py-4 text-white border-b-4 border-amber-500 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Distribución normal
          </h2>
          <p className="text-xs text-slate-300">
            X ~ N(µ, σ) · Z = (X − µ)/σ · Φ(z) = P(Z ≤ z)
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <div className="inline-flex rounded-lg bg-slate-800 p-1 border border-slate-700">
            <button
              type="button"
              aria-pressed={precision === "tabla"}
              onClick={() => setPrecision("tabla")}
              className={`rounded-md px-3 py-1.5 text-left transition-colors cursor-pointer ${
                precision === "tabla"
                  ? "bg-amber-500 text-slate-950 font-bold"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <span className="block text-[10px] leading-none opacity-80">
                redondeado
              </span>
              <span className="text-xs font-bold">TABLA</span>
            </button>
            <button
              type="button"
              aria-pressed={precision === "exacto"}
              onClick={() => setPrecision("exacto")}
              className={`rounded-md px-3 py-1.5 text-left transition-colors cursor-pointer ${
                precision === "exacto"
                  ? "bg-amber-500 text-slate-950 font-bold"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <span className="block text-[10px] leading-none opacity-80">
                sin redondear
              </span>
              <span className="text-xs font-bold">EXACTO</span>
            </button>
          </div>
        </div>
      </header>

      <div className="p-5 space-y-4">
        <nav
          role="tablist"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2"
        >
          {TABS_NORMAL.map((item) => {
            const activa = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => setTab(item.id)}
                className={`rounded-lg border px-2.5 py-2 text-center transition-colors cursor-pointer ${
                  activa
                    ? "border-blue-700 bg-blue-700 text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span
                  className={`block text-[10px] ${
                    activa ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {item.sub}
                </span>
                <span className="text-xs font-bold">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Datos · {tabActivaInfo?.label}
              </h3>
              <span className="text-xs text-slate-500">
                {tabActivaInfo?.sub}
              </span>
            </div>

            {tab === "prob" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      µ · MEDIA
                    </label>
                    <input
                      type="text"
                      value={probMu}
                      onChange={(e) => setProbMu(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {probIsVar ? "σ² · VARIANZA" : "σ · DESV. ESTÁNDAR"}
                    </label>
                    <input
                      type="text"
                      value={probSd}
                      onChange={(e) => setProbSd(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    PROBABILIDAD BUSCADA
                  </label>
                  <select
                    value={probType}
                    onChange={(e) =>
                      setProbType(e.target.value as TipoProbNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="le">P(X ≤ a)</option>
                    <option value="lt">P(X &lt; a)</option>
                    <option value="ge">P(X ≥ a)</option>
                    <option value="gt">P(X &gt; a)</option>
                    <option value="btw_lt">P(a &lt; X &lt; b)</option>
                    <option value="btw_le">P(a ≤ X ≤ b)</option>
                    <option value="out">P(X &lt; a o X &gt; b)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      a
                    </label>
                    <input
                      type="text"
                      value={probA}
                      onChange={(e) => setProbA(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  {tieneDosLimites(probType) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={probB}
                        onChange={(e) => setProbB(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={probIsVar}
                    onChange={(e) => setProbIsVar(e.target.checked)}
                  />
                  <span>Me dieron la varianza σ²</span>
                </label>
              </div>
            )}

            {tab === "perc" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      µ · MEDIA
                    </label>
                    <input
                      type="text"
                      value={percMu}
                      onChange={(e) => setPercMu(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {percIsVar ? "σ² · VARIANZA" : "σ · DESV. ESTÁNDAR"}
                    </label>
                    <input
                      type="text"
                      value={percSd}
                      onChange={(e) => setPercSd(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    ME DAN
                  </label>
                  <select
                    value={percType}
                    onChange={(e) =>
                      setPercType(e.target.value as TipoPercNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="le">P(X ≤ x) = p · percentil / inferior</option>
                    <option value="gt">P(X &gt; x) = p · superior</option>
                    <option value="central">P(x₁ &lt; X &lt; x₂) = p · central</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    p · PROBABILIDAD
                  </label>
                  <input
                    type="text"
                    value={percP}
                    onChange={(e) => setPercP(e.target.value)}
                    placeholder="0.10 o 10%"
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={percIsVar}
                    onChange={(e) => setPercIsVar(e.target.checked)}
                  />
                  <span>Me dieron la varianza σ²</span>
                </label>
              </div>
            )}

            {tab === "binom" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      n · ENSAYOS
                    </label>
                    <input
                      type="text"
                      value={binN}
                      onChange={(e) => setBinN(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      p · ÉXITO
                    </label>
                    <input
                      type="text"
                      value={binP}
                      onChange={(e) => setBinP(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    PROBABILIDAD BUSCADA
                  </label>
                  <select
                    value={binType}
                    onChange={(e) =>
                      setBinType(e.target.value as TipoBinomNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="le">P(X ≤ k)</option>
                    <option value="lt">P(X &lt; k)</option>
                    <option value="ge">P(X ≥ k)</option>
                    <option value="gt">P(X &gt; k)</option>
                    <option value="eq">P(X = k)</option>
                    <option value="btw">P(a ≤ X ≤ b)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {binType === "btw" ? "a" : "k"}
                    </label>
                    <input
                      type="text"
                      value={binK}
                      onChange={(e) => setBinK(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  {binType === "btw" && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={binK2}
                        onChange={(e) => setBinK2(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "media" && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      µ
                    </label>
                    <input
                      type="text"
                      value={medMu}
                      onChange={(e) => setMedMu(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {medIsVar ? "σ²" : "σ"}
                    </label>
                    <input
                      type="text"
                      value={medSd}
                      onChange={(e) => setMedSd(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      n
                    </label>
                    <input
                      type="text"
                      value={medN}
                      onChange={(e) => setMedN(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    PROBABILIDAD BUSCADA
                  </label>
                  <select
                    value={medType}
                    onChange={(e) =>
                      setMedType(e.target.value as TipoProbNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="le">P(X̄ ≤ a)</option>
                    <option value="lt">P(X̄ &lt; a)</option>
                    <option value="ge">P(X̄ ≥ a)</option>
                    <option value="gt">P(X̄ &gt; a)</option>
                    <option value="btw_lt">P(a &lt; X̄ &lt; b)</option>
                    <option value="btw_le">P(a ≤ X̄ ≤ b)</option>
                    <option value="out">P(X̄ &lt; a o X̄ &gt; b)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      a
                    </label>
                    <input
                      type="text"
                      value={medA}
                      onChange={(e) => setMedA(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  {tieneDosLimites(medType) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={medB}
                        onChange={(e) => setMedB(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={medIsVar}
                    onChange={(e) => setMedIsVar(e.target.checked)}
                  />
                  <span>Me dieron la varianza σ²</span>
                </label>
              </div>
            )}

            {tab === "prop" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      p · PROPORCIÓN
                    </label>
                    <input
                      type="text"
                      value={propP}
                      onChange={(e) => setPropP(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      n · MUESTRA
                    </label>
                    <input
                      type="text"
                      value={propN}
                      onChange={(e) => setPropN(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    PROBABILIDAD BUSCADA
                  </label>
                  <select
                    value={propType}
                    onChange={(e) =>
                      setPropType(e.target.value as TipoProbNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="le">P(p̂ ≤ a)</option>
                    <option value="lt">P(p̂ &lt; a)</option>
                    <option value="ge">P(p̂ ≥ a)</option>
                    <option value="gt">P(p̂ &gt; a)</option>
                    <option value="btw_lt">P(a &lt; p̂ &lt; b)</option>
                    <option value="btw_le">P(a ≤ p̂ ≤ b)</option>
                    <option value="out">P(p̂ &lt; a o p̂ &gt; b)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      a
                    </label>
                    <input
                      type="text"
                      value={propA}
                      onChange={(e) => setPropA(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  {tieneDosLimites(propType) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={propB}
                        onChange={(e) => setPropB(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "param" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    ¿QUÉ HAY QUE ENCONTRAR?
                  </label>
                  <select
                    value={paramInc}
                    onChange={(e) =>
                      setParamInc(e.target.value as IncognitaParamNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="sigma">σ (dado µ y probabilidad)</option>
                    <option value="mu">µ (dado σ y probabilidad)</option>
                    <option value="ambos">µ y σ (dos probabilidades)</option>
                  </select>
                </div>
                {paramInc === "sigma" && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      µ · MEDIA
                    </label>
                    <input
                      type="text"
                      value={paramMu}
                      onChange={(e) => setParamMu(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                )}
                {paramInc === "mu" && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      σ · DESV. ESTÁNDAR
                    </label>
                    <input
                      type="text"
                      value={paramSd}
                      onChange={(e) => setParamSd(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      TIPO 1
                    </label>
                    <select
                      value={paramT1}
                      onChange={(e) => setParamT1(e.target.value as "le" | "gt")}
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="le">P(X ≤ x)</option>
                      <option value="gt">P(X &gt; x)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      x₁
                    </label>
                    <input
                      type="text"
                      value={paramX1}
                      onChange={(e) => setParamX1(e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      PROB 1
                    </label>
                    <input
                      type="text"
                      value={paramP1}
                      onChange={(e) => setParamP1(e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    />
                  </div>
                </div>
                {paramInc === "ambos" && (
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        TIPO 2
                      </label>
                      <select
                        value={paramT2}
                        onChange={(e) =>
                          setParamT2(e.target.value as "le" | "gt")
                        }
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="le">P(X ≤ x)</option>
                        <option value="gt">P(X &gt; x)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        x₂
                      </label>
                      <input
                        type="text"
                        value={paramX2}
                        onChange={(e) => setParamX2(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        PROB 2
                      </label>
                      <input
                        type="text"
                        value={paramP2}
                        onChange={(e) => setParamP2(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === "suma" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    TIPO DE SUMA
                  </label>
                  <select
                    value={sumaKind}
                    onChange={(e) =>
                      setSumaKind(e.target.value as TipoSumaNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="total">
                      Total de n variables iguales (T = X₁ + … + Xₙ)
                    </option>
                    <option value="comb">
                      Combinación de dos normales (W = c₁X + c₂Y)
                    </option>
                  </select>
                </div>
                {sumaKind === "total" ? (
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        µ
                      </label>
                      <input
                        type="text"
                        value={sumaMu}
                        onChange={(e) => setSumaMu(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        σ
                      </label>
                      <input
                        type="text"
                        value={sumaSd}
                        onChange={(e) => setSumaSd(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        n
                      </label>
                      <input
                        type="text"
                        value={sumaN}
                        onChange={(e) => setSumaN(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">
                          c₁
                        </label>
                        <input
                          type="text"
                          value={sumaC1}
                          onChange={(e) => setSumaC1(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">
                          µ_X
                        </label>
                        <input
                          type="text"
                          value={sumaMu1}
                          onChange={(e) => setSumaMu1(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">
                          σ_X
                        </label>
                        <input
                          type="text"
                          value={sumaS1}
                          onChange={(e) => setSumaS1(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">
                          c₂
                        </label>
                        <input
                          type="text"
                          value={sumaC2}
                          onChange={(e) => setSumaC2(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">
                          µ_Y
                        </label>
                        <input
                          type="text"
                          value={sumaMu2}
                          onChange={(e) => setSumaMu2(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">
                          σ_Y
                        </label>
                        <input
                          type="text"
                          value={sumaS2}
                          onChange={(e) => setSumaS2(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    PROBABILIDAD BUSCADA
                  </label>
                  <select
                    value={sumaType}
                    onChange={(e) =>
                      setSumaType(e.target.value as TipoProbNormal)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="le">P({letraSuma} ≤ a)</option>
                    <option value="lt">P({letraSuma} &lt; a)</option>
                    <option value="ge">P({letraSuma} ≥ a)</option>
                    <option value="gt">P({letraSuma} &gt; a)</option>
                    <option value="btw_lt">P(a &lt; {letraSuma} &lt; b)</option>
                    <option value="btw_le">P(a ≤ {letraSuma} ≤ b)</option>
                    <option value="out">
                      P({letraSuma} &lt; a o {letraSuma} &gt; b)
                    </option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      a
                    </label>
                    <input
                      type="text"
                      value={sumaA}
                      onChange={(e) => setSumaA(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  {tieneDosLimites(sumaType) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        b
                      </label>
                      <input
                        type="text"
                        value={sumaB}
                        onChange={(e) => setSumaB(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "tabla" && (
              <p className="text-xs text-slate-600">
                Valores de referencia de Φ(z): Φ(0) = 0.5000 · Φ(1) = 0.8413 ·
                Φ(1.645) = 0.9500 · Φ(1.96) = 0.9750 · Φ(2.576) = 0.9950.
              </p>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Resultado · {tabActivaInfo?.label}
                </span>
                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                  {precision === "tabla" ? "TABLA" : "EXACTO"}
                </span>
              </div>

              {salida.eventoTexto && (
                <p className="font-mono text-xs text-slate-600">
                  {salida.eventoTexto}
                </p>
              )}

              <div className="text-3xl font-bold text-blue-700 break-words">
                {salida.errores.length > 0 ? "Error" : salida.resultadoPrincipal}
              </div>

              {salida.subtituloResultado && salida.errores.length === 0 && (
                <p className="text-xs font-medium text-slate-700">
                  {salida.subtituloResultado}
                </p>
              )}

              {salida.errores.length > 0 && (
                <ul className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 space-y-1">
                  {salida.errores.map((err, idx) => (
                    <li key={idx}>• {err}</li>
                  ))}
                </ul>
              )}

              <CampanaNormalSvg
                mu={salida.grafica.mu}
                sd={salida.grafica.sd}
                regiones={salida.grafica.regiones}
                etiquetaX={salida.grafica.etiquetaX}
              />
              <p className="text-[11px] text-slate-500">{salida.grafica.nota}</p>
            </div>

            <div className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Procedimiento
                </h3>
                <button
                  type="button"
                  onClick={copiarProc}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  {copiado ? "¡COPIADO!" : "COPIAR"}
                </button>
              </div>

              <pre className="min-h-[130px] flex-1 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800 overflow-y-auto">
                {salida.procedimientoTexto}
              </pre>

              {salida.totalTexto && (
                <div className="rounded-lg bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-900">
                  {salida.totalTexto}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}