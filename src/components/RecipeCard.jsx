import { formatNumber, recipePath } from '../recipeFormats';

export default function RecipeCard({ recipe }) {
  return (
    <a href={recipePath(recipe.id)} className="recipe-card group relative flex flex-col h-full bg-card rounded-2xl overflow-hidden shadow-xl border border-surface-container hover:shadow-2xl transition-all">
      <div className="relative h-72 shrink-0 overflow-hidden">
        {recipe.image ? (
          <img alt={recipe.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" src={recipe.image} />
        ) : (
          <div aria-hidden="true" className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/20 text-9xl">
            {recipe.emoji}
          </div>
        )}
      </div>
      <div className="p-8 grow flex flex-col">
        <h3 lang="es" className="font-display text-2xl font-bold text-on-surface mb-4 group-hover:text-primary transition-colors">{recipe.title}</h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <span className="px-3 py-1 rounded-full bg-secondary/10 text-secondary font-label-md">{formatNumber(recipe.nutrition.totalKcal)} kcal</span>
          <span className="text-primary font-label-lg font-bold group-hover:underline underline-offset-4">View Recipe</span>
        </div>
      </div>
    </a>
  );
}
