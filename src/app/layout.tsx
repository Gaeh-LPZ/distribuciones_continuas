import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Distribuciones Continuas",
  description: "Aplicación web para el cálculo de las diferentes distribuciones continuas",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={` h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
