export type ModoHiper =
  | "Exactamente k"
  | "Al menos k"
  | "Como máximo k"
  | "Más de k"
  | "Menos de k"
  | "Entre a y b (incluidos)";

export interface FilaTablaHiper {
  k: number;
  probabilidad: string;
  porcentaje: string;
  acumulada: string;
  incluido: "Sí" | "No";
  rawProb: number;
}

export interface ResultadoHiper {
  ok: boolean;
  error?: string;
  resultado: number;
  resultadoTexto: string;
  interpretacion: string;
  estadisticos: { media: string; varianza: string; desviacion: string };
  momentos: {
    mu1: string;
    mu2: string;
    mu3: string;
    mu4: string;
    alpha3Valor: string;
    alpha3Desc: string;
    alpha4Valor: string;
    alpha4Desc: string;
  };
  filas: FilaTablaHiper[];
  procedimiento: string;
  grafica: {
    xs: number[];
    ps: number[];
    elegidos: number[];
    nota: string;
  };
}

function combBigInt(n: number, k: number): bigint {
  if (k < 0 || k > n) return BigInt(0);
  const kk = Math.min(k, n - k);
  let num = BigInt(1);
  let den = BigInt(1);
  for (let i = 0; i < kk; i++) {
    num *= BigInt(n - i);
    den *= BigInt(i + 1);
  }
  return num / den;
}

function probHiperExacta(N: number, m: number, n: number, k: number): number {
  const minK = Math.max(0, n - (N - m));
  const maxK = Math.min(n, m);
  if (k < minK || k > maxK) return 0;
  const num = combBigInt(m, k) * combBigInt(N - m, n - k);
  const den = combBigInt(N, n);
  if (den === BigInt(0)) return 0;
  const escala = BigInt("1000000000000");
  return Number((num * escala) / den) / Number(escala);
}

function factDesc(a: number, r: number): number {
  if (r <= 0) return 1;
  if (a < r) return 0;
  let prod = 1;
  for (let i = 0; i < r; i++) prod *= a - i;
  return prod;
}

function clasificarAsimetria(a3: number): string {
  if (Math.abs(a3) < 1e-6) return "Simétrica (α₃ = 0)";
  if (a3 > 0) return "Asimétrica positiva · sesgada a la derecha (α₃ > 0)";
  return "Asimétrica negativa · sesgada a la izquierda (α₃ < 0)";
}

function clasificarCurtosis(a4: number): string {
  if (Math.abs(a4 - 3) < 1e-6) return "Mesocúrtica · forma campana normal (α₄ = 3)";
  if (a4 > 3) return "Leptocúrtica · más picuda / concentrada (α₄ > 3)";
  return "Platicúrtica · más plana / achatada (α₄ < 3)";
}

function parseEnteroEstricto(raw: string, etiqueta: string): number {
  const limpio = raw.trim().replace(",", ".");
  if (!limpio || !/^[+-]?\d+$/.test(limpio)) {
    throw new Error(`${etiqueta} debe ser un número entero válido.`);
  }
  return parseInt(limpio, 10);
}

