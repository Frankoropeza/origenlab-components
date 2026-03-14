#!/usr/bin/env node
/**
 * audit-hero.js — Detecta violaciones del hero canónico en proyectos Astro
 * Uso: node audit-hero.js [/ruta/al/proyecto]
 */

const fs = require('fs');
const path = require('path');

const PROJECTS_DIR = process.argv[2] || path.join(process.env.HOME, 'Desktop/PAGINAS');
const VIOLATIONS = [];
const PASSED = [];

function checkFile(filePath, projectName) {
  const content = fs.readFileSync(filePath, 'utf8');
  const issues = [];

  // Buscar sección hero col2 (hero__right, hero__col2, hero-right, col2)
  const col2Match = content.match(/class="(hero__right|hero__col2|hero-right|hero__copy)[^"]*"[^]*?<\/div>/s);
  const col2Content = col2Match ? col2Match[0] : content; // si no hay match, chequear todo

  // 1. Imagen en col2
  if (/<img[\s\S]*?(hero__right|hero__col2|hero-right)/.test(content) ||
      col2Match && /<img/.test(col2Content)) {
    issues.push('❌ IMAGEN en columna 2 del hero (prohibido — solo texto)');
  }

  // 2. H2 dentro del hero
  const heroSection = content.match(/<section[^>]*class="[^"]*hero[^"]*"[^]*?<\/section>/s);
  if (heroSection && /<h2/.test(heroSection[0])) {
    issues.push('❌ <h2> dentro del hero (usar solo <p> en col2)');
  }

  // 3. No tiene columna 2 con texto
  const hasCol2Text = /hero__(right|col2|copy)|hero-right/.test(content);
  if (!hasCol2Text) {
    issues.push('⚠️  Sin columna 2 identificada (hero puede ser de 1 columna)');
  }

  // 4. Script sin is:inline
  if (/<script>/.test(content) && !/<script is:inline>/.test(content)) {
    issues.push('⚠️  Script sin is:inline en el componente');
  }

  // 5. Grid 2 columnas
  const hasTwoCols = /grid-template-columns:\s*(1fr\s+1fr|repeat\(2)/.test(content) ||
                     /grid-cols-2/.test(content) ||
                     /lg:grid-cols-2/.test(content);
  if (!hasTwoCols) {
    issues.push('⚠️  No se detecta grid de 2 columnas en el hero');
  }

  return issues;
}

function scanProject(projectDir) {
  const name = path.basename(projectDir);
  const candidates = [
    path.join(projectDir, 'src/components/Hero.astro'),
    path.join(projectDir, 'src/components/HeroSection.astro'),
    path.join(projectDir, 'src/pages/index.astro'),
  ];

  let checked = false;
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      const issues = checkFile(file, name);
      if (issues.length > 0) {
        VIOLATIONS.push({ project: name, file: path.relative(process.env.HOME, file), issues });
      } else {
        PASSED.push(name);
      }
      checked = true;
      break;
    }
  }

  if (!checked) {
    console.log(`  ⏭  ${name} — sin archivo hero encontrado`);
  }
}

// Escanear
console.log(`\n🔍 Auditando proyectos en: ${PROJECTS_DIR}\n`);

if (!fs.existsSync(PROJECTS_DIR)) {
  console.error(`❌ Directorio no encontrado: ${PROJECTS_DIR}`);
  process.exit(1);
}

const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
for (const entry of entries) {
  if (entry.isDirectory()) {
    scanProject(path.join(PROJECTS_DIR, entry.name));
  }
}

// Reporte
console.log('\n' + '═'.repeat(60));
console.log('📊 REPORTE DE AUDITORÍA HERO');
console.log('═'.repeat(60));

if (PASSED.length > 0) {
  console.log(`\n✅ PASARON (${PASSED.length}):`);
  PASSED.forEach(p => console.log(`   • ${p}`));
}

if (VIOLATIONS.length > 0) {
  console.log(`\n🚨 VIOLACIONES (${VIOLATIONS.length}):`);
  VIOLATIONS.forEach(({ project, file, issues }) => {
    console.log(`\n  📁 ${project} (${file})`);
    issues.forEach(i => console.log(`     ${i}`));
  });
} else {
  console.log('\n🎉 Sin violaciones detectadas');
}

console.log('\n' + '═'.repeat(60) + '\n');
