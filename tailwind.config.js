/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                  dmsans: ['DM Sans', 'sans-serif'],
                poppins: ['Poppins', 'sans-serif'],
                montserrat: ['Montserrat', 'sans-serif'],
                bricolage: ['Bricolage Grotesque', 'sans-serif'],
                cormorant: ['Cormorant', 'serif'],
            },
        },
        plugins: [],
    }
}