export function calcularHipergeometrica(
  rawN: string,
  rawM: string,
  rawNmuestra: string,
  modo: ModoHiper,
  rawA: string,
  rawB: string
): ResultadoHiper {
  const vacio: ResultadoHiper = {
    ok: false,
    resultado: 0,
    resultadoTexto: "—",
    interpretacion: "Ingresa los datos y pulsa «Calcular probabilidad».",
    estadisticos: { media: "—", varianza: "—", desviacion: "—" },
    momentos: {
      mu1: "—",
      mu2: "—",
      mu3: "—",
      mu4: "—",
      alpha3Valor: "—",
      alpha3Desc: "—",
      alpha4Valor: "—",
      alpha4Desc: "—",
    },
    filas: [],
    procedimiento: "",
    grafica: { xs: [], ps: [], elegidos: [], nota: "" },
  };

  try {
    const N = parseEnteroEstricto(rawN, "N");
    const m = parseEnteroEstricto(rawM, "m");
    const n = parseEnteroEstricto(rawNmuestra, "n");
    const a = parseEnteroEstricto(rawA, "k o límite a");
    const b =
      modo === "Entre a y b (incluidos)"
        ? parseEnteroEstricto(rawB, "Límite b")
        : null;

    if (!(N >= 1 && m >= 0 && m <= N && n >= 0 && n <= N)) {
      throw new Error("Se requiere N ≥ 1, 0 ≤ m ≤ N y 0 ≤ n ≤ N.");
    }
    if (N > 100000) {
      throw new Error("Para mantener la interfaz fluida, N no puede superar 100 000.");
    }
    if (modo === "Entre a y b (incluidos)" && b !== null && a > b) {
      throw new Error("Para un intervalo debe cumplirse a ≤ b.");
    }

    const minimo = Math.max(0, n - (N - m));
    const maximo = Math.min(n, m);
    if (maximo - minimo > 6000) {
      throw new Error("El rango contiene más de 6001 valores. Prueba una muestra menor.");
    }

    const xs: number[] = [];
    const ps: number[] = [];
    for (let x = minimo; x <= maximo; x++) {
      xs.push(x);
      ps.push(probHiperExacta(N, m, n, x));
    }

    let filtro: (x: number) => boolean;
    let frase: string;
    let simbolo: string;
    switch (modo) {
      case "Exactamente k":
        filtro = (x) => x === a;
        frase = `exactamente ${a}`;
        simbolo = `= ${a}`;
        break;
      case "Al menos k":
        filtro = (x) => x >= a;
        frase = `al menos ${a}`;
        simbolo = `≥ ${a}`;
        break;
      case "Como máximo k":
        filtro = (x) => x <= a;
        frase = `como máximo ${a}`;
        simbolo = `≤ ${a}`;
        break;
      case "Más de k":
        filtro = (x) => x > a;
        frase = `más de ${a}`;
        simbolo = `> ${a}`;
        break;
      case "Menos de k":
        filtro = (x) => x < a;
        frase = `menos de ${a}`;
        simbolo = `< ${a}`;
        break;
      default:
        filtro = (x) => b !== null && x >= a && x <= b;
        frase = `entre ${a} y ${b} (incluidos)`;
        simbolo = `∈ [${a}, ${b}]`;
        break;
    }

    const elegidos = xs.filter(filtro);
    let sumaSel = 0;
    for (const x of elegidos) {
      sumaSel += ps[x - minimo];
    }
    const pFinal = Math.min(1, Math.max(0, sumaSel));

    const media = (n * m) / N;
    const mu1 = media;
    const momFact = (r: number) => {
      const den = factDesc(N, r);
      if (den === 0) return 0;
      return (factDesc(n, r) * factDesc(m, r)) / den;
    };
    const f2 = momFact(2);
    const f3 = momFact(3);
    const f4 = momFact(4);
    const mu2 = f2 + mu1;
    const mu3 = f3 + 3 * f2 + mu1;
    const mu4 = f4 + 6 * f3 + 7 * f2 + mu1;

    const varianza =
      N > 1 ? (n * m * (N - m) * (N - n)) / (N * N * (N - 1)) : 0;
    const desviacion = Math.sqrt(Math.max(0, varianza));

    const denomA3 = Math.sqrt(n * m * (N - m) * (N - n)) * (N - 2);
    const alpha3 =
      N > 2 && varianza > 0 && denomA3 > 0
        ? ((N - 2 * m) * Math.sqrt(N - 1) * (N - 2 * n)) / denomA3
        : 0;

    const denomA4 = n * m * (N - m) * (N - n) * (N - 2) * (N - 3);
    let alpha4 = varianza > 0 ? 3 : 0;
    if (N > 3 && varianza > 0 && denomA4 > 0) {
      const parte1 =
        (N - 1) *
        N *
        N *
        (N * (N + 1) - 6 * m * (N - m) - 6 * n * (N - n));
      const parte2 = 6 * n * m * (N - m) * (N - n) * (5 * N - 6);
      alpha4 = 3 + (parte1 + parte2) / denomA4;
    }

    const elegidosSet = new Set(elegidos);
    let acum = 0;
    const filas: FilaTablaHiper[] = xs.map((x, idx) => {
      const px = ps[idx];
      acum = Math.min(1, acum + px);
      return {
        k: x,
        probabilidad: px.toFixed(8),
        porcentaje: `${(px * 100).toFixed(4)}%`,
        acumulada: acum.toFixed(8),
        incluido: elegidosSet.has(x) ? "Sí" : "No",
        rawProb: px,
      };
    });

    const procLines: string[] = [
      "DISTRIBUCIÓN HIPERGEOMÉTRICA · PROCEDIMIENTO",
      "====================================================",
      "",
      "1. Identificar los datos",
      `   N = ${N} (población total), m = ${m} (clase A), N - m = ${N - m} (clase B), n = ${n} (muestra)`,
      "",
      "2. Rango de X",
      `   k_min = max(0, ${n} - (${N} - ${m})) = ${minimo}, k_max = min(${n}, ${m}) = ${maximo}`,
      "",
      "3. Fórmula",
      `   P(X = k) = [C(m, k) · C(N - m, n - k)] / C(N, n)`,
      "",
      "4. Evento solicitado",
      `   P(X ${simbolo}) -> Valores incluidos: ${
        elegidos.length ? elegidos.join(", ") : "ninguno"
      }`,
      "",
      "5. Resultado",
      `   P(X ${simbolo}) = ${pFinal.toFixed(10)} (${(pFinal * 100).toFixed(6)}%)`,
      "",
      "6. Estadísticos y momentos",
      `   E[X] = ${media.toFixed(6)}, Var(X) = ${varianza.toFixed(6)}, σ = ${desviacion.toFixed(6)}`,
      `   μ₁ = ${mu1.toFixed(6)}, μ₂ = ${mu2.toFixed(6)}, μ₃ = ${mu3.toFixed(6)}, μ₄ = ${mu4.toFixed(6)}`,
      `   α₃ = ${alpha3.toFixed(6)} (${clasificarAsimetria(alpha3)})`,
      `   α₄ = ${alpha4.toFixed(6)} (${clasificarCurtosis(alpha4)})`,
    ];

    return {
      ok: true,
      resultado: pFinal,
      resultadoTexto: `${pFinal.toFixed(8)} · ${(pFinal * 100).toFixed(4)}%`,
      interpretacion: `Al seleccionar ${n} elementos al azar y sin reemplazo de una población de ${N}, donde ${m} pertenecen a la clase A, existe una probabilidad del ${(pFinal * 100).toFixed(4)}% de obtener ${frase} elementos de esa clase.`,
      estadisticos: {
        media: media.toFixed(5),
        varianza: varianza.toFixed(5),
        desviacion: desviacion.toFixed(5),
      },
      momentos: {
        mu1: mu1.toFixed(5),
        mu2: mu2.toFixed(5),
        mu3: mu3.toFixed(5),
        mu4: mu4.toFixed(5),
        alpha3Valor: `α₃ = ${alpha3.toFixed(5)}`,
        alpha3Desc: clasificarAsimetria(alpha3),
        alpha4Valor: `α₄ = ${alpha4.toFixed(5)}`,
        alpha4Desc: clasificarCurtosis(alpha4),
      },
      filas,
      procedimiento: procLines.join("\n"),
      grafica: {
        xs,
        ps,
        elegidos,
        nota: "Color fuerte: valores incluidos en el evento · Gris: otros valores posibles.",
      },
    };
  } catch (err) {
    return {
      ...vacio,
      error: err instanceof Error ? err.message : "Error al validar los datos.",
    };
  }
}

/* ==================== NORMAL ==================== */

export function phiNormal(z: number): number {
  if (Number.isNaN(z)) return NaN;
  const x = Math.abs(z);
  let c = 0;
  if (x > 37) {
    c = 0;
  } else {
    const e = Math.exp((-x * x) / 2);
    if (x < 7.07106781186547) {
      let n = 3.52624965998911e-2 * x + 0.700383064443688;
      n = n * x + 6.37396220353165;
      n = n * x + 33.912866078383;
      n = n * x + 112.079291497871;
      n = n * x + 221.213596169931;
      n = n * x + 220.206867912376;

      let d = 8.83883476483184e-2 * x + 1.75566716318264;
      d = d * x + 16.064177579207;
      d = d * x + 86.7807322029461;
      d = d * x + 296.564248779674;
      d = d * x + 637.333633378831;
      d = d * x + 793.826512519948;
      d = d * x + 440.413735824752;
      c = (e * n) / d;
    } else {
      let b = x + 0.65;
      b = x + 4 / b;
      b = x + 3 / b;
      b = x + 2 / b;
      b = x + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return z > 0 ? 1 - c : c;
}

export function pdfNormal(z: number): number {
  return Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
}

export function invPhiNormal(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.38357751867269e2, -3.066479806614716e1, 2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0,
    -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0,
    3.754408661907416e0,
  ];
  const pl = 0.02425;
  let q: number;
  let x: number;
  if (p < pl) {
    q = Math.sqrt(-2 * Math.log(p));
    x =
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= 1 - pl) {
    q = p - 0.5;
    const r = q * q;
    x =
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) *
        q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    q = Math.sqrt(-2 * Math.log(1 - p));
    x =
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  for (let i = 0; i < 2; i++) {
    const err = phiNormal(x) - p;
    const u = (err * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2));
    x = x - u / (1 + (x * u) / 2);
  }
  return x;
}

function round2(z: number): number {
  const s = z < 0 ? -1 : 1;
  const r = (s * Math.round(Math.abs(z) * 100 + 1e-7)) / 100;
  return r === 0 ? 0 : r;
}

function round4(p: number): number {
  const s = p < 0 ? -1 : 1;
  const r = (s * Math.round(Math.abs(p) * 1e4 + 1e-7)) / 1e4;
  return r === 0 ? 0 : r;
}

function parseNumNormal(raw: string, nombre: string, admitePct = false): number {
  const crudo = raw.trim();
  if (!crudo) throw new Error(`Falta el valor de ${nombre}.`);
  let s = crudo.replace(",", ".").replace(/[−–]/g, "-");
  let esPct = false;
  if (admitePct && /%$/.test(s)) {
    s = s.slice(0, -1).trim();
    esPct = true;
  }
  const v = Number(s);
  if (!s || !Number.isFinite(v)) {
    throw new Error(`${nombre} no es un número válido («${crudo}»).`);
  }
  return esPct ? v / 100 : v;
}

function parseEnteroNormal(raw: string, nombre: string, min: number): number {
  const v = parseNumNormal(raw, nombre, false);
  if (!Number.isInteger(v) || v < min) {
    throw new Error(
      `${nombre} debe ser un entero ${min === 1 ? "positivo" : `≥ ${min}`}.`
    );
  }
  return v;
}

export interface ResultadoNormal {
  ok: boolean;
  errores: string[];
  resultadoPrincipal: string;
  eventoTexto: string;
  subtituloResultado: string;
  procedimientoTexto: string;
  totalTexto: string;
  grafica: {
    mu: number;
    sd: number;
    regiones: [number, number][];
    etiquetaX: string;
    nota: string;
  };
}

