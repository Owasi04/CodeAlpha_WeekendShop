import { heroui } from '@heroui/react';

export default heroui({
  defaultTheme: 'light',
  themes: {
    light: {
      colors: {
        background: '#F4F4F6',
        foreground: '#111827',
        content1: '#FFFFFF',
        content2: '#F8F9FA',
        content3: '#EFF1F3',
        content4: '#E5E7EB',
        divider: '#E5E7EB',
        primary: {
          50: '#FFF4ED',
          100: '#FFE6D5',
          200: '#FECCAA',
          300: '#FDAA74',
          400: '#FB7C3C',
          500: '#F85606',
          600: '#D14300',
          700: '#AD3600',
          800: '#8A2B05',
          900: '#712609',
          DEFAULT: '#D14300',
          foreground: '#FFFFFF'
        },
        secondary: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#FF9900',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          DEFAULT: '#FFB700',
          foreground: '#111827'
        }
      }
    },
    dark: {
      colors: {
        background: '#0F1115',
        foreground: '#F3F4F6',
        content1: '#181B20',
        content2: '#20242B',
        content3: '#292E36',
        content4: '#353B45',
        divider: '#2D323B',
        primary: {
          50: '#431407',
          100: '#7C2D12',
          200: '#9A3412',
          300: '#C2410C',
          400: '#EA580C',
          500: '#FF6B2B',
          600: '#FB923C',
          700: '#FDBA74',
          800: '#FED7AA',
          900: '#FFEDD5',
          DEFAULT: '#FF6B2B',
          foreground: '#111827'
        },
        secondary: {
          DEFAULT: '#FFA726',
          foreground: '#111827'
        }
      }
    }
  }
});
