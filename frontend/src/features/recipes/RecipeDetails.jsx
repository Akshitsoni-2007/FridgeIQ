import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { RecipeMeta } from './RecipeCard'
function IngredientGroup({title,items,group,checked,onToggle}) {
  return <section className="detail-group"><h3>{title}</h3>{items.length ? items.map((item,i)=>{
    const id=group+'-'+i
    return <label className={'detail-ingredient'+(checked.has(id)?' checked':'')} key={id}><input type="checkbox" checked={checked.has(id)} onChange={()=>onToggle(id)}/><span>{item.name}</span><span>{item.quantity}</span></label>
  }):<p className="recipe-description">None</p>}</section>
}
export default function RecipeDetails({recipe,onClose}) {
  const ref=useRef(null)
  const [checked,setChecked]=useState(()=>new Set())
  useEffect(()=>{const node=ref.current;node.showModal();return()=>{if(node.open)node.close()}},[])
  function toggle(id){setChecked(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else next.add(id);return next})}
  const groups=[['Available ingredients',recipe.availableIngredients,'available'],['Assumed pantry ingredients',recipe.pantryIngredients,'pantry'],['Required missing ingredients',recipe.missingIngredients.filter(item=>!item.optional),'required'],['Optional missing ingredients',recipe.missingIngredients.filter(item=>item.optional),'optional']]
  return <dialog ref={ref} className="recipe-dialog" aria-labelledby="recipe-title" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}}>
    <div className="detail-content"><header className="detail-header"><span className="eyebrow">RECIPE DETAILS</span><button className="detail-close" aria-label="Close recipe" onClick={onClose}><X size={22}/></button></header>
    <h2 id="recipe-title">{recipe.name}</h2><p className="recipe-description">{recipe.description}</p><RecipeMeta recipe={recipe}/>
    <section className="detail-section"><h3>Ingredients</h3><p className="recipe-description">Quantities are required amounts. Check your pantry before cooking.</p>{groups.map(([title,items,group])=><IngredientGroup key={group} title={title} items={items} group={group} checked={checked} onToggle={toggle}/>)}</section>
    <section className="detail-section"><h3>Cooking instructions</h3><ol className="detail-steps">{recipe.instructions.map((step,i)=><li key={i}><span>{i+1}</span><p>{step}</p></li>)}</ol></section>
    <section className="detail-section"><h3>Suggested substitutions</h3>{recipe.substitutions.length?recipe.substitutions.map((item,i)=><div className="detail-substitution" key={i}><strong>{item.ingredient}</strong><p>Use {item.quantity} {item.replacement} instead.</p></div>):<p className="recipe-description">No substitutions suggested.</p>}</section>
    </div>
  </dialog>
}