export function calcularNormal(
  precision: "tabla" | "exacto",
  tab: string,
  datos: Record<string, string | boolean>
): ResultadoNormal {
  const evalPhi = (z: number) =>
    precision === "tabla" ? round4(phiNormal(round2(z))) : phiNormal(z);
  const fmtZ = (z: number) =>
    precision === "tabla" ? round2(z).toFixed(2) : z.toFixed(4);
  const fmtP = (p: number) =>
    precision === "tabla" ? p.toFixed(4) : p.toFixed(6);
  const fmtPct = (p: number) =>
    `${(p * 100).toFixed(precision === "tabla" ? 2 : 4)}%`;

  const vacio: ResultadoNormal = {
    ok: false,
    errores: [],
    resultadoPrincipal: "0",
    eventoTexto: "",
    subtituloResultado: "",
    procedimientoTexto: "",
    totalTexto: "",
    grafica: {
      mu: 0,
      sd: 1,
      regiones: [],
      etiquetaX: "X",
      nota: "Campana con área sombreada, eje X y eje Z.",
    },
  };

  if (tab === "tabla") {
    return {
      ...vacio,
      ok: true,
      resultadoPrincipal: "Φ(z)",
      eventoTexto: "Tabla normal estándar Φ(z) = P(Z ≤ z)",
      subtituloResultado: "Rango de z entre −3.49 y 3.49",
      procedimientoTexto:
        "Selecciona un modo de cálculo (PROB, INV, B→N, X̄, p̂, µ,σ? o ΣX) para ver pasos detallados.",
      totalTexto: "Tabla Φ(z) lista",
    };
  }

  try {
    let mu = 0;
    let sd = 1;
    let tipo = "lt";
    let a = 0;
    let b = 0;
    let etiquetaX = "X";
    const pasos: string[] = [];
    let ev = "";

    if (tab === "prob" || tab === "media") {
      const pre = tab === "prob" ? "prob" : "med";
      mu = parseNumNormal(String(datos[`${pre}Mu`] ?? ""), "µ");
      const rawSd = parseNumNormal(
        String(datos[`${pre}Sd`] ?? ""),
        datos[`${pre}IsVar`] ? "varianza σ²" : "σ"
      );
      if (!(rawSd > 0)) {
        throw new Error("La desviación estándar / varianza debe ser mayor que 0.");
      }
      sd = datos[`${pre}IsVar`] ? Math.sqrt(rawSd) : rawSd;
      if (tab === "media") {
        const n = parseEnteroNormal(String(datos.medN ?? ""), "n", 1);
        sd = sd / Math.sqrt(n);
        etiquetaX = "X̄";
        pasos.push(`Error estándar: σ_X̄ = σ / √n = ${sd.toFixed(6)}`);
      }
      tipo = String(datos[`${pre}Type`] ?? "lt");
      a = parseNumNormal(String(datos[`${pre}A`] ?? ""), "a");
      if (tipo === "btw_lt" || tipo === "btw_le" || tipo === "out") {
        b = parseNumNormal(String(datos[`${pre}B`] ?? ""), "b");
        if (!(a < b)) throw new Error("Debe cumplirse a < b.");
      }
    } else if (tab === "perc") {
      mu = parseNumNormal(String(datos.percMu ?? ""), "µ");
      const rawSd = parseNumNormal(
        String(datos.percSd ?? ""),
        datos.percIsVar ? "varianza σ²" : "σ"
      );
      if (!(rawSd > 0)) throw new Error("σ debe ser mayor que 0.");
      sd = datos.percIsVar ? Math.sqrt(rawSd) : rawSd;
      const p = parseNumNormal(String(datos.percP ?? ""), "p", true);
      if (!(p > 0 && p < 1)) {
        throw new Error("La probabilidad p debe estar entre 0 y 1 (o 0% a 100%).");
      }
      const pTipo = String(datos.percType ?? "le");
      const target =
        pTipo === "le" ? p : pTipo === "gt" ? 1 - p : (1 + p) / 2;
      const z = invPhiNormal(target);
      const x = mu + z * sd;
      const regiones: [number, number][] =
        pTipo === "le"
          ? [[-Infinity, x]]
          : pTipo === "gt"
          ? [[x, Infinity]]
          : [[mu - z * sd, mu + z * sd]];

      return {
        ok: true,
        errores: [],
        resultadoPrincipal: x.toFixed(4),
        eventoTexto: `Percentil / inverso · p = ${p}`,
        subtituloResultado: `z = ${fmtZ(z)} · x = ${x.toFixed(6)}`,
        procedimientoTexto: [
          `1. Parámetros: µ = ${mu}, σ = ${sd.toFixed(6)}`,
          `2. Probabilidad acumulada objetivo Φ(z) = ${target.toFixed(6)}`,
          `3. Valor z correspondiente: z = ${fmtZ(z)}`,
          `4. x = µ + z·σ = ${mu} + (${fmtZ(z)})(${sd.toFixed(6)}) = ${x.toFixed(6)}`,
        ].join("\n"),
        totalTexto: `x = ${x.toFixed(6)} (z = ${fmtZ(z)})`,
        grafica: {
          mu,
          sd,
          regiones,
          etiquetaX: "X",
          nota: `Valor crítico x = ${x.toFixed(4)} (z = ${fmtZ(z)}).`,
        },
      };
    } else if (tab === "binom") {
      const n = parseEnteroNormal(String(datos.binN ?? ""), "n", 1);
      const p = parseNumNormal(String(datos.binP ?? ""), "p", true);
      if (!(p > 0 && p < 1)) throw new Error("p debe estar entre 0 y 1.");
      mu = n * p;
      sd = Math.sqrt(n * p * (1 - p));
      const bt = String(datos.binType ?? "le");
      const k = parseEnteroNormal(String(datos.binK ?? ""), "k", 0);
      if (k > n) throw new Error("k no puede ser mayor que n.");
      if (bt === "btw") {
        const k2 = parseEnteroNormal(String(datos.binK2 ?? ""), "b", 0);
        if (k2 > n || k > k2) throw new Error("Revisa los límites a ≤ b ≤ n.");
        a = k - 0.5;
        b = k2 + 0.5;
        tipo = "btw_lt";
      } else if (bt === "le") {
        a = k + 0.5;
        tipo = "le";
      } else if (bt === "lt") {
        a = k - 0.5;
        tipo = "le";
      } else if (bt === "ge") {
        a = k - 0.5;
        tipo = "ge";
      } else if (bt === "gt") {
        a = k + 0.5;
        tipo = "ge";
      } else {
        a = k - 0.5;
        b = k + 0.5;
        tipo = "btw_lt";
      }
      pasos.push(
        `Aproximación Binomial → Normal: µ = np = ${mu.toFixed(4)}, σ = √(npq) = ${sd.toFixed(4)}`
      );
    } else if (tab === "prop") {
      const p = parseNumNormal(String(datos.propP ?? ""), "p", true);
      const n = parseEnteroNormal(String(datos.propN ?? ""), "n", 1);
      if (!(p > 0 && p < 1)) throw new Error("p debe estar entre 0 y 1.");
      mu = p;
      sd = Math.sqrt((p * (1 - p)) / n);
      etiquetaX = "p̂";
      tipo = String(datos.propType ?? "gt");
      a = parseNumNormal(String(datos.propA ?? ""), "a", true);
      if (tipo === "btw_lt" || tipo === "btw_le" || tipo === "out") {
        b = parseNumNormal(String(datos.propB ?? ""), "b", true);
        if (!(a < b)) throw new Error("Debe cumplirse a < b.");
      }
    } else if (tab === "param") {
      const inc = String(datos.paramInc ?? "sigma");
      const t1 = String(datos.paramT1 ?? "gt");
      const x1 = parseNumNormal(String(datos.paramX1 ?? ""), "x");
      const p1 = parseNumNormal(String(datos.paramP1 ?? ""), "probabilidad", true);
      if (!(p1 > 0 && p1 < 1)) throw new Error("La probabilidad debe estar entre 0 y 1.");
      const z1 = invPhiNormal(t1 === "le" ? p1 : 1 - p1);

      if (inc === "sigma") {
        mu = parseNumNormal(String(datos.paramMu ?? ""), "µ");
        if (Math.abs(z1) < 1e-12) throw new Error("z = 0; no se puede despejar σ.");
        sd = (x1 - mu) / z1;
        if (!(sd > 0)) throw new Error("Con esos datos σ saldría negativa o cero.");
        return {
          ok: true,
          errores: [],
          resultadoPrincipal: `σ = ${sd.toFixed(5)}`,
          eventoTexto: `Despeje de σ con µ = ${mu}`,
          subtituloResultado: `z = ${fmtZ(z1)}`,
          procedimientoTexto: `z = (x - µ)/σ -> σ = (${x1} - ${mu}) / ${fmtZ(z1)} = ${sd.toFixed(6)}`,
          totalTexto: `σ = ${sd.toFixed(6)}`,
          grafica: {
            mu,
            sd,
            regiones: [t1 === "le" ? [-Infinity, x1] : [x1, Infinity]],
            etiquetaX: "X",
            nota: `Normal estimada N(${mu}, ${sd.toFixed(4)}).`,
          },
        };
      } else if (inc === "mu") {
        sd = parseNumNormal(String(datos.paramSd ?? ""), "σ");
        if (!(sd > 0)) throw new Error("σ debe ser mayor que 0.");
        mu = x1 - z1 * sd;
        return {
          ok: true,
          errores: [],
          resultadoPrincipal: `µ = ${mu.toFixed(5)}`,
          eventoTexto: `Despeje de µ con σ = ${sd}`,
          subtituloResultado: `z = ${fmtZ(z1)}`,
          procedimientoTexto: `µ = x - z·σ = ${x1} - (${fmtZ(z1)})(${sd}) = ${mu.toFixed(6)}`,
          totalTexto: `µ = ${mu.toFixed(6)}`,
          grafica: {
            mu,
            sd,
            regiones: [t1 === "le" ? [-Infinity, x1] : [x1, Infinity]],
            etiquetaX: "X",
            nota: `Normal estimada N(${mu.toFixed(4)}, ${sd}).`,
          },
        };
      } else {
        const t2 = String(datos.paramT2 ?? "gt");
        const x2 = parseNumNormal(String(datos.paramX2 ?? ""), "x₂");
        const p2 = parseNumNormal(String(datos.paramP2 ?? ""), "probabilidad 2", true);
        if (!(p2 > 0 && p2 < 1)) throw new Error("La probabilidad 2 debe estar entre 0 y 1.");
        if (x1 === x2) throw new Error("Los valores de x deben ser distintos.");
        const z2 = invPhiNormal(t2 === "le" ? p2 : 1 - p2);
        if (Math.abs(z2 - z1) < 1e-12) throw new Error("Sistema sin solución única.");
        sd = (x2 - x1) / (z2 - z1);
        if (!(sd > 0)) throw new Error("Con esos datos σ saldría negativa.");
        mu = x1 - z1 * sd;
        return {
          ok: true,
          errores: [],
          resultadoPrincipal: `µ = ${mu.toFixed(4)} · σ = ${sd.toFixed(4)}`,
          eventoTexto: "Sistema de dos condiciones normales",
          subtituloResultado: `z₁ = ${fmtZ(z1)}, z₂ = ${fmtZ(z2)}`,
          procedimientoTexto: `σ = (${x2} - ${x1}) / (${fmtZ(z2)} - ${fmtZ(z1)}) = ${sd.toFixed(6)}\nµ = ${x1} - (${fmtZ(z1)})(${sd.toFixed(6)}) = ${mu.toFixed(6)}`,
          totalTexto: `µ = ${mu.toFixed(6)}, σ = ${sd.toFixed(6)}`,
          grafica: {
            mu,
            sd,
            regiones: [
              t1 === "le" ? [-Infinity, x1] : [x1, Infinity],
              t2 === "le" ? [-Infinity, x2] : [x2, Infinity],
            ],
            etiquetaX: "X",
            nota: `Normal estimada N(${mu.toFixed(4)}, ${sd.toFixed(4)}).`,
          },
        };
      }
    } else if (tab === "suma") {
      const kind = String(datos.sumaKind ?? "total");
      if (kind === "total") {
        const mEach = parseNumNormal(String(datos.sumaMu ?? ""), "µ");
        const sEach = parseNumNormal(String(datos.sumaSd ?? ""), "σ");
        const n = parseEnteroNormal(String(datos.sumaN ?? ""), "n", 1);
        if (!(sEach > 0)) throw new Error("σ debe ser mayor que 0.");
        mu = n * mEach;
        sd = sEach * Math.sqrt(n);
        etiquetaX = "T";
      } else {
        const c1 = parseNumNormal(String(datos.sumaC1 ?? ""), "c₁");
        const mu1 = parseNumNormal(String(datos.sumaMu1 ?? ""), "µ_X");
        const s1 = parseNumNormal(String(datos.sumaS1 ?? ""), "σ_X");
        const c2 = parseNumNormal(String(datos.sumaC2 ?? ""), "c₂");
        const mu2 = parseNumNormal(String(datos.sumaMu2 ?? ""), "µ_Y");
        const s2 = parseNumNormal(String(datos.sumaS2 ?? ""), "σ_Y");
        if (!(s1 > 0 && s2 > 0)) throw new Error("Las desviaciones estándar deben ser > 0.");
        if (c1 === 0 && c2 === 0) throw new Error("Los coeficientes no pueden ser ambos 0.");
        mu = c1 * mu1 + c2 * mu2;
        sd = Math.sqrt(c1 * c1 * s1 * s1 + c2 * c2 * s2 * s2);
        etiquetaX = "W";
      }
      tipo = String(datos.sumaType ?? "gt");
      a = parseNumNormal(String(datos.sumaA ?? ""), "a");
      if (tipo === "btw_lt" || tipo === "btw_le" || tipo === "out") {
        b = parseNumNormal(String(datos.sumaB ?? ""), "b");
        if (!(a < b)) throw new Error("Debe cumplirse a < b.");
      }
    }

    const zA = (a - mu) / sd;
    const phiA = evalPhi(zA);
    let prob = 0;
    let regiones: [number, number][] = [];

    if (tipo === "le" || tipo === "lt") {
      ev = `P(${etiquetaX} ${tipo === "le" ? "≤" : "<"} ${a})`;
      prob = phiA;
      regiones = [[-Infinity, a]];
      pasos.push(`z = (${a} - ${mu}) / ${sd.toFixed(6)} = ${fmtZ(zA)}`);
      pasos.push(`P = Φ(${fmtZ(zA)}) = ${fmtP(prob)} (${fmtPct(prob)})`);
    } else if (tipo === "ge" || tipo === "gt") {
      ev = `P(${etiquetaX} ${tipo === "ge" ? "≥" : ">"} ${a})`;
      prob = Math.max(0, 1 - phiA);
      regiones = [[a, Infinity]];
      pasos.push(`z = (${a} - ${mu}) / ${sd.toFixed(6)} = ${fmtZ(zA)}`);
      pasos.push(`P = 1 - Φ(${fmtZ(zA)}) = 1 - ${fmtP(phiA)} = ${fmtP(prob)} (${fmtPct(prob)})`);
    } else if (tipo === "btw_lt" || tipo === "btw_le") {
      const zB = (b - mu) / sd;
      const phiB = evalPhi(zB);
      ev = `P(${a} ${tipo === "btw_lt" ? "<" : "≤"} ${etiquetaX} ${tipo === "btw_lt" ? "<" : "≤"} ${b})`;
      prob = Math.max(0, phiB - phiA);
      regiones = [[a, b]];
      pasos.push(`z₁ = ${fmtZ(zA)} -> Φ(z₁) = ${fmtP(phiA)}`);
      pasos.push(`z₂ = ${fmtZ(zB)} -> Φ(z₂) = ${fmtP(phiB)}`);
      pasos.push(`P = Φ(z₂) - Φ(z₁) = ${fmtP(prob)} (${fmtPct(prob)})`);
    } else {
      const zB = (b - mu) / sd;
      const phiB = evalPhi(zB);
      ev = `P(${etiquetaX} < ${a} o ${etiquetaX} > ${b})`;
      prob = Math.max(0, Math.min(1, phiA + (1 - phiB)));
      regiones = [
        [-Infinity, a],
        [b, Infinity],
      ];
      pasos.push(`P = Φ(${fmtZ(zA)}) + [1 - Φ(${fmtZ(zB)})] = ${fmtP(prob)} (${fmtPct(prob)})`);
    }

    return {
      ok: true,
      errores: [],
      resultadoPrincipal: fmtP(prob),
      eventoTexto: ev,
      subtituloResultado: `${fmtPct(prob)} · N(${mu.toFixed(4)}, ${sd.toFixed(4)})`,
      procedimientoTexto: pasos.join("\n"),
      totalTexto: `RESULTADO: ${fmtP(prob)} (${fmtPct(prob)})`,
      grafica: {
        mu,
        sd,
        regiones,
        etiquetaX,
        nota: `Campana N(${mu.toFixed(3)}, ${sd.toFixed(3)}) con área sombreada para ${ev}.`,
      },
    };
  } catch (err) {
    return {
      ...vacio,
      errores: [err instanceof Error ? err.message : "Error en los datos."],
    };
  }
}

