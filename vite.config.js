import { readFileSync } from 'node:fs'
import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { recipePath, toContext, toJsonLd } from './src/recipeFormats.js'

const readRecipes = () =>
  JSON.parse(readFileSync(new URL('./src/data/recipes.json', import.meta.url), 'utf8'))

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Escribe la receta en el HTML para que se pueda leer sin ejecutar JavaScript.
// React reemplaza el contenido de #root al arrancar.
const recipeHtml = (html, recipe) => {
  const jsonLd = JSON.stringify(toJsonLd(recipe, process.env.SITE_URL ?? '')).replace(/</g, '\\u003c')
  const head = `<title>${escapeHtml(recipe.title)} | My Recipes</title>
    <meta name="description" content="${escapeHtml(recipe.description)}" />
    <script type="application/ld+json">${jsonLd}</script>`
  return html
    .replace('lang="en"', 'lang="es"')
    .replace(/<title>.*?<\/title>/s, () => head)
    .replace('<div id="root"></div>', () =>
      `<div id="root"><pre style="white-space:pre-wrap">${escapeHtml(toContext(recipe))}</pre></div>`)
}

const recipePages = () => ({
  name: 'recipe-pages',
  enforce: 'post',
  transformIndexHtml(html, { server, originalUrl }) {
    if (!server) return html
    const path = (originalUrl ?? '').split(/[?#]/)[0].replace(/\/?$/, '/')
    const recipe = readRecipes().find(({ id }) => recipePath(id) === path)
    return recipe ? recipeHtml(html, recipe) : html
  },
  generateBundle(_, bundle) {
    const index = bundle['index.html']
    if (!index) this.error('No se encontró index.html para generar las páginas de receta')
    for (const recipe of readRecipes()) {
      this.emitFile({
        type: 'asset',
        fileName: `${recipePath(recipe.id).slice(1)}index.html`,
        source: recipeHtml(String(index.source), recipe),
      })
    }
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    recipePages(),
  ],
})
