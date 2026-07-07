/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Same "spice route" palette as before - just exposed as Tailwind tokens now
        pine: {
          900: "#0f2b26",
          700: "#163a33",
          500: "#1f4f45",
        },
        gold: {
          500: "#c98a3e",
          400: "#dba75f",
        },
        sand: {
          100: "#f7f3ea",
          50: "#fbf9f4",
        },
        ink: {
          900: "#1c211f",
          600: "#4b544f",
        },
        line: "#e2ded2",
        danger: "#b3432b",
        success: "#2f6f4f",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["IBM Plex Mono", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "18px",
      },
      boxShadow: {
        soft: "0 8px 24px rgba(15, 43, 38, 0.08)",
        lift: "0 16px 40px rgba(15, 43, 38, 0.14)",
      },
      maxWidth: {
        container: "1180px",
      },
    },
  },
  plugins: [],
};
