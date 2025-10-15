# Yantrix - Ancient Astronomical Instruments Explorer

A modern, interactive web application that brings the beauty and precision of ancient astronomical instruments into the digital age. Built with React, Next.js, and cutting-edge web technologies.

## ✨ Features

- **Interactive Yantra Carousel**: Explore 11 different ancient astronomical instruments with smooth GSAP animations
- **3D Starfield Background**: Immersive Three.js animated starfield that responds to user interaction
- **Yantra Calculator**: Calculate precise dimensions for any yantra based on your geographic location
- **Interactive Map**: Click anywhere on the world map to select your location using Leaflet
- **2D Visualizations**: Canvas-based geometric representations of each yantra's structure
- **Responsive Design**: Optimized for all screen sizes with Tailwind CSS
- **Smooth Animations**: Beautiful page transitions and micro-interactions with Framer Motion
- **Accessibility**: Built with ARIA labels and keyboard navigation support

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS with custom cosmic theme
- **Animations**: 
  - Framer Motion for page transitions and UI animations
  - GSAP for carousel interactions
  - Three.js for 3D starfield background
- **Maps**: React Leaflet with dark theme tiles
- **Canvas**: HTML5 Canvas for yantra visualizations

## 🚀 Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser** and navigate to `http://localhost:3000`

## 📱 Usage

1. **Explore Yantras**: Use the interactive carousel to browse through different astronomical instruments
2. **Select Location**: Click on the map or enter coordinates manually
3. **Calculate Dimensions**: Choose a yantra and calculate its precise dimensions for your location
4. **View Visualization**: See a 2D geometric representation of the selected yantra

## 🎨 Design Features

- **Cosmic Theme**: Deep space colors with gradient accents
- **Glass Morphism**: Translucent panels with backdrop blur effects
- **Responsive Typography**: Montserrat font with fluid scaling
- **Micro-interactions**: Hover effects and smooth transitions
- **Mobile-first**: Optimized for touch interactions

## 🏛️ About Yantras

Yantras are ancient astronomical instruments primarily found at Jantar Mantar observatories across India. These precision instruments were used for:

- Measuring time with incredible accuracy
- Tracking celestial bodies
- Determining astronomical coordinates
- Calculating eclipses and planetary positions

## 📦 Project Structure

```
yantra-app/
├── src/
│   ├── app/                 # Next.js app directory
│   ├── components/          # React components
│   ├── lib/                 # Utility functions and data
│   ├── types/               # TypeScript type definitions
│   └── globals.css          # Global styles
├── public/                  # Static assets
└── package.json
```

## 🌟 Key Components

- **Starfield**: Three.js animated background
- **Header**: Logo and branding with Framer Motion
- **YantraCarousel**: GSAP-powered interactive carousel
- **YantraCalculator**: Location-based dimension calculator
- **MapComponent**: Interactive Leaflet map
- **YantraVisualization**: Canvas-based 2D drawings

## 🎯 Performance Optimizations

- Dynamic imports for heavy components
- Image optimization with Next.js
- Reduced motion support for accessibility
- Efficient canvas rendering
- Lazy loading of map tiles

## 📄 License

Built with love for heritage science · © 2025 Yantrix

---

*Explore the intersection of ancient wisdom and modern technology.*
