# Repository Guide

## Development

### Frontend (Lit + TypeScript + Vite)
```bash
npm --prefix frontend install
npm --prefix frontend run dev       # Local interactive preview with mock HA + Light/Dark + Role switcher
npm --prefix frontend run typecheck
npm --prefix frontend run test
npm --prefix frontend run build     # Outputs custom_components/dawn_and_dusk_schedules/www/panel.js
```

### Backend Tests
```bash
python -m unittest discover -s tests
```
