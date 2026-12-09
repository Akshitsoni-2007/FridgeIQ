import { useState } from 'react'
import { CookingPot } from 'lucide-react'
import RecipeCard from './RecipeCard'
import RecipeDetails from './RecipeDetails'
import './recipes.css'
export default function RecipeResults({recipes=null,preview=false}) {
  const [selected,setSelected]=useState(null)
  if(recipes===null || !recipes.length) return <section className="gen-results" aria-live="polite"><CookingPot size={48} strokeWidth={1.3}/><h2>{recipes===null?'Your next meal awaits.':'No recipe matches found.'}</h2><p>{recipes===null?'Add your ingredients, choose your preferences and discover your next Indian meal.':'Try adding more ingredients or adjusting your preferences.'}</p></section>
  const sorted=[...recipes].sort((a,b)=>b.matchScore-a.matchScore)
  return <section className="recipe-results" aria-labelledby="results-title"><div className="recipe-results-heading"><h2 id="results-title">Your recipe matches</h2><p>{preview?'Demo recipes — illustrative data, not generated from your inputs.':recipes.length+' recipe(s) inspired by your ingredients'}</p></div><div className="recipe-grid">{sorted.map((recipe,index)=><RecipeCard key={index} recipe={recipe} index={index} onView={setSelected}/>)}</div>{selected&&<RecipeDetails recipe={selected} onClose={()=>setSelected(null)}/>}</section>
}