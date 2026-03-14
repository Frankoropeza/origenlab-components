#!/usr/bin/env node
/**
 * audit-header.js — Detecta problemas en headers móvil/desktop
 * Uso: node audit-header.js [/ruta/proyectos]
 */

const fs = require('fs');
const path = require('path');

const PROJECTS_DIR = process.argv[2] || path.join(process.env.HOME, 'Desktop/PAGINAS');
const VIOLATIONS = [];
const PASSED = [];

function checkHeader(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const issues = [];

  // 1. Script sin is:inline
  if (/<script>/.test(content) && !/<script is:inline>/.test(content)) {
    issues.push('❌ Script sin is:inline (el menú puede no funcionar en móvil)');
  }

  // 2. Usa display:none/flex en lugar de transform para el menú móvil
  if (/\.mob.*display:\s*none/.test(content) || /mobile-menu.*display:\s*none/.test(content)) {
    const hasTransform = /transform:\s*translateX/.test(content);
    if (!hasTransform) {
      issues.push('❌ Menú usa display:none sin transform (animación rota en móvil)');
    }
  }

  // 3. Botón hamburger muy pequeño
  const burgerSize = content.match(/hdr__burger[^}]*width:\s*(\d+)px/);
  if (burgerSize && parseInt(burgerSize[1]) < 40) {
    issues.push(`⚠️  Hamburger muy pequeño (${burgerSize[1]}px, mínimo 44px)`);
  }

  // 4. z-index del menú móvil
  const menuZIndex = content.match(/mob[^}]*z-index:\s*(\d+)/);
  if (menuZIndex && parseInt(menuZIndex[1]) < 1000) {
    issues.push(`⚠️  z-index del menú móvil bajo (${menuZIndex[1]}, recomendado ≥1100)`);
  }

  // 5. CTA oculto en móvil sin alternativa en el panel
  const ctaHiddenMobile = /header-cta.*display:\s*none|hdr__cta.*display:\s*none/.test(content);
  const ctaInPanel = /mob__foot|panel-foot|panel__cta/.test(content);
  if (ctaHiddenMobile && !ctaInPanel) {
    issues.push('⚠️  CTA oculto en móvil sin alternativa en el panel');
  }

  // 6. DOMContentLoaded
  if (!(/DOMContentLoaded/.test(content))) {
    issues.push('⚠️  Sin DOMContentLoaded (el script puede ejecutarse antes que el DOM)');
  }

  return issues;
}

function scanProject(projectDir) {
  const name = path.basename(projectDir);
  const candidates = [
    path.join(projectDir, 'src/components/Header.astro'),
    path.join(projectDir, 'src/components/Navbar.astro'),
  ];

  for (const file of candidates) {
    if (fs.existsSync(file)) {
      const issues = checkHeader(file);
      if (issues.length > 0) {
        VIOLATIONS.push({ project: name, file: path.relative(process.env.HOME, file), issues });
      } else {
        PASSED.push(name);
      }
      return;
    }
  }
}

console.log(`\n🔍 Auditando headers en: ${PROJECTS_DIR}\n`);

const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
for (const entry of entries) {
  if (entry.isDirectory()) {
    scanProject(path.join(PROJECTS_DIR, entry.name));
  }
}

console.log('\n' + '═'.repeat(60));
console.log('📊 REPORTE DE AUDITORÍA HEADER');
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
  console.log('\n🎉 Sin problemas detectados');
}

console.log('\n' + '═'.repeat(60) + '\n');
