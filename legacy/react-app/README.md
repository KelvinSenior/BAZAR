# BAZAR React Prototype

A complete frontend-only React prototype of BAZAR – a gamified food‑building experience. No backend required!

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   ```
   http://localhost:5173/
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

## Features Implemented

### Core Gameplay
- ✅ **Drag & Drop Interface** – Use @dnd-kit to drag ingredients and reorder them on the plate
- ✅ **Multiple Categories** – 5 food categories (Burger, Pizza, Salad, Taco, Smoothie) with unique ingredients
- ✅ **Reset & Undo** – Clear the stack or revert to previous state
- ✅ **Sound Effects** – Synthesized pop sound on ingredient drop
- ✅ **Responsive Design** – Works on desktop and mobile

### Pages & Navigation
- ✅ **Home Page** – Marketing landing page with feature overview and email signup
- ✅ **Login Page** – Simulated login (stores username in `sessionStorage`)
- ✅ **Builder Page** – Main drag-and-drop interface with ingredient tray and stacking area
- ✅ **Gallery Page** – View, delete, and load saved creations from localStorage
- ✅ **Achievements Page** – Display unlocked badges and stats

### Gamification
- ✅ **Daily Challenges** – Static challenges with bonus points
- ✅ **Scoring System** – Points awarded for saving, sharing, and ordering
- ✅ **Achievements** – Unlock badges (First Creation, Builder, Point Scorer, Master Chef)
- ✅ **Score Display** – Real-time score tracking in sidebar

### Save & Share
- ✅ **Save Creations** – Store ingredient stacks to localStorage with optional descriptions
- ✅ **Share as Text** – Copy creation details to clipboard
- ✅ **Load Saved Creations** – Build again from saved items

### Restaurant Mock
- ✅ **Restaurant Selection** – Choose from 4 restaurants with unique ingredient availability
- ✅ **Mock Stock System** – Simple frontend indicators for ingredient availability

### Order Flow
- ✅ **Order Modal** – Fake order confirmation with order number and estimated time
- ✅ **Order Logging** – Logs order details to console

## Project Structure

```
react-app/
├── src/
│   ├── pages/
│   │   ├── Home.jsx           # Marketing landing page
│   │   ├── Login.jsx          # Simulated login
│   │   ├── Builder.jsx        # Main drag-and-drop interface
│   │   ├── Gallery.jsx        # Saved creations list
│   │   └── Achievements.jsx   # Badges and stats
│   ├── components/
│   │   ├── Layout.jsx         # Header, nav, footer
│   │   ├── DraggableIngredient.jsx  # Tray items
│   │   └── StackedIngredient.jsx    # Plate items
│   ├── store/
│   │   ├── userStore.js       # User login state (Zustand)
│   │   ├── builderStore.js    # Current stack & settings (Zustand)
│   │   ├── galleryStore.js    # Saved creations (Zustand + localStorage)
│   │   └── achievementStore.js # Score & badges (Zustand + localStorage)
│   ├── App.jsx                # Routes and root component
│   ├── main.jsx               # React entry point
│   ├── styles.css             # Comprehensive styles
│   ├── data.js                # Static ingredient, restaurant, challenge data
│   └── utils.js               # Helper functions (sound, clipboard, etc)
├── index.html                 # Vite entry HTML
├── vite.config.js             # Vite configuration
└── package.json               # Dependencies
```

## State Management

**Zustand Stores:**

1. **userStore** – Login state and username
2. **builderStore** – Current category, stack, restaurant, and stacking operations
3. **galleryStore** – Saved creations (persisted to localStorage)
4. **achievementStore** – Achievements, score, and creation count (persisted to localStorage)

All stores are lightweight and designed to work offline.

## Data Structures

### Ingredients
Each category has unique ingredients with:
- `id` – Unique identifier
- `name` – Display name
- `emoji` – Visual representation
- `height` – Stacking height (in pixels)

### Restaurants
4 restaurants with:
- `id`, `name`, `category`
- `availableIngredients` – List of ingredient IDs
- `stock` – Mock stock levels

### Challenges
Daily challenges with:
- `date` – (YYYY-MM-DD)
- `description` – Challenge goal
- `bonusPoints` – Reward

### Achievements
4 unlockable badges based on:
- Total creations
- Total score earned

## Styling

Uses **vanilla CSS** with CSS variables for theming:
- **Colors:** Accent blue, success green, danger red, warning orange
- **Responsive Grid Layouts** – Auto-fit columns for mobile/tablet/desktop
- **Animations** – Fade-in, hover effects, drag feedback
- **Dark mode support ready** – CSS variables can be swapped

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Android Chrome)

## Performance Notes

- Drag-and-drop uses @dnd-kit (lightweight, performant)
- All state updates use Zustand (minimal re-renders)
- React.memo can be added to ingredient components if needed
- CSS animations are GPU-accelerated

## Limitations & Frontend-Only Notes

- No actual backend → All data is local
- No real authentication → Uses sessionStorage dummy login
- No real restaurants → Simulated selection
- No real payment → Mock order flow only
- Achievements are client-side only
- Sharing is copy-to-clipboard only

## Future Backend Integration

When adding a real backend:
1. Replace Zustand stores with API calls
2. Move data.js to server
3. Add real authentication
4. Connect to real restaurant/ingredient APIs
5. Implement real order processing
6. Add user profiles and leaderboards

## Dependencies

- **React 18** – UI library
- **Vite 5** – Build tool
- **React Router v6** – Navigation
- **Zustand 4** – State management
- **@dnd-kit** – Drag-and-drop
- **Framer Motion** – Animations (ready to use)

## Notes

- All images/sounds are emoji-based (no asset files needed)
- Data persists in browser localStorage
- Session persists in sessionStorage
- No external APIs required

---

**Built as a complete frontend prototype to validate BAZAR's core concept. Ready for user testing and investor demos!**
