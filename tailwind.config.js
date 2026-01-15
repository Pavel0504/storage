/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          tertiary: 'var(--bg-tertiary)',
          hover: 'var(--bg-hover)',
          elevated: 'var(--bg-elevated)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
          inverse: 'var(--text-inverse)',
        },
        accent: {
          primary: 'var(--accent-primary)',
          secondary: 'var(--accent-secondary)',
          hover: 'var(--accent-hover)',
        },
        border: {
          primary: 'var(--border-primary)',
          secondary: 'var(--border-secondary)',
        },
        success: 'var(--success)',
        warning: 'var(--warning)',
        error: 'var(--error)',
        info: 'var(--info)',
        overlay: 'var(--overlay)',
      },
      spacing: {
        unit: 'var(--spacing-unit)',
      },
      screens: {
        mobile: { max: '768px' },
        tablet: { min: '768px', max: '1024px' },
        desktop: { min: '1024px' },
      },
      transitionDuration: {
        default: 'var(--transition-duration)',
      },
      transitionTimingFunction: {
        default: 'var(--transition-easing)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        xl: 'var(--shadow-xl)',
      },
      borderRadius: {
        sm: 'var(--border-radius-sm)',
        md: 'var(--border-radius-md)',
        lg: 'var(--border-radius-lg)',
        xl: 'var(--border-radius-xl)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-out': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.98)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'scale-out': {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.98)', opacity: '0' },
        },
        'slide-in-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-in-down': {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' },
        },
        'modal-overlay': {
          '0%': { opacity: '0', backdropFilter: 'blur(0px)' },
          '100%': { opacity: '1', backdropFilter: 'blur(8px)' },
        },
        'modal-content': {
          '0%': { transform: 'scale(0.98) translateY(-10px)', opacity: '0' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        'modal-overlay-out': {
          '0%': { opacity: '1', backdropFilter: 'blur(8px)' },
          '100%': { opacity: '0', backdropFilter: 'blur(0px)' },
        },
        'modal-content-out': {
          '0%': { transform: 'scale(1) translateY(0)', opacity: '1' },
          '100%': { transform: 'scale(0.98) translateY(-10px)', opacity: '0' },
        },
        'page-fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'page-fade-out': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'page-slide-left-in': {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'page-slide-left-out': {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(-20px)', opacity: '0' },
        },
        'page-slide-right-in': {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'page-slide-right-out': {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(20px)', opacity: '0' },
        },
        indeterminate: {
          '0%': { left: '-40%' },
          '50%': { left: '50%' },
          '100%': { left: '110%' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        checkmark: {
          '0%': { transform: 'scale(0) rotate(-45deg)', opacity: '0' },
          '50%': { transform: 'scale(1.2) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 250ms ease-out',
        'fade-out': 'fade-out 250ms ease-out',
        'scale-in': 'scale-in 200ms cubic-bezier(0.4, 0, 0.2, 1)',
        'scale-out': 'scale-out 200ms cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-in-up': 'slide-in-up 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-in-down': 'slide-in-down 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        shake: 'shake 400ms ease-in-out',
        'modal-overlay': 'modal-overlay 250ms cubic-bezier(0.16, 1, 0.3, 1)',
        'modal-content': 'modal-content 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'modal-overlay-out': 'modal-overlay-out 200ms cubic-bezier(0.4, 0, 1, 1)',
        'modal-content-out': 'modal-content-out 200ms cubic-bezier(0.4, 0, 1, 1)',
        'page-fade-in': 'page-fade-in 250ms cubic-bezier(0.4, 0, 0.2, 1)',
        'page-fade-out': 'page-fade-out 250ms cubic-bezier(0.4, 0, 0.2, 1)',
        'page-slide-left-in': 'page-slide-left-in 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        'page-slide-left-out': 'page-slide-left-out 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        'page-slide-right-in': 'page-slide-right-in 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        'page-slide-right-out': 'page-slide-right-out 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        indeterminate: 'indeterminate 1.5s ease-in-out infinite',
        shimmer: 'shimmer 2s infinite',
        checkmark: 'checkmark 600ms cubic-bezier(0.16, 1, 0.3, 1)',
        'spin-slow': 'spin-slow 3s linear infinite',
      },
    },
  },
  plugins: [],
};