/* ==================== POISSON ==================== */

export interface FilaPoissonCalc {
  x: number;
  probabilidad: number;
  proporcionPct: number;
}

export interface ResultadoPoisson {
  ok: boolean;
  error?: string;
  lambdaNum: number;
  xNum: number;
  resultadoExacto: string;
  porcentajeExacto: string;
  comoMaximoTexto: string;
  masDeTexto: string;
  estadisticos: {
    media: string;
    varianza: string;
    desviacion: string;
    intervalo: string;
  };
  filas: FilaPoissonCalc[];
  grafica: {
    datos: FilaPoissonCalc[];
    media: number;
    desviacion: number;
    xSeleccionado: number;
    nota: string;
  };
}

function logGamma(z: number): number {
  const g = 7;
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return (
      Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - logGamma(1 - z)
    );
  }
  const zz = z - 1;
  let a = c[0];
  const t = zz + g + 0.5;
  for (let i = 1; i < 9; i++) {
    a += c[i] / (zz + i);
  }
  return (
    0.5 * Math.log(2 * Math.PI) +
    (zz + 0.5) * Math.log(t) -
    t +
    Math.log(a)
  );
}

export function poissonPmf(lambda: number, x: number): number {
  if (lambda <= 0 || x < 0 || !Number.isInteger(x)) return 0;
  // Uso de log-espacio para evitar overflow en factoriales grandes
  const logP = -lambda + x * Math.log(lambda) - logGamma(x + 1);
  return Math.exp(logP);
}

