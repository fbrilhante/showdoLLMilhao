export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                retroBlue: '#0b1f96',
                neonBlue: '#2bc4ff',
                retroRed: '#cc1414',
                retroGold: '#ffd54a'
            },
            fontFamily: {
                display: ['Verdana', 'Trebuchet MS', 'Tahoma', 'sans-serif'],
                body: ['Tahoma', 'Verdana', 'sans-serif']
            },
            boxShadow: {
                stage: '0 20px 50px rgba(0, 0, 0, 0.45)',
                glossy: 'inset 0 4px 7px rgba(255,255,255,0.45), inset 0 -8px 12px rgba(0,0,0,0.3), 0 4px 10px rgba(0,0,0,0.45)'
            },
            backgroundImage: {
                spotlight: 'radial-gradient(circle at 50% 0%, rgba(57,193,255,0.35), transparent 60%)'
            }
        }
    },
    plugins: []
};
