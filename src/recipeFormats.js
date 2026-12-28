// Funciones puras: las usan la página y vite.config.js (para escribir la receta en el HTML).
const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

// Con barra final, un hosting estático entrega receta/<id>/index.html sin redirigir.
export const recipePath = (id) => `/receta/${id}/`;

export const formatNumber = (value) =>
  value.toLocaleString('es-AR', { maximumFractionDigits: 1 });

export const formatAmount = ({ amount, unit, grams }, scale = 1) => {
  const total = amount * scale;
  const number = FRACTIONS[total] ?? formatNumber(total);
  const unitName = unit === 'unidad' && total > 1 ? 'unidades' : unit;
  return `${number} ${unitName}${grams ? ` (${formatNumber(grams * scale)} g)` : ''}`;
};

export const stepText = (recipe, step, scale = 1) =>
  step.text.replace(/\{(\w+)\}/g, (match, id) => {
    const ingredient = recipe.ingredients.find((item) => item.id === id);
    return ingredient ? formatAmount(ingredient, scale) : match;
  });

export const labelledTotal = ({ values }) => values.reduce((sum, value) => sum + value, 0);

export const ingredientName = (recipe, id) =>
  recipe.ingredients.find((item) => item.id === id).name;

export const formatDate = (isoDate) => isoDate.split('-').reverse().join('/');

export const missingLabels = (recipe) =>
  recipe.ingredients
    .filter(({ id }) => !recipe.nutrition.labelled.ingredientIds.includes(id))
    .map(({ name }) => name.toLowerCase());

export const toJsonLd = (recipe, origin = '') => ({
  '@context': 'https://schema.org',
  '@type': 'Recipe',
  name: recipe.title,
  alternateName: recipe.alternateNames,
  description: recipe.description,
  inLanguage: 'es',
  url: origin + recipePath(recipe.id),
  image: recipe.image && origin + recipe.image,
  author: { '@type': 'Person', name: recipe.author },
  datePublished: recipe.datePublished,
  recipeCategory: `${recipe.category}, ${recipe.meal}`,
  keywords: recipe.keywords.join(', '),
  prepTime: `PT${recipe.times.prepMinutes}M`,
  cookTime: `PT${recipe.times.cookMinutes}M`,
  totalTime: `PT${recipe.times.totalMinutes}M`,
  recipeYield: String(recipe.servings),
  recipeIngredient: recipe.ingredients.map(
    (item) => `${formatAmount(item)} de ${item.name}${item.detail ? ` (${item.detail})` : ''}`,
  ),
  recipeInstructions: recipe.steps.map((step) => ({
    '@type': 'HowToStep',
    name: step.title,
    text: stepText(recipe, step),
  })),
  nutrition: {
    '@type': 'NutritionInformation',
    servingSize: `1 ${recipe.servingName}`,
    calories: `${recipe.nutrition.totalKcal} kcal`,
  },
});

export const toContext = (recipe) => {
  const { nutrition, times } = recipe;
  const { labelled } = nutrition;
  const estimated = times.estimated ? ' (estimado)' : '';
  return [
    `# ${recipe.title}`,
    `También: ${recipe.alternateNames.join(', ')}`,
    recipe.description,
    `- Autor: ${recipe.author}. Fecha: ${formatDate(recipe.datePublished)}`,
    `- Momento y categoría: ${recipe.meal}, ${recipe.category}`,
    `- Porciones: ${recipe.servings} (${recipe.servingName})`,
    `- Tiempo${estimated}: ${times.prepMinutes} min de preparación, ${times.cookMinutes} min de cocción, ${times.totalMinutes} min en total. ${times.precookedMinutes} min ${recipe.precookedNote}`,
    `- Calorías por porción: ${formatNumber(nutrition.totalKcal)} kcal (objetivo máximo: ${formatNumber(nutrition.maxKcal)} kcal; margen: ${formatNumber(nutrition.marginKcal)} kcal)`,
    '## Ingredientes',
    ...recipe.ingredients.map(
      (item) =>
        `- ${item.name}${item.detail ? ` (${item.detail})` : ''}: ${formatAmount(item)}, ${formatNumber(item.kcal)} kcal [dato: ${item.source}]`,
    ),
    '## Paso a paso',
    ...recipe.steps.map(
      (step, index) =>
        `${index + 1}. ${step.title}${step.time ? ` (${step.time}, estimado)` : ''}: ${stepText(recipe, step)}`,
    ),
    '## Nutrientes de envase',
    `Suma parcial de ${labelled.ingredientIds.map((id) => ingredientName(recipe, id)).join(' y ')}. Faltan: ${missingLabels(recipe).join(', ')}.`,
    ...labelled.rows.map((row) => `- ${row.name}: ${formatNumber(labelledTotal(row))} ${row.unit}`),
    '## Conservación',
    ...recipe.storage.map((tip) => `- ${tip}`),
    '## Reemplazos',
    ...recipe.substitutions.map(
      ({ ingredientId, options }) => `- ${ingredientName(recipe, ingredientId)}: ${options}`,
    ),
    recipe.substitutionNote,
    '## Alérgenos',
    `Contiene: ${recipe.allergens.join(', ')}. ${recipe.allergenNote}`,
  ].join('\n');
};