export function poissonCdf(lambda: number, x: number): number {
  if (x < 0) return 0;
  const maxK = Math.floor(x);
  let suma = 0;
  for (let k = 0; k <= maxK; k++) {
    suma += poissonPmf(lambda, k);
  }
  return Math.min(1, suma);
}

export function calcularPoisson(
  rawLambda: string,
  rawX: string
): ResultadoPoisson {
  const vacio: ResultadoPoisson = {
    ok: false,
    lambdaNum: 3,
    xNum: 2,
    resultadoExacto: "—",
    porcentajeExacto: "—",
    comoMaximoTexto: "—",
    masDeTexto: "—",
    estadisticos: {
      media: "—",
      varianza: "—",
      desviacion: "—",
      intervalo: "—",
    },
    filas: [],
    grafica: {
      datos: [],
      media: 3,
      desviacion: Math.sqrt(3),
      xSeleccionado: 2,
      nota: "",
    },
  };

  try {
    const lStr = rawLambda.trim().replace(",", ".");
    const xStr = rawX.trim();
    if (!lStr) throw new Error("Ingresa un valor para Lambda (λ).");
    if (!xStr) throw new Error("Ingresa un valor para Eventos a evaluar (x).");

    const lambdaNum = Number(lStr);
    if (!Number.isFinite(lambdaNum) || lambdaNum <= 0) {
      throw new Error("Lambda (λ) debe ser un número mayor que 0.");
    }
    if (lambdaNum > 10000) {
      throw new Error("Lambda (λ) no puede superar 10 000.");
    }

    if (!/^\d+$/.test(xStr)) {
      throw new Error("Eventos a evaluar (x) debe ser un entero ≥ 0.");
    }
    const xNum = parseInt(xStr, 10);

    const exacto = poissonPmf(lambdaNum, xNum);
    const acum = poissonCdf(lambdaNum, xNum);
    const mayorQue = Math.max(0, 1 - acum);
    const media = lambdaNum;
    const varianza = lambdaNum;
    const desviacion = Math.sqrt(lambdaNum);

    const maxTabla = Math.max(10, xNum + 4, Math.ceil(media + 4 * desviacion));
    const limiteFilas = Math.min(maxTabla, 250);
    const crudas: { x: number; probabilidad: number }[] = [];
    for (let k = 0; k <= limiteFilas; k++) {
      crudas.push({ x: k, probabilidad: poissonPmf(lambdaNum, k) });
    }
    const maxProb = Math.max(...crudas.map((f) => f.probabilidad), 1e-12);
    const filas: FilaPoissonCalc[] = crudas.map((f) => ({
      x: f.x,
      probabilidad: f.probabilidad,
      proporcionPct: (f.probabilidad / maxProb) * 100,
    }));

    return {
      ok: true,
      lambdaNum,
      xNum,
      resultadoExacto: exacto.toFixed(6),
      porcentajeExacto: `${(exacto * 100).toFixed(2)} %`,
      comoMaximoTexto: acum.toFixed(6),
      masDeTexto: mayorQue.toFixed(6),
      estadisticos: {
        media: media.toLocaleString("es-MX", { maximumFractionDigits: 4 }),
        varianza: varianza.toLocaleString("es-MX", { maximumFractionDigits: 4 }),
        desviacion: desviacion.toLocaleString("es-MX", {
          maximumFractionDigits: 4,
        }),
        intervalo: `de ${(media - desviacion).toFixed(4)} a ${(
          media + desviacion
        ).toFixed(4)}`,
      },
      filas,
      grafica: {
        datos: filas,
        media,
        desviacion,
        xSeleccionado: xNum,
        nota: `La línea vertical marca la media (μ = ${media}) y la franja sombreada el intervalo μ ± σ. La barra ámbar resalta x = ${xNum}.`,
      },
    };
  } catch (err) {
    return {
      ...vacio,
      error: err instanceof Error ? err.message : "Datos inválidos.",
    };
  }
}

/* ==================== BINOMIAL NEGATIVA (PASCAL) ==================== */

export type ModoBinNeg =
  | "P(X = k)"
  | "P(X < k)"
  | "P(X ≤ k)"
  | "P(X > k)"
  | "P(X ≥ k)"
  | "Intervalo k1 … k2";

export type TipoIntervaloBinNeg =
  | "k1 ≤ X ≤ k2"
  | "k1 < X < k2"
  | "k1 < X ≤ k2"
  | "k1 ≤ X < k2";

export interface PuntoBinNeg {
  k: number;
  probabilidad: number;
  resaltado: boolean;
}

export interface ResultadoBinNeg {
  ok: boolean;
  error?: string;
  tituloProb: string;
  probabilidadTexto: string;
  porcentajeTexto: string;
  mediaTexto: string;
  varianzaTexto: string;
  desvTexto: string;
  asimetriaTexto: string;
  curtosisTexto: string;
  grafica: {
    puntos: PuntoBinNeg[];
    media: number;
    varianza: number;
    sigma: number;
    alfa3: number | null;
    alfa4: number | null;
  };
}

export function binNegIgual(r: number, p: number, k: number): number {
  if (r < 1 || !Number.isInteger(r) || !(p > 0 && p <= 1)) return 0;
  if (k < r || !Number.isInteger(k)) return 0;
  if (p === 1) return k === r ? 1 : 0;

  // log C(k - 1, r - 1) = lgamma(k) - lgamma(r) - lgamma(k - r + 1)
  const logComb = logGamma(k) - logGamma(r) - logGamma(k - r + 1);
  const logProb = logComb + r * Math.log(p) + (k - r) * Math.log(1 - p);
  return Math.exp(logProb);
}

export function binNegOperando(
  modo: Exclude<ModoBinNeg, "P(X = k)" | "Intervalo k1 … k2">,
  r: number,
  p: number,
  k: number
): number {
  if (r < 1 || !(p > 0 && p <= 1)) return 0;
  const fin = modo === "P(X ≤ k)" || modo === "P(X > k)" ? k : k - 1;
  let suma = 0;
  for (let i = r; i <= fin; i++) {
    suma += binNegIgual(r, p, i);
  }
  const val = modo === "P(X > k)" || modo === "P(X ≥ k)" ? 1 - suma : suma;
  return Math.max(0, Math.min(1, val));
}

export function binNegIntervalo(
  tipo: TipoIntervaloBinNeg,
  r: number,
  p: number,
  k1: number,
  k2: number
): number {
  if (r < 1 || !(p > 0 && p <= 1) || k1 > k2) return 0;
  if (k1 === k2) {
    return tipo === "k1 ≤ X ≤ k2" ? binNegIgual(r, p, k1) : 0;
  }
  if (tipo === "k1 ≤ X ≤ k2") {
    return binNegOperando("P(X ≤ k)", r, p, k2) - binNegOperando("P(X < k)", r, p, k1);
  }
  if (tipo === "k1 < X < k2") {
    return binNegOperando("P(X < k)", r, p, k2) - binNegOperando("P(X ≤ k)", r, p, k1);
  }
  if (tipo === "k1 < X ≤ k2") {
    return binNegOperando("P(X ≤ k)", r, p, k2) - binNegOperando("P(X ≤ k)", r, p, k1);
  }
  return binNegOperando("P(X < k)", r, p, k2) - binNegOperando("P(X < k)", r, p, k1);
}

export function calcularBinomialNegativa(
  rawR: string,
  rawP: string,
  modo: ModoBinNeg,
  rawK: string,
  tipoIntervalo: TipoIntervaloBinNeg,
  rawK1: string,
  rawK2: string
): ResultadoBinNeg {
  const vacio: ResultadoBinNeg = {
    ok: false,
    tituloProb: "Probabilidad",
    probabilidadTexto: "—",
    porcentajeTexto: "—",
    mediaTexto: "—",
    varianzaTexto: "—",
    desvTexto: "—",
    asimetriaTexto: "—",
    curtosisTexto: "—",
    grafica: {
      puntos: [],
      media: 0,
      varianza: 0,
      sigma: 1,
      alfa3: null,
      alfa4: null,
    },
  };

  try {
    const r = parseEnteroEstricto(rawR, "r");
    if (r < 1 || r > 1000) {
      throw new Error("r debe ser un entero entre 1 y 1000.");
    }

    const pClean = rawP.trim().replace(",", ".");
    if (!pClean) throw new Error("Ingresa la probabilidad p.");
    const p = Number(pClean);
    if (!Number.isFinite(p) || p < 0.0001 || p > 0.9999) {
      throw new Error("p debe estar entre 0.0001 y 0.9999.");
    }

    let prob = 0;
    let tituloProb = "Probabilidad";
    let resaltar: (x: number) => boolean;
    let kMax = r;

    if (modo === "P(X = k)") {
      const k = parseEnteroEstricto(rawK, "k");
      if (k < r || k > 10000) {
        throw new Error(`k debe ser un entero entre r (${r}) y 10 000.`);
      }
      prob = binNegIgual(r, p, k);
      tituloProb = `P(X = ${k})`;
      resaltar = (x) => x === k;
      kMax = k;
    } else if (modo !== "Intervalo k1 … k2") {
      const k = parseEnteroEstricto(rawK, "k");
      if (k < r || k > 10000) {
        throw new Error(`k debe ser un entero entre r (${r}) y 10 000.`);
      }
      prob = binNegOperando(modo, r, p, k);
      const sim =
        modo === "P(X < k)"
          ? "<"
          : modo === "P(X ≤ k)"
          ? "≤"
          : modo === "P(X > k)"
          ? ">"
          : "≥";
      tituloProb = `P(X ${sim} ${k})`;
      resaltar =
        modo === "P(X < k)"
          ? (x) => x < k
          : modo === "P(X ≤ k)"
          ? (x) => x <= k
          : modo === "P(X > k)"
          ? (x) => x > k
          : (x) => x >= k;
      kMax = k;
    } else {
      const k1 = parseEnteroEstricto(rawK1, "k1");
      const k2 = parseEnteroEstricto(rawK2, "k2");
      if (k1 < r || k2 < r || k1 > 10000 || k2 > 10000) {
        throw new Error(`k1 y k2 deben ser enteros entre r (${r}) y 10 000.`);
      }
      if (k1 > k2) {
        throw new Error("k1 debe ser menor o igual que k2.");
      }
      prob = binNegIntervalo(tipoIntervalo, r, p, k1, k2);
      const izq =
        tipoIntervalo === "k1 ≤ X ≤ k2" || tipoIntervalo === "k1 ≤ X < k2"
          ? "≤"
          : "<";
      const der =
        tipoIntervalo === "k1 ≤ X ≤ k2" || tipoIntervalo === "k1 < X ≤ k2"
          ? "≤"
          : "<";
      tituloProb = `P(${k1} ${izq} X ${der} ${k2})`;
      resaltar =
        tipoIntervalo === "k1 ≤ X ≤ k2"
          ? (x) => k1 <= x && x <= k2
          : tipoIntervalo === "k1 < X < k2"
          ? (x) => k1 < x && x < k2
          : tipoIntervalo === "k1 < X ≤ k2"
          ? (x) => k1 < x && x <= k2
          : (x) => k1 <= x && x < k2;
      kMax = k2;
    }

    const media = r / p;
    const varianza = (r * (1 - p)) / (p * p);
    const sigma = Math.sqrt(varianza);
    const alfa3 = p === 1 ? null : (2 - p) / Math.sqrt(r * (1 - p));
    const alfa4 = p === 1 ? null : 3 + (p * p) / (r * (1 - p)) + 6 / r;

    const hasta = Math.min(r + 300, Math.max(kMax + 2, Math.floor(media + 4 * sigma)));
    const puntos: PuntoBinNeg[] = [];
    for (let x = r; x <= hasta; x++) {
      puntos.push({
        k: x,
        probabilidad: binNegIgual(r, p, x),
        resaltado: resaltar(x),
      });
    }

    return {
      ok: true,
      tituloProb,
      probabilidadTexto: prob.toFixed(6),
      porcentajeTexto: `${(prob * 100).toFixed(4)} %`,
      mediaTexto: media.toFixed(4),
      varianzaTexto: varianza.toFixed(4),
      desvTexto: sigma.toFixed(4),
      asimetriaTexto: alfa3 === null ? "N/D" : alfa3.toFixed(4),
      curtosisTexto: alfa4 === null ? "N/D" : alfa4.toFixed(4),
      grafica: {
        puntos,
        media,
        varianza,
        sigma,
        alfa3,
        alfa4,
      },
    };
  } catch (err) {
    return {
      ...vacio,
      error: err instanceof Error ? err.message : "Datos inválidos.",
    };
  }
}

