/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Obsidian Background (kept from original)
        obsidian: {
          900: '#0F1419',
          800: '#1A1F2E',
          700: '#252A3B',
          600: '#2E3548',
          500: '#3A4256',
        },
        // Solar Primary - Golden Yellow/Amber
        solar: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        // Ember Secondary - Warm Red/Orange (heat/energy)
        ember: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
        },
        // Sustain Accent - Green (sustainability/generation)
        sustain: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        // Aurora Accents (adjusted for solar theme)
        aurora: {
          cyan: '#10B981',    // Changed to green for generation
          purple: '#8B5CF6',  // Kept for AI/predictions
          pink: '#F59E0B',    // Changed to solar gold
        },
        // Status Colors (updated for solar context)
        status: {
          critical: '#EF4444',   // Red - fault/critical
          high: '#F97316',       // Orange - high severity
          medium: '#FBBF24',     // Amber - medium
          low: '#10B981',        // Green - low/healthy
          success: '#22C55E',    // Bright green - success
          info: '#3B82F6',       // Blue - informational
          generating: '#10B981', // Green - active generation
          limited: '#F59E0B',    // Amber - curtailed/limited
          offline: '#6B7280',    // Gray - not producing
          maintenance: '#3B82F6',// Blue - scheduled work
        },
        // Text Colors
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(245, 158, 11, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)' },
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
