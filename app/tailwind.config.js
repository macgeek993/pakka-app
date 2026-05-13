// tailwind.config.js — NativeWind v4 configuration
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Tracker mode
        'bg-base': '#F7F6FA',
        'bg-card': '#EEEAF4',
        'bg-elevated': '#E8E4F0',
        'text-primary': '#28223A',
        'text-secondary': '#8C7EA0',
        'text-disabled': '#C4B8D4',
        'text-inverse': '#F7F6FA',
        'accent-tracker': '#8A72C4',
        'accent-tracker-light': '#C4B8E8',
        'border-default': '#DDD8E8',
        'border-strong': '#C4B8D4',
        // Coach mode
        'bg-base-coach': '#F3F6FA',
        'bg-card-coach': '#E8EDF4',
        'bg-elevated-coach': '#DDE4EE',
        'accent-coach': '#5A8AC4',
        'accent-coach-light': '#B0CCE8',
        // Status spectrum
        'status-met': '#72B08A',
        'status-near': '#A8C8A0',
        'status-partial': '#E8D490',
        'status-low': '#EAB48A',
        'status-missed': '#E89AAA',
        'status-empty': '#E8E4F0',
        // Feedback
        'feedback-offline': '#DEB84A',
        // Gradients (used in JS, not Tailwind)
        'morning-warm': '#F7F5EE',
        'evening-deep': '#2A2440',
      },
      fontFamily: {
        'display': ['DMSerifDisplay_400Regular'],
        'sans': ['DMSans_400Regular'],
        'sans-medium': ['DMSans_500Medium'],
        'sans-bold': ['DMSans_700Bold'],
      },
      borderRadius: {
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      },
      spacing: {
        'xxs': '4px',
        'xs': '8px',
        'sm': '12px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        'xxl': '48px',
        'xxxl': '64px',
      },
    },
  },
  plugins: [],
}