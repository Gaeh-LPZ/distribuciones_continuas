"use client";

import React, { useState } from "react";
import HiperGeometrica from "../ui/HiperGeometrica";
import Normal from "../ui/Normal";
import Poisson from "../ui/Poisson";
import BinomialNegativa from "../ui/BinomialNegativa";
import Binomial from "../ui/Binomial";

type VistaId =
  | "inicio"
  | "hipergeometrica"
  | "normal"
  | "poisson"
  | "binomial-negativa"
  | "binomial";

interface TarjetaDistribucion {
  id: Exclude<VistaId, "inicio">;
  nombre: string;
  notacion: string;
  tipo: "Discreta" | "Continua";
  formula: string;
  resumen: string;
  parametros: string;
}

interface Integrante {
  num: number;
  matricula: string;
  nombre: string;
}

const INTEGRANTES_702A: Integrante[] = [
  { num: 1, matricula: "2023020001", nombre: "ALVAREZ GUEVARA LAURA JOCELYN" },
  { num: 2, matricula: "2023020138", nombre: "BETANZO BOLAÑOS SAMANTHA" },
  { num: 3, matricula: "2023020135", nombre: "CONTRERAS PEREZ LUIS EMILIANO" },
  { num: 4, matricula: "2023020009", nombre: "CRUZ GUERRERO FATIMA" },
  { num: 5, matricula: "2023020011", nombre: "CRUZ VICTORIANO EMMANUEL" },
  { num: 6, matricula: "2021020097", nombre: "DIAZ CARBAJAL JOSUE" },
  { num: 7, matricula: "2023020219", nombre: "FLORES CANSECO JOE ANTHONY" },
  { num: 8, matricula: "2023020140", nombre: "FLORES RUIZ SANTIAGO GABRIEL" },
  { num: 9, matricula: "2023020054", nombre: "GARCIA JAVIER JESUS EMMANUEL" },
  { num: 10, matricula: "2023020016", nombre: "GARCIA SANTIAGO RODRIGO ROLANDO" },
  { num: 11, matricula: "2022020350", nombre: "GONZALEZ GOMEZ ABDIEL" },
  {
    num: 12,
    matricula: "2023020132",
    nombre: "HERNANDEZ DE LOS ANGELES BRYAN GREGORY",
  },
  { num: 13, matricula: "2023020305", nombre: "LOPEZ BAUTISTA GAEL" },
  { num: 14, matricula: "2023020092", nombre: "LOPEZ HERNANDEZ GIOVANNI" },
  {
    num: 15,
    matricula: "2023020225",
    nombre: "LOPEZ JIMENEZ CHRISTIAN GREGORIO",
  },
  { num: 16, matricula: "2023020368", nombre: "LUNA LOPEZ BETHEL DINAIRIS" },
  { num: 17, matricula: "2023020424", nombre: "MATIAS SANTIAGO JOEL GEOVANNY" },
  { num: 18, matricula: "2023020369", nombre: "NARVAEZ MORALES JONATAN" },
  { num: 19, matricula: "2021020232", nombre: "PALOMEC VILLALOBOS JOSE ANGEL" },
  { num: 20, matricula: "2023020010", nombre: "PERALTA SEGOVIANO JAIRO HAVITH" },
  { num: 21, matricula: "2023020107", nombre: "PEREZ BAUTISTA ALINE BRISEIDA" },
  { num: 22, matricula: "2023020106", nombre: "VALERIANO SANTIAGO ERICK IVAN" },
  { num: 23, matricula: "2022020231", nombre: "VASQUEZ SUAREZ JAFET ALEJANDRO" },
  { num: 24, matricula: "2023020057", nombre: "VIDALS SIBAJA SINUHE" },
];

const CATALOGO: TarjetaDistribucion[] = [
  {
    id: "hipergeometrica",
    nombre: "Hipergeométrica",
    notacion: "X ~ H(N, m, n)",
    tipo: "Discreta",
    formula: "P(X = k) = [C(m, k) · C(N − m, n − k)] / C(N, n)",
    resumen:
      "Muestreo sin reemplazo, tablas de probabilidad, procedimiento paso a paso y momentos.",
    parametros: "N, m, n, k",
  },
  {
    id: "normal",
    nombre: "Normal",
    notacion: "X ~ N(μ, σ)",
    tipo: "Continua",
    formula: "Z = (X − μ) / σ",
    resumen:
      "Probabilidades, percentiles, aproximación binomial, medias, proporciones y sumas.",
    parametros: "μ, σ (o σ²)",
  },
  {
    id: "poisson",
    nombre: "Poisson",
    notacion: "X ~ Pois(λ)",
    tipo: "Discreta",
    formula: "P(X = x) = (e⁻ˡ · λˣ) / x!",
    resumen:
      "Conteo de eventos independientes por intervalo de tiempo o espacio con gráfica μ ± σ.",
    parametros: "λ, x",
  },
  {
    id: "binomial-negativa",
    nombre: "Binomial Negativa",
    notacion: "X ~ NB(r, p)",
    tipo: "Discreta",
    formula: "P(X = k) = C(k − 1, r − 1) · pʳ · (1 − p)ᵏ⁻ʳ",
    resumen:
      "Ensayo del r-ésimo éxito con intervalos y gráficas de distribución, asimetría y curtosis.",
    parametros: "r, p, k",
  },
  {
    id: "binomial",
    nombre: "Binomial",
    notacion: "X ~ B(n, p)",
    tipo: "Discreta",
    formula: "P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ",
    resumen:
      "Número de éxitos en n ensayos independientes con probabilidad constante p.",
    parametros: "n, p, k",
  },
];

