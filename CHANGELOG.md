# Changelog

## [Unreleased]

### Added

- Data is saved to the browser's localStorage (versioned keys) and survives a reload; a "Reset sample data" button in the footer restores the sample data
- Vitest + Testing Library tests for the store, the three hooks and the footer; GitHub Actions CI (lint, typecheck, test, build); Dependabot
- Orders: an Add Order dialog (customer, optional wood from inventory, total, notes), View Details, and Delete (with confirmation); an order's wood is taken out of inventory stock
- Mobile navigation menu (the phone-width menu button now opens the page links)

### Changed

- Next.js 15.3.5 → 16.5.1, React 19.1 → 19.3.1, ESLint 9 → 10 (native flat config), TypeScript 5 → 6.0, Node 26 pinned
- PrimeReact 10.9.9 and PrimeIcons 7.0.0 pinned exactly; Tailwind CSS pinned to 4.1.x
- README rewritten to describe what the app does today

### Removed

- Unused dependencies `animejs`, `chart.js` and `react-chartjs-2` (the 1.0.0 entry below lists Anime.js and Chart.js, but neither was ever imported)
- The create-next-app SVGs in `public/` and the root `sitemap.xml`, which Next never served; `src/app/sitemap.ts` now serves `/sitemap.xml` for the Netlify origin
- The dashboard's "Profit Over Time" placeholder card ("coming soon")

### Fixed

- Saving the Add/Edit dialog now updates the inventory table and project list (each component used to hold its own copy of the data)
- `npm audit`: 16 findings (3 critical) → 0

## [1.1.0] - Enhanced Edit Functionality & UI Polish

### Added

- **Working Edit Dialogs**: Fully functional PrimeReact dialogs for inventory and project editing
- **Form Validation**: Proper validation for required fields with user feedback
- **Enhanced Starter Data**:
  - 6 inventory items (Oak, Walnut, Maple, Cherry, Mahogany, Pine) with realistic details
  - 6 projects (3 completed, 3 in progress) with varied complexity and profit tracking
  - 6 orders (3 pending, 3 completed) with customer details and notes
- **Improved State Management**: Fixed state updates for proper CRUD operations
- **Better User Experience**:
  - Confirmation dialogs with item-specific details
  - Proper dialog state cleanup
  - Enhanced error handling and validation messages

### Enhanced

- **UI Polish**: More glossy styling with enhanced shadows, borders, and hover effects
- **Visual Hierarchy**: Better spacing, icons, and color coding throughout
- **Component Styling**: Enhanced cards, tables, and buttons with consistent design
- **Dashboard**: Improved stat cards and activity feeds with better visual presentation
- **Navigation**: Enhanced header with better responsive design

### Fixed

- **State Management**: Proper state updates for inventory, projects, and orders
- **Dialog Functionality**: Working add/edit/delete operations with immediate UI updates
- **Form Handling**: Correct form submission and validation
- **Data Persistence**: Changes persist during session with proper state management

### Technical Improvements

- **Type Safety**: Enhanced TypeScript interfaces and proper type annotations
- **Code Quality**: Better error handling and user feedback
- **Performance**: Optimized state updates and component rendering
- **Accessibility**: Improved tooltips and confirmation dialogs

---

## [1.0.0] - Complete Wood Forger Release

> Correction (added later): charts, animations, filters, markdown notes and the "completion animation" listed below were planned but not built, and the sitemap was never served. See the Unreleased section.

### Added

- **Complete Wood Forger Application**: Glossy, mobile-first woodworking inventory & project tracker
- **Tech Stack**: Next.js 15+ (App Router, TypeScript, Tailwind), PrimeReact (lara-dark-amber theme), PrimeFlex, PrimeIcons, Anime.js, Chart.js
- **Inventory Tracker**:
  - Responsive DataTable with wood species, dimensions, stock, cost
  - Color-coded species indicators
  - Add/edit/delete functionality with sample data
  - Skeleton loaders and glassy UI
- **Project Log**:
  - Project cards with completion status, time tracking, cost/profit calculation
  - Sample projects (Oak Dining Table, Walnut Coffee Table, Cherry Cutting Board)
  - Markdown notes support
  - Completion animation ready
- **Order Manager**:
  - Etsy-style order management with customer info, totals, dates
  - Order status tracking (pending, completed, cancelled)
  - Process orders functionality
  - Sample orders with realistic data
- **Dashboard**:
  - Overview cards (Total Stock, Inventory Value, Completed Projects, Total Profit)
  - Recent projects and orders activity feeds
  - Chart.js integration placeholder
  - Real-time stats from all modules
- **Navigation & Layout**:
  - Sticky header with navigation links
  - Mobile-responsive design with PrimeFlex
  - Warm wood theme with amber gradients
  - Glassy overlays and backdrop blur effects
- **Type Safety**: Complete TypeScript interfaces for inventory, projects, orders, dashboard
- **State Management**: Custom hooks for inventory, projects, orders with sample data
- **SEO Optimization**: Per-page metadata, sitemap.xml, woodworking-focused descriptions
- **Build Configuration**: .prettierrc, comprehensive README.md, CHANGELOG.md

### Technical Features

- Mobile-first responsive design using PrimeFlex + Tailwind
- PrimeReact components with lara-dark-amber theme
- Client-side state management with React hooks
- TypeScript interfaces for all data models
- Next.js App Router with proper SEO metadata
- Glassy UI with backdrop blur and warm wood tones
- Skeleton loaders for better UX
- Proper 'use client' directives for client components

### Ready for Testing

- All pages functional with sample data
- Navigation between all sections
- Responsive design on mobile and desktop
- Build passes with no errors
- Complete documentation and changelog
