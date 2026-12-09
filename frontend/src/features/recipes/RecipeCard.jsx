import { ArrowRight, Clock, ChefHat, Users, Leaf, ShoppingBasket, CheckCircle } from 'lucide-react'
export function RecipeMeta({recipe}) {
  return <div className="recipe-meta"><span><Clock size={15}/>{recipe.cookingTime} min</span><span><ChefHat size={15}/>{recipe.difficulty}</span><span><Users size={15}/>{recipe.servings} servings</span><span><Leaf size={15}/>{recipe.diet}</span></div>
}
export default function RecipeCard({recipe,index,onView}) {
  return <article className="recipe-card">
    <div className="recipe-top"><span className="eyebrow">RECIPE {String(index+1).padStart(2,'0')}</span><strong>{recipe.matchScore}% match</strong></div>
    <h3>{recipe.name}</h3><p className="recipe-description">{recipe.description}</p>
    <progress className="recipe-progress" max={100} value={recipe.matchScore} aria-label="Ingredient match"/>
    <RecipeMeta recipe={recipe}/>
    <div className="recipe-missing">{recipe.requiredMissingCount ? <ShoppingBasket size={17}/> : <CheckCircle size={17}/>}<span>{recipe.requiredMissingCount ? recipe.requiredMissingCount+' required ingredient(s) missing' : 'All required ingredients available'}{recipe.optionalMissingCount>0&&<small>{recipe.optionalMissingCount} optional ingredient(s) missing</small>}</span></div>
    <button className="recipe-view" onClick={()=>onView(recipe)}>View full recipe <ArrowRight size={17}/></button>
  </article>
}