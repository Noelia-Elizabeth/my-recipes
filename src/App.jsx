import EdgeGlow from './components/EdgeGlow';
import Header from './components/Header';
import Hero from './components/Hero';
import RecipeGrid from './components/RecipeGrid';
import RecipeDetail from './components/RecipeDetail';
import Footer from './components/Footer';
import recipes from './data/recipes.json';
import { recipePath } from './recipeFormats';

// Los enlaces viejos usaban #/receta/<id>.
if (window.location.hash.startsWith('#/receta/')) {
  window.location.replace(window.location.hash.slice(1));
}

function App() {
  const path = window.location.pathname.replace(/\/?$/, '/');
  const recipe = recipes.find(({ id }) => recipePath(id) === path);

  return (
    <div className="animated-bg text-on-background font-body-md text-body-md min-h-screen flex flex-col selection:bg-primary/20">
      <EdgeGlow />
      <Header />
      <main className="flex-grow pt-0">
        {recipe ? (
          <RecipeDetail recipe={recipe} />
        ) : (
          <>
            <Hero />
            <RecipeGrid />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