/* ==================== BINOMIAL ==================== */

export interface FilaBinomialCalc {
  k: number;
  probabilidad: number;
  acumulada: number;
  proporcionPct: number;
}

export interface ResultadoBinomial {
  ok: boolean;
  error?: string;
  nNum: number;
  xNum: number;
  pNum: number;
  qNum: number;
  resultadoExacto: string;
  porcentajeExacto: string;
  comoMaximoTexto: string;
  alMenosTexto: string;
  estadisticos: {
    media: string;
    varianza: string;
    desviacion: string;
    q: string;
  };
  filas: FilaBinomialCalc[];
  grafica: {
    datos: FilaBinomialCalc[];
    media: number;
    xSeleccionado: number;
    nota: string;
  };
}

export function binomialPmf(n: number, p: number, k: number): number {
  if (n < 1 || !Number.isInteger(n) || k < 0 || k > n || !Number.isInteger(k)) {
    return 0;
  }
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;

  const logComb = logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
  const logProb = logComb + k * Math.log(p) + (n - k) * Math.log(1 - p);
  return Math.exp(logProb);
}

export function calcularBinomial(
  rawN: string,
  rawX: string,
  rawP: string
): ResultadoBinomial {
  const vacio: ResultadoBinomial = {
    ok: false,
    nNum: 12,
    xNum: 4,
    pNum: 0.4,
    qNum: 0.6,
    resultadoExacto: "—",
    porcentajeExacto: "—",
    comoMaximoTexto: "—",
    alMenosTexto: "—",
    estadisticos: {
      media: "—",
      varianza: "—",
      desviacion: "—",
      q: "—",
    },
    filas: [],
    grafica: {
      datos: [],
      media: 4.8,
      xSeleccionado: 4,
      nota: "",
    },
  };

  try {
    const nStr = rawN.trim();
    const xStr = rawX.trim();
    const pStr = rawP.trim().replace(",", ".");

    if (!nStr) throw new Error("Ingresa el número de ensayos (n).");
    if (!xStr) throw new Error("Ingresa el número de éxitos (x).");
    if (!pStr) throw new Error("Ingresa la probabilidad de éxito (p).");

    if (!/^\d+$/.test(nStr)) {
      throw new Error("El número de ensayos (n) debe ser un entero ≥ 1.");
    }
    const nNum = parseInt(nStr, 10);
    if (nNum < 1 || nNum > 2000) {
      throw new Error("El número de ensayos (n) debe estar entre 1 y 2000.");
    }

    if (!/^\d+$/.test(xStr)) {
      throw new Error("El número de éxitos (x) debe ser un entero ≥ 0.");
    }
    const xNum = parseInt(xStr, 10);
    if (xNum < 0 || xNum > nNum) {
      throw new Error(`El número de éxitos (x) debe estar entre 0 y ${nNum}.`);
    }

    const pNum = Number(pStr);
    if (!Number.isFinite(pNum) || pNum < 0 || pNum > 1) {
      throw new Error("La probabilidad de éxito (p) debe estar entre 0 y 1.");
    }

    const qNum = 1 - pNum;
    const probs: number[] = [];
    for (let k = 0; k <= nNum; k++) {
      probs.push(binomialPmf(nNum, pNum, k));
    }

    const exacta = probs[xNum];
    const acumulada = Math.min(
      1,
      probs.slice(0, xNum + 1).reduce((acc, v) => acc + v, 0)
    );
    const alMenos = Math.min(
      1,
      probs.slice(xNum).reduce((acc, v) => acc + v, 0)
    );

    const media = nNum * pNum;
    const varianza = nNum * pNum * qNum;
    const desviacion = Math.sqrt(varianza);

    const maxProb = Math.max(...probs, 1e-12);
    let acumRunning = 0;
    const filas: FilaBinomialCalc[] = probs.map((prob, k) => {
      acumRunning = Math.min(1, acumRunning + prob);
      return {
        k,
        probabilidad: prob,
        acumulada: acumRunning,
        proporcionPct: (prob / maxProb) * 100,
      };
    });

    return {
      ok: true,
      nNum,
      xNum,
      pNum,
      qNum,
      resultadoExacto: exacta.toFixed(6),
      porcentajeExacto: `${(exacta * 100).toFixed(2)}%`,
      comoMaximoTexto: `${acumulada.toFixed(6)} (${(acumulada * 100).toFixed(2)}%)`,
      alMenosTexto: `${alMenos.toFixed(6)} (${(alMenos * 100).toFixed(2)}%)`,
      estadisticos: {
        media: media.toFixed(4),
        varianza: varianza.toFixed(4),
        desviacion: desviacion.toFixed(4),
        q: qNum.toFixed(4),
      },
      filas,
      grafica: {
        datos: filas,
        media,
        xSeleccionado: xNum,
        nota: `Distribución binomial n = ${nNum}, p = ${pNum} · La barra roja destaca x = ${xNum}. La línea punteada indica μ = ${media.toFixed(2)}.`,
      },
    };
  } catch (err) {
    return {
      ...vacio,
      error: err instanceof Error ? err.message : "Datos inválidos.",
    };
  }
}