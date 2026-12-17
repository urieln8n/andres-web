/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {},
  // Jefe Final: página estática en public/jefefinal
  async rewrites() {
    return [
      { source: "/jefefinal", destination: "/jefefinal/index.html" },
      { source: "/jefe-final", destination: "/jefefinal/index.html" },
      // Calculadoras de IA: páginas estáticas en public/calculadoras
      { source: "/clippers", destination: "/clippers/index.html" },
      { source: "/escaner", destination: "/escaner/index.html" },
      { source: "/prenda", destination: "/prenda/index.html" },
      // Huecos: buscador de huecos en Google (solo Andrés en vivo)
      { source: "/huecos", destination: "/huecos/index.html" },
      { source: "/calculadoras", destination: "/calculadoras/index.html" },
      { source: "/calculadoras/coste-api", destination: "/calculadoras/coste-api/index.html" },
      { source: "/calculadoras/cuanto-cobrar", destination: "/calculadoras/cuanto-cobrar/index.html" },
      { source: "/calculadoras/rentabilidad-agencia", destination: "/calculadoras/rentabilidad-agencia/index.html" },
      { source: "/calculadoras/que-plan-ia", destination: "/calculadoras/que-plan-ia/index.html" },
      { source: "/calculadoras/precio-api", destination: "/calculadoras/precio-api/index.html" },
      { source: "/calculadoras/precio-api/:modelo", destination: "/calculadoras/precio-api/:modelo/index.html" },
    ];
  },
  async headers() {
    return [
      {
        // Diapositivas de los directos: se cargan desde Miro, que necesita CORS.
        source: "/huecos/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/miro/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
};

export default nextConfig;
