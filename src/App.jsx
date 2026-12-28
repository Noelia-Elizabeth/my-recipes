import { useSyncExternalStore } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import RecipeGrid from './components/RecipeGrid';
import RecipeDetail from './components/RecipeDetail';
import Footer from './components/Footer';
import recipes from './data/recipes.json';

const RECIPE_ROUTE = '#/receta/';

const subscribeToHash = (callback) => {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
};

function App() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash);
  const recipe = hash.startsWith(RECIPE_ROUTE)
    ? recipes.find(({ id }) => id === hash.slice(RECIPE_ROUTE.length))
    : undefined;

  return (
    <div className="animated-bg text-on-background font-body-md text-body-md min-h-screen flex flex-col selection:bg-primary/20">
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
