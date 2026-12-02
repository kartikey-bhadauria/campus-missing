/** @type {import('tailwindcss').config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primaryCyberYellow: "#FDE047",
        deepOnyx: "#0A0A0A",
        charcoal: "#171717",
        deepGray: "#262626",
        pureWhite: "#FFFFFF",
      },
    },
  },
  plugins: [],
};
