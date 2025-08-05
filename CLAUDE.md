# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React TypeScript application called "Golf Green Slope Analyzer" that allows users to upload photos of golf greens and analyze their slopes using computer vision techniques.

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: CSS Modules
- **Node.js**: Required for development

## Project Structure

```
src/
├── components/
│   ├── ImageUpload.tsx     # Handles image upload with drag & drop
│   ├── ImageUpload.css
│   ├── SlopeAnalyzer.tsx   # Main slope analysis and visualization
│   └── SlopeAnalyzer.css
├── App.tsx                 # Main application component
├── App.css
├── main.tsx               # React entry point
└── index.css              # Global styles
```

## Development Commands

### Setup
```bash
npm install                 # Install dependencies
```

### Development
```bash
npm run dev                 # Start development server (usually localhost:5173)
npm run build              # Build for production
npm run preview            # Preview production build locally
```

### Code Quality
```bash
npm run lint               # Run ESLint
```

## Key Features

1. **Image Upload**: Drag-and-drop or click-to-upload interface for golf green photos
2. **Slope Analysis**: Mock computer vision analysis that identifies slope directions and steepness
3. **Visual Overlay**: Interactive canvas overlay showing slope indicators with color coding:
   - 🔴 Red/Orange: Uphill slopes
   - 🔵 Blue: Downhill slopes  
   - 🟢 Green: Flat areas
4. **Statistics**: Summary of slope analysis results
5. **Toggle Controls**: Show/hide slope overlay and re-analyze functionality

## Architecture Notes

- **State Management**: Uses React hooks (useState) for local component state
- **Canvas Rendering**: HTML5 Canvas API for drawing slope overlays on images
- **Mock Analysis**: Currently uses simulated slope data - could be enhanced with real computer vision libraries
- **Responsive Design**: Mobile-friendly CSS with responsive grid layouts

## Future Enhancement Opportunities

- Integrate real computer vision libraries (OpenCV.js, TensorFlow.js)
- Add user-defined analysis parameters
- Implement slope gradient heat maps
- Add export functionality for analysis results
- Integrate with golf course databases