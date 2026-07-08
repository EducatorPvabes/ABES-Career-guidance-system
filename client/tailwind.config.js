/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12131A",
        slate: {
          950: "#0B0D12",
          900: "#12131A",
          850: "#1A1C26",
        },
        signal: "#5EEAD4",
        amber: "#F5A524",
        coral: "#FF6B5E",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
