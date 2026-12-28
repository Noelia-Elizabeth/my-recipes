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

export const totalKcal = ({ totalKcal: kcal, kcalEstimated }, scale = 1) =>
  `${formatNumber(kcal * scale)} kcal${kcalEstimated ? ' (estimado)' : ''}`;

export const labelledTotal = ({ values }) => values.reduce((sum, value) => sum + value, 0);

export const estimatedValue = ({ value, unit }) =>
  value === null ? 'No determinado' : `${formatNumber(value)} ${unit}`;

export const ingredientName = (recipe, id) =>
  recipe.ingredients.find((item) => item.id === id).name;

export const formatDate = (isoDate) => isoDate.split('-').reverse().join('/');

export const missingLabels = (recipe) =>
  recipe.ingredients
    .filter(({ id }) => !recipe.nutrition.labelled.ingredientIds.includes(id))
    .map(({ name }) => name.toLowerCase());

// Con un solo envase no hay nada que sumar: son los datos de ese producto.
export const labelledNote = (recipe) => {
  const names = recipe.nutrition.labelled.ingredientIds.map((id) => ingredientName(recipe, id));
  const missing = missingLabels(recipe);
  return `${names.length > 1 ? 'Suma parcial' : 'Dato parcial, solo'} de ${names.join(' y ')}. ${missing.length > 1 ? 'Faltan' : 'Falta'}: ${missing.join(', ')}.`;
};

const estimatedNutrients = ({ nutrition: { estimated, kcalEstimated, pendingNote } }) => {
  if (!estimated) {
    const notes = [kcalEstimated && 'Calorías estimadas.', pendingNote].filter(Boolean);
    return notes.length ? { description: notes.join(' ') } : {};
  }
  const missing = estimated.rows.filter(({ value }) => value === null).map(({ name }) => name);
  return {
    description: `${estimated.note}${missing.length ? ` No determinado: ${missing.join(', ')}.` : ''}`,
    ...Object.fromEntries(
      estimated.rows
        .filter(({ value }) => value !== null)
        .map(({ schema, value, unit }) => [schema, `${value} ${unit}`]),
    ),
  };
};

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
  keywords: [...(recipe.tags ?? []), ...recipe.keywords].join(', '),
  prepTime: `PT${recipe.times.prepMinutes}M`,
  cookTime: `PT${recipe.times.cookMinutes}M`,
  totalTime: `PT${recipe.times.totalMinutes}M`,
  recipeYield: String(recipe.servings),
  recipeIngredient: [
    ...recipe.ingredients.map(
      (item) => `${formatAmount(item)} de ${item.name}${item.detail ? ` (${item.detail})` : ''}`,
    ),
    ...(recipe.toTaste ?? []).map((name) => `${name}, a gusto`),
    ...(recipe.optionalIngredients ?? []).map((name) => `${name} (opcional)`),
  ],
  tool: recipe.tools,
  recipeInstructions: recipe.steps.map((step) => ({
    '@type': 'HowToStep',
    name: step.title,
    text: stepText(recipe, step),
  })),
  nutrition: {
    '@type': 'NutritionInformation',
    servingSize: `1 ${recipe.servingName}`,
    calories: `${recipe.nutrition.totalKcal} kcal`,
    ...estimatedNutrients(recipe),
  },
});

export const toContext = (recipe) => {
  const { nutrition, times } = recipe;
  const { labelled, estimated: estimatedNutrition } = nutrition;
  const estimated = times.estimated ? ' (estimado)' : '';
  return [
    `# ${recipe.title}`,
    `También: ${recipe.alternateNames.join(', ')}`,
    recipe.description,
    `- Autor: ${recipe.author}. Fecha: ${formatDate(recipe.datePublished)}`,
    `- Momento y categoría: ${recipe.meal}, ${recipe.category}`,
    ...(recipe.tags ? [`- Etiquetas: ${recipe.tags.join(', ')}`] : []),
    `- Porciones: ${recipe.servings} (${recipe.servingName})`,
    `- Tiempo${estimated}: ${times.prepMinutes} min de preparación, ${times.cookMinutes} min de cocción, ${times.totalMinutes} min en total.${times.precookedMinutes ? ` ${times.precookedMinutes} min ${recipe.precookedNote}` : ''}${times.note ? ` ${times.note}.` : ''}`,
    `- Calorías por porción: ${totalKcal(nutrition)}`,
    '## Ingredientes',
    ...recipe.ingredients.map(
      (item) =>
        `- ${item.name}${item.detail ? ` (${item.detail})` : ''}: ${formatAmount(item)}, ${formatNumber(item.kcal)} kcal [dato: ${item.source}]`,
    ),
    ...(recipe.toTaste ? [`- A gusto: ${recipe.toTaste.join(', ')}`] : []),
    ...(recipe.optionalIngredients ? [`- Opcional: ${recipe.optionalIngredients.join(', ')}`] : []),
    ...(recipe.ingredientsNote ? [recipe.ingredientsNote] : []),
    ...(recipe.tools ? ['## Utensilios', ...recipe.tools.map((tool) => `- ${tool}`)] : []),
    '## Paso a paso',
    ...recipe.steps.map(
      (step, index) =>
        `${index + 1}. ${step.title}${step.time ? ` (${step.time}, estimado)` : ''}: ${stepText(recipe, step)}`,
    ),
    ...(recipe.tips ? ['## Consejos', ...recipe.tips.map((tip) => `- ${tip}`)] : []),
    ...(labelled ? [
      '## Nutrientes de envase',
      labelledNote(recipe),
      ...labelled.rows.map((row) => `- ${row.name}: ${formatNumber(labelledTotal(row))} ${row.unit}`),
    ] : []),
    ...(estimatedNutrition ? [
      '## Nutrientes estimados por porción',
      estimatedNutrition.note,
      ...estimatedNutrition.rows.map((row) => `- ${row.name}: ${estimatedValue(row)}`),
    ] : []),
    ...(nutrition.pendingNote ? ['## Nutrientes', nutrition.pendingNote] : []),
    '## Conservación',
    ...recipe.storage.map((tip) => `- ${tip}`),
    ...(recipe.substitutions ? [
      '## Reemplazos',
      ...recipe.substitutions.map(
        ({ ingredientId, options }) => `- ${ingredientName(recipe, ingredientId)}: ${options}`,
      ),
      recipe.substitutionNote,
    ] : []),
    '## Alérgenos',
    `Contiene: ${recipe.allergens.join(', ')}. ${recipe.allergenNote}`,
  ].join('\n');
};
