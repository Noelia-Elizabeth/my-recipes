import { useState } from 'react';
import {
  estimatedValue, formatAmount, formatDate, formatNumber, ingredientName, labelledNote, labelledTotal, stepText, toContext, toJsonLd, totalKcal,
} from '../recipeFormats';

const SCALES = [1, 2, 4];
const PANEL = 'bg-r-panel border border-r-line rounded-(--r-radius)';
const HEADING = 'font-r-heading text-2xl font-bold tracking-tight';
const CHIP = 'font-r-mono text-xs uppercase tracking-wide px-2.5 py-1 rounded-(--r-radius-sm)';

const segment = (active) =>
  `px-3 py-1.5 inline-flex items-center gap-2 cursor-pointer transition-colors ${active ? 'bg-r-accent text-r-on-accent' : 'hover:bg-r-soft'}`;

function Toolbar({ view, setView, recipe }) {
  const [copyStatus, setCopyStatus] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toContext(recipe));
      setCopyStatus('Copiado');
    } catch {
      setCopyStatus('No se pudo copiar');
    }
    setTimeout(() => setCopyStatus(''), 2500);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <a href="/" className="text-primary font-label-lg hover:underline underline-offset-4">← Volver a las recetas</a>
      <div className="flex flex-wrap gap-3 font-r-mono text-sm">
        <div role="group" aria-label="Tipo de vista" className="flex overflow-hidden border border-r-line rounded-(--r-radius-sm) bg-r-panel">
          <button type="button" aria-pressed={view === 'human'} onClick={() => setView('human')} className={segment(view === 'human')}>Vista Humana</button>
          <button type="button" aria-pressed={view === 'llm'} onClick={() => setView('llm')} className={segment(view === 'llm')}>Vista LLM</button>
        </div>
        <button type="button" onClick={copy} className="px-3 py-1.5 border border-r-second rounded-(--r-radius-sm) bg-r-second-soft text-r-second cursor-pointer">
          <span aria-live="polite">{copyStatus || 'Copiar contexto IA'}</span>
        </button>
      </div>
    </div>
  );
}

function Summary({ recipe }) {
  const { nutrition, times } = recipe;
  return (
    <div className={`${PANEL} grid grid-cols-1 lg:grid-cols-2 overflow-hidden mb-6`}>
      <div className="p-6 md:p-8">
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`${CHIP} bg-r-accent-soft text-r-accent-text`}>{recipe.highlight}</span>
          <span className={`${CHIP} bg-r-soft`}>{recipe.meal}</span>
          <span className={`${CHIP} bg-r-soft`}>{recipe.category}</span>
          <span className={`${CHIP} bg-r-soft`}>{recipe.servings} {recipe.servings === 1 ? 'porción' : 'porciones'}</span>
        </div>
        <h1 className="font-r-heading text-3xl md:text-5xl font-bold tracking-tight leading-tight mb-3">
          <span aria-hidden="true">{recipe.emoji}</span> {recipe.title}
        </h1>
        <p className="text-r-muted text-lg mb-6">{recipe.description}</p>
        <dl className="grid sm:grid-cols-2 gap-4 border-t border-r-line pt-5 font-r-mono text-sm">
          <div>
            <dt className="uppercase text-r-accent-text">Tiempo{times.estimated && ' (estimado)'}</dt>
            <dd>{times.prepMinutes} min prep · {times.cookMinutes} min cocción</dd>
            <dd>{times.totalMinutes} min en total</dd>
            {times.precookedMinutes && <dd className="text-r-muted">{times.precookedMinutes} min {recipe.precookedNote}</dd>}
            {times.note && <dd className="text-r-muted">{times.note}</dd>}
          </div>
          <div>
            <dt className="uppercase text-r-second">Por porción</dt>
            <dd>{totalKcal(nutrition)}</dd>
            <dd>1 {recipe.servingName}</dd>
          </div>
        </dl>
      </div>
      {recipe.image && (
        <div className="bg-r-soft p-4 min-h-64">
          <img alt={recipe.title} src={recipe.image} className="w-full h-full max-h-[32rem] object-cover rounded-(--r-radius-sm)" />
        </div>
      )}
    </div>
  );
}

