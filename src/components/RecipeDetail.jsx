import { useEffect } from 'react';
import { formatKcal } from '../formatKcal';

export default function RecipeDetail({ recipe }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [recipe]);

  const { ingredients, steps, nutrition } = recipe;
  const heading = 'font-display text-2xl font-bold text-on-surface mb-4';

  return (
    <article lang="es" className="max-w-3xl mx-auto px-margin-mobile md:px-margin-desktop pt-32 pb-24">
      <a href="#" className="text-primary font-label-lg hover:underline underline-offset-4">← Volver a las recetas</a>

      <h1 className="font-display text-3xl md:text-5xl font-extrabold text-on-surface tracking-tight mt-8 mb-4">
        <span aria-hidden="true">{recipe.emoji}</span> {recipe.title}
      </h1>
      <p className="text-lg text-secondary mb-12">Objetivo: máximo {formatKcal(nutrition.maxKcal)} kcal</p>

      {recipe.image && (
        <img alt={recipe.title} src={recipe.image} className="w-full h-64 md:h-96 object-cover rounded-2xl shadow-xl mb-12" />
      )}

      <section className="mb-12">
        <h2 className={heading}>Ingredientes</h2>
        <div className="bg-white rounded-2xl border border-surface-container shadow-sm p-4 md:p-6">
          <table className="w-full text-left">
            <thead>
              <tr className="font-label-md text-sm text-secondary">
                <th scope="col" className="pb-3 pr-3">Ingrediente</th>
                <th scope="col" className="pb-3 pr-3">Cantidad</th>
                <th scope="col" className="pb-3 text-right">kcal</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((item) => (
                <tr key={item.name} className="border-t border-surface-container">
                  <td className="py-3 pr-3">{item.name}</td>
                  <td className="py-3 pr-3">{item.quantity}</td>
                  <td className="py-3 text-right tabular-nums">{formatKcal(item.kcal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-outline-variant font-bold">
                <th scope="row" colSpan={2} className="pt-3">TOTAL</th>
                <td className="pt-3 text-right tabular-nums whitespace-nowrap">{formatKcal(nutrition.totalKcal)} kcal</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="mb-12">
        <h2 className={heading}>Paso a paso</h2>
        <ol className="list-decimal pl-6 space-y-3 text-lg marker:text-primary marker:font-bold">
          {steps.map((step) => (
            <li key={step} className="pl-2">{step}</li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className={heading}>Información nutricional</h2>
        <ul className="space-y-2 text-lg">
          <li>Calorías totales: <strong>{formatKcal(nutrition.totalKcal)} kcal</strong></li>
          <li>Objetivo máximo: <strong>{formatKcal(nutrition.maxKcal)} kcal</strong></li>
          <li>Margen disponible: <strong>{formatKcal(nutrition.marginKcal)} kcal</strong></li>
        </ul>
      </section>
    </article>
  );
}
