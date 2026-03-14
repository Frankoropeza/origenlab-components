# OrigenLab — Componentes Canónicos

Biblioteca de componentes Astro reutilizables y scripts de auditoría para todos los proyectos de OrigenLab.

---

## 📦 Componentes

### `Header.astro`
Header profesional con:
- Desktop: glassmorphism, nav con dropdown, CTA
- Móvil: hamburger 44px, panel lateral (transform), overlay, botón X visible
- `<script is:inline>` + `DOMContentLoaded`
- Props: `ctaLabel`, `ctaHref`, `navLinks`, `logo`, `logoHref`

### `Hero.astro`
Hero canónico 2 columnas:
- **Columna 1**: H1 + descripción + 2 CTAs
- **Columna 2**: SOLO 2 párrafos de texto SEO (sin imágenes, sin h2, sin grillas)
- Props: `badge`, `title`, `subtitle`, `cta1Label`, `cta1Href`, `cta2Label`, `cta2Href`, `p1`, `p2`

---

## 🔴 REGLA IRROMPIBLE — Hero

**Columna 2 SIEMPRE tiene SOLO texto:**
- ✅ 2 párrafos `<p>` con SEO
- ❌ Imágenes
- ❌ `<h2>` dentro del hero  
- ❌ Grillas, cards, sliders, decoración visual

---

## 🔧 Scripts de auditoría

```bash
# Auditar heros en todos los proyectos
node scripts/audit-hero.js ~/Desktop/PAGINAS/

# Auditar headers (menú móvil, z-index, script inline)
node scripts/audit-header.js ~/Desktop/PAGINAS/

# Auditar CLIENTES también
node scripts/audit-hero.js ~/Desktop/CLIENTES/
```

---

## 📋 Reglas generales

| Regla | Detalle |
|-------|---------|
| Hero col2 | Solo texto, 2 párrafos SEO |
| Scripts | Siempre `is:inline` + `DOMContentLoaded` |
| Menú móvil | `transform: translateX` (no `display:none`) |
| Hamburger | Mínimo 44×44px |
| z-index menú | ≥ 1100 (sobre topbar y header) |
| Imágenes web | AVIF, 1200×675, calidad 55-60 |
| Fechas en blog | NUNCA — ni en cards ni en artículos |

---

## 🛠 Aplicar componente a un proyecto

```bash
# Copiar Header canónico
cp components/Header.astro ~/Desktop/PAGINAS/MI-PROYECTO/src/components/Header.astro

# Copiar Hero canónico  
cp components/Hero.astro ~/Desktop/PAGINAS/MI-PROYECTO/src/components/Hero.astro
```

---

## 📁 Estructura

```
origenlab-components/
├── components/
│   ├── Header.astro     ← Header profesional (móvil + desktop)
│   └── Hero.astro       ← Hero 2 columnas canónico
├── scripts/
│   ├── audit-hero.js    ← Detecta violaciones del hero
│   └── audit-header.js  ← Detecta problemas en headers
├── templates/           ← (próximamente: scaffold de proyecto completo)
└── README.md
```