const CRITERIOS_ELECCION = [
  {
    escenario: "¿Se extrae sin reemplazo de una población finita?",
    destino: "Hipergeométrica",
    id: "hipergeometrica" as const,
  },
  {
    escenario: "¿Se mide una variable continua, media muestral o proporción?",
    destino: "Normal",
    id: "normal" as const,
  },
  {
    escenario: "¿Se cuentan eventos en un intervalo fijo con promedio λ?",
    destino: "Poisson",
    id: "poisson" as const,
  },
  {
    escenario: "¿Interesa el ensayo en que ocurre el r-ésimo éxito?",
    destino: "Binomial Negativa",
    id: "binomial-negativa" as const,
  },
  {
    escenario: "¿Se cuentan éxitos en n ensayos independientes con p fijo?",
    destino: "Binomial",
    id: "binomial" as const,
  },
];

export default function Home() {
  const [vista, setVista] = useState<VistaId>("inicio");

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white border-b-4 border-amber-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                Probabilidad y Estadística · Grupo 702-A · UTM
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">
                Unificación de Distribuciones de Probabilidad
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-slate-200">
                Módulos listos: <strong className="text-amber-300">5 / 5</strong>
              </span>
              {vista !== "inicio" && (
                <button
                  type="button"
                  onClick={() => setVista("inicio")}
                  className="rounded-full bg-amber-500 px-3 py-1 font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  Volver a portada
                </button>
              )}
            </div>
          </div>

          <nav
            aria-label="Secciones principales"
            className="flex flex-wrap gap-2 border-t border-slate-800 pt-3"
          >
            <button
              type="button"
              onClick={() => setVista("inicio")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                vista === "inicio"
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              Portada
            </button>

            {CATALOGO.map((item) => {
              const activa = vista === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVista(item.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    activa
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                  }`}
                >
                  {item.nombre}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-7 space-y-6">
        {vista === "inicio" && (
          <>
            {/* Portada principal */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-block rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-800">
                  Universidad Tecnológica de la Mixteca · Ingeniería en Computación
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Calculadoras, fórmulas y visualización de distribuciones
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                  Plataforma unificada desarrollada para la asignatura de{" "}
                  <strong>Probabilidad y Estadística</strong>. Resuelve
                  ejercicios con validación de parámetros, interpretación de
                  resultados, procedimiento y gráficas SVG.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setVista("hipergeometrica")}
                    className="rounded-lg bg-blue-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-800 transition-colors cursor-pointer"
                  >
                    Empezar con Hipergeométrica
                  </button>
                  <button
                    type="button"
                    onClick={() => setVista("binomial")}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Abrir Binomial
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-slate-900 p-5 text-white space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Datos de la asignatura
                </p>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2 border-b border-slate-800 pb-2">
                    <dt className="text-slate-400 shrink-0">Materia</dt>
                    <dd className="font-bold text-white text-right">
                      Probabilidad y Estadística
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-slate-800 pb-2">
                    <dt className="text-slate-400 shrink-0">Docente</dt>
                    <dd className="font-bold text-white text-right">
                      Dr. José Margarito Hernández Morales
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-slate-800 pb-2">
                    <dt className="text-slate-400 shrink-0">Grupo</dt>
                    <dd className="font-bold text-amber-300 text-right">
                      702-A · Semestre Séptimo
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-slate-800 pb-2">
                    <dt className="text-slate-400 shrink-0">Periodo</dt>
                    <dd className="font-bold text-white text-right">
                      2026-2027A
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400 shrink-0">Integrantes</dt>
                    <dd className="font-bold text-white text-right">
                      24 alumnos
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Catálogo de distribuciones */}
            <section aria-label="Catálogo de distribuciones" className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Distribuciones disponibles
                </h2>
                <span className="text-xs text-slate-500">
                  Abre una calculadora a la vez para evitar saturar la pantalla
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {CATALOGO.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {item.nombre}
                          </h3>
                          <p className="font-mono text-xs text-blue-700">
                            {item.notacion}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          {item.tipo}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.resumen}
                      </p>

                      <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2 font-mono text-[11px] text-slate-800 overflow-x-auto">
                        {item.formula}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <span className="text-[11px] text-slate-500">
                        Entradas: <strong>{item.parametros}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setVista(item.id)}
                        className="rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-800 transition-colors cursor-pointer"
                      >
                        Abrir
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Guía rápida de selección */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                Guía rápida para elegir distribución
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CRITERIOS_ELECCION.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setVista(c.id)}
                    className="text-left rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-blue-300 p-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3"
                  >
                    <span className="text-xs text-slate-700">{c.escenario}</span>
                    <span className="shrink-0 rounded-md bg-white border border-slate-200 px-2.5 py-1 text-xs font-bold text-blue-700">
                      {c.destino} →
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Integrantes del grupo 702-A */}
            <section
              aria-label="Integrantes del grupo 702-A"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Integrantes del Grupo 702-A
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ingeniería en Computación · Semestre Séptimo · 2026-2027A
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {INTEGRANTES_702A.length} integrantes
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {INTEGRANTES_702A.map((persona) => (
                  <div
                    key={persona.matricula}
                    className="flex items-center gap-3 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-amber-300">
                      {persona.num}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {persona.nombre}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {persona.matricula}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {vista === "hipergeometrica" && <HiperGeometrica />}
        {vista === "normal" && <Normal />}
        {vista === "poisson" && <Poisson />}
        {vista === "binomial-negativa" && <BinomialNegativa />}
        {vista === "binomial" && <Binomial />}
      </main>
    </div>
  );
}