function Ingredients({ recipe, scale, setScale }) {
  const { ingredients, nutrition } = recipe;
  return (
    <section className={`${PANEL} p-6`}>
      <div className="flex items-center justify-between gap-3 border-b border-r-line pb-4 mb-2">
        <h2 className={HEADING}>Ingredientes</h2>
        <div role="group" aria-label="Multiplicar cantidades" className="flex overflow-hidden border border-r-line rounded-(--r-radius-sm) font-r-mono text-sm">
          {SCALES.map((value) => (
            <button key={value} type="button" aria-pressed={scale === value} onClick={() => setScale(value)} className={segment(scale === value)}>{value}X</button>
          ))}
        </div>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="font-r-mono text-xs text-r-muted">
            <th scope="col" className="py-2 pr-2 font-normal">Ingrediente</th>
            <th scope="col" className="py-2 pr-2 font-normal text-right">Cantidad</th>
            <th scope="col" className="py-2 font-normal text-right">kcal</th>
          </tr>
        </thead>
        <tbody>
          {ingredients.map((item) => (
            <tr key={item.id} className="border-t border-r-line align-top">
              <td className="py-3 pr-2">
                <label className="flex gap-2.5 cursor-pointer">
                  <input type="checkbox" className="mt-1 size-4 shrink-0 accent-r-accent" />
                  <span>
                    {item.name}
                    <span className="block text-xs text-r-muted">{item.detail && `${item.detail} · `}kcal: {item.source}</span>
                  </span>
                </label>
              </td>
              <td className="py-3 pr-2 text-right font-r-mono text-sm text-r-accent-text">{formatAmount(item, scale).replace(' g)', '\u00a0g)')}</td>
              <td className="py-3 text-right font-r-mono text-sm">{formatNumber(item.kcal * scale)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-r-line font-bold">
            <th scope="row" className="pt-3">TOTAL</th>
            <td colSpan={2} className="pt-3 text-right font-r-mono">{totalKcal(nutrition, scale).replace(' kcal', '\u00a0kcal')}</td>
          </tr>
        </tfoot>
      </table>
      {(recipe.toTaste || recipe.optionalIngredients) && (
        <dl className="mt-4 pt-4 border-t border-r-line space-y-1">
          {recipe.toTaste && <div><dt className="inline font-bold">A gusto: </dt><dd className="inline">{recipe.toTaste.join(', ')}</dd></div>}
          {recipe.optionalIngredients && <div><dt className="inline font-bold">Opcional: </dt><dd className="inline">{recipe.optionalIngredients.join(', ')}</dd></div>}
        </dl>
      )}
      {recipe.ingredientsNote && <p className="text-sm text-r-muted mt-2">{recipe.ingredientsNote}</p>}
      {scale > 1 && (
        <p className="text-sm text-r-muted mt-2">Rinde {recipe.servings * scale} porciones de {formatNumber(nutrition.totalKcal)} kcal cada una.</p>
      )}
    </section>
  );
}

// Sin tabla de nutrientes la columna izquierda queda corta: los consejos pasan ahí.
const tipsApart = ({ tips, nutrition }) => Boolean(tips && !nutrition.labelled && !nutrition.estimated);

function TipList({ tips }) {
  return (
    <ul className="list-disc pl-5 space-y-1 marker:text-r-accent-text">
      {tips.map((tip) => <li key={tip}>{tip}</li>)}
    </ul>
  );
}

function Steps({ recipe, scale }) {
  return (
    <section className={`${PANEL} p-6 grow flex flex-col`}>
      <div className="flex items-center justify-between gap-3 border-b border-r-line pb-4 mb-4">
        <h2 className={HEADING}>Paso a paso</h2>
        <span className="font-r-mono text-sm uppercase text-r-second">{recipe.steps.length} pasos</span>
      </div>
      {recipe.tools && <p className="mb-4"><strong>Utensilios:</strong> {recipe.tools.join(', ')}</p>}
      <ol className="grow flex flex-col gap-4">
        {recipe.steps.map((step, index) => (
          <li key={step.title} className="grow bg-r-soft rounded-(--r-radius-sm) p-4">
            <div className="flex items-baseline justify-between gap-3 mb-1">
              <h3 className="font-r-heading font-bold text-lg leading-snug">{String(index + 1).padStart(2, '0')}. {step.title}</h3>
              {step.time && <span className="font-r-mono text-xs text-r-accent-text whitespace-nowrap">{step.time}</span>}
            </div>
            <p className="text-r-muted">{stepText(recipe, step, scale)}</p>
          </li>
        ))}
      </ol>
      {recipe.tips && !tipsApart(recipe) && (
        <div className="mt-5">
          <h3 className="font-r-heading font-bold text-lg mb-2">Consejos</h3>
          <TipList tips={recipe.tips} />
        </div>
      )}
      <p className="text-sm text-r-muted mt-4">Los tiempos son estimados.</p>
    </section>
  );
}

function LabelledNutrients({ recipe }) {
  const { labelled } = recipe.nutrition;
  const products = labelled.ingredientIds.map((id) => recipe.ingredients.find((item) => item.id === id));
  const showSum = products.length > 1;
  return (
    <div>
      <h3 className="font-r-heading font-bold text-lg">Nutrientes de envase</h3>
      <p className="text-sm text-r-muted mb-3">{labelledNote(recipe)}</p>
      <table className="w-full font-r-mono text-xs border border-r-line">
        <thead className="bg-r-soft">
          <tr>
            <th scope="col" className="p-2 text-left font-normal">Nutriente</th>
            {showSum && products.map(({ id, name, shortName }) => (
              <th key={id} scope="col" className="p-2 text-right font-normal">{shortName ?? name}</th>
            ))}
            <th scope="col" className="p-2 text-right font-normal">{showSum ? 'Suma' : products[0].name}</th>
          </tr>
        </thead>
        <tbody>
          {labelled.rows.map((row) => (
            <tr key={row.name} className="border-t border-r-line">
              <th scope="row" className="p-2 text-left font-normal">{row.name}</th>
              {showSum && row.values.map((value, index) => (
                <td key={labelled.ingredientIds[index]} className="p-2 text-right">{formatNumber(value)}</td>
              ))}
              <td className="p-2 text-right font-bold whitespace-nowrap">{formatNumber(labelledTotal(row))} {row.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EstimatedNutrients({ estimated }) {
  return (
    <div>
      <h3 className="font-r-heading font-bold text-lg">Nutrientes estimados</h3>
      <p className="text-sm text-r-muted mb-3">{estimated.note}</p>
      <table className="w-full font-r-mono text-sm border border-r-line">
        <thead className="bg-r-soft">
          <tr>
            <th scope="col" className="p-2 text-left font-normal">Nutriente</th>
            <th scope="col" className="p-2 text-right font-normal">Cantidad aprox.</th>
          </tr>
        </thead>
        <tbody>
          {estimated.rows.map((row) => (
            <tr key={row.name} className="border-t border-r-line">
              <th scope="row" className="p-2 text-left font-normal">{row.name}</th>
              <td className={`p-2 text-right ${row.value === null ? 'text-r-muted' : 'font-bold'}`}>{estimatedValue(row)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Nutrition({ recipe }) {
  const { nutrition } = recipe;
  return (
    <section className={`${PANEL} p-6 grow flex flex-col justify-between gap-6`}>
      <div className="border-b border-r-line pb-4">
        <h2 className={HEADING}>Información nutricional</h2>
        <p className="text-sm text-r-muted">Por porción</p>
      </div>
      <dl className="flex justify-between gap-3">
        <dt>Calorías totales</dt>
        <dd className="font-r-mono font-bold">{totalKcal(nutrition)}</dd>
      </dl>
      {nutrition.labelled && <LabelledNutrients recipe={recipe} />}
      {nutrition.estimated && <EstimatedNutrients estimated={nutrition.estimated} />}
      {nutrition.pendingNote && <p className="text-r-muted">{nutrition.pendingNote}</p>}
      <div className="bg-r-soft border border-r-line rounded-(--r-radius-sm) p-4">
        <h3 className="font-r-mono text-sm uppercase text-r-warn mb-1">Alérgenos</h3>
        <p>Contiene: <strong>{recipe.allergens.join(', ')}</strong>.</p>
        <p className="text-sm text-r-muted mt-1">{recipe.allergenNote}</p>
      </div>
    </section>
  );
}

// Arranca cerrado. Comparten name, así que al abrir uno se cierra el otro.
// El contenido queda en la página aunque no se vea.
function CollapsiblePanel({ title, children }) {
  return (
    <details name="recipe-extras" className={`${PANEL} group`}>
      <summary className="flex items-center justify-between gap-3 p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <h2 className={HEADING}>{title}</h2>
        <span aria-hidden="true" className="material-symbols-outlined text-r-accent-text transition-transform group-open:rotate-180">expand_more</span>
      </summary>
      <div className="mx-6 mb-6 pt-4 border-t border-r-line">{children}</div>
    </details>
  );
}

function Storage({ recipe }) {
  return (
    <CollapsiblePanel title="Conservación">
      <ul className="list-disc pl-5 space-y-2 marker:text-r-accent-text">
        {recipe.storage.map((tip) => <li key={tip}>{tip}</li>)}
      </ul>
    </CollapsiblePanel>
  );
}

function Substitutions({ recipe }) {
  return (
    <CollapsiblePanel title="Reemplazos">
      <table className="w-full text-left">
        <thead className="sr-only">
          <tr><th scope="col">Ingrediente</th><th scope="col">Reemplazo posible</th></tr>
        </thead>
        <tbody>
          {recipe.substitutions.map(({ ingredientId, options }) => (
            <tr key={ingredientId} className="border-b border-r-line align-top">
              <th scope="row" className="py-2 pr-3 font-normal text-r-muted">{ingredientName(recipe, ingredientId)}</th>
              <td className="py-2">{options}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-r-muted mt-3">{recipe.substitutionNote}</p>
    </CollapsiblePanel>
  );
}

export default function RecipeDetail({ recipe }) {
  const [view, setView] = useState('human');
  const [scale, setScale] = useState(1);

  return (
    <article lang="es" className="recipe-page relative z-10 font-r-body max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-28 pb-24">
      <Toolbar view={view} setView={setView} recipe={recipe} />
      {view === 'human' ? (
        <>
          <Summary recipe={recipe} />
          {/* Las columnas miden lo mismo: en la más corta crece Paso a paso o Información nutricional. */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-6 min-w-0">
              <Ingredients recipe={recipe} scale={scale} setScale={setScale} />
              <Nutrition recipe={recipe} />
              {tipsApart(recipe) && (
                <section className={`${PANEL} p-6`}>
                  <h2 className={`${HEADING} mb-3`}>Consejos</h2>
                  <TipList tips={recipe.tips} />
                </section>
              )}
            </div>
            <div className="flex flex-col gap-6 min-w-0">
              <Steps recipe={recipe} scale={scale} />
              <Storage recipe={recipe} />
              {recipe.substitutions && <Substitutions recipe={recipe} />}
            </div>
          </div>
          {recipe.tags && <p className="text-sm text-r-muted mt-6">Etiquetas: {recipe.tags.join(', ')}</p>}
          <p className={`text-sm text-r-muted ${recipe.tags ? 'mt-1' : 'mt-6'}`}>Autor: {recipe.author} · Publicada el {formatDate(recipe.datePublished)}</p>
        </>
      ) : (
        <div className={`${PANEL} p-6`}>
          <h1 className={`${HEADING} mb-4`}>{recipe.title}</h1>
          <pre className="font-r-mono text-sm whitespace-pre-wrap break-words">{JSON.stringify(toJsonLd(recipe, window.location.origin), null, 2)}</pre>
        </div>
      )}
    </article>
  );
}
