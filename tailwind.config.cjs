/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}"],
  darkMode: "class", // allows toggling dark mode manually
  theme: {
    extend: {
      fontFamily: {
        sans: ["JetBrains Mono Variable", "IBM Plex Sans KR", "monospace"],
      },
      fontWeight: {
        bold: "600",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}
