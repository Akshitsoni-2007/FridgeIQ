import { useState } from 'react'
import { Carrot, Plus, X } from 'lucide-react'

const suggestions = ['Paneer', 'Tomato', 'Onion', 'Potato', 'Rice', 'Capsicum', 'Curd', 'Garlic', 'Peas', 'Eggs']
const validName = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} \p{Pd}’'().,/%&+]*$/u

export default function IngredientInput({ ingredients, onChange }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  function add(value, clearDraft = false) {
    const names = value.split(',').map(name => name.trim().replace(/\s+/g, ' ')).filter(Boolean)
    if (!names.length) { setError('Enter an ingredient first.'); return }
    if (names.some(name => name.length > 80 || !validName.test(name))) { setError('Use plain ingredient names, up to 80 characters each.'); return }
    const seen = new Set(ingredients.map(name => name.toLowerCase()))
    const additions = names.filter(name => {
      const key = name.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    if (!additions.length) { setError('Already in your ingredients.'); return }
    if (ingredients.length + additions.length > 50) { setError('You can add up to 50 ingredients.'); return }
    onChange([...ingredients, ...additions])
    if (clearDraft) setDraft('')
    setError('')
  }
  return <section className="gen-panel" aria-labelledby="ingredients-heading">
    <div className="gen-panel-heading"><Carrot aria-hidden="true"/><div><h2 id="ingredients-heading">Your ingredients</h2><p>Start with what you already have.</p></div></div>
    <form onSubmit={event => { event.preventDefault(); add(draft, true) }}>
      <label htmlFor="ingredient-input">Add ingredients</label>
      <div className="gen-input-row"><input id="ingredient-input" value={draft} onChange={event => {setDraft(event.target.value);setError('')}} placeholder="e.g. paneer, onion, tomato" aria-describedby="ingredient-hint ingredient-error" aria-invalid={Boolean(error)}/><button type="submit" className="gen-add" disabled={!draft.trim() || ingredients.length >= 50}><Plus size={18}/> Add</button></div>
      <p id="ingredient-hint" className="gen-hint">Press Enter or separate multiple ingredients with commas.</p>
      <p id="ingredient-error" className="gen-error" role="status">{error}</p>
    </form>
    <div className="gen-selection"><div className="gen-between"><span>{ingredients.length} / 50 ingredients</span>{ingredients.length > 0 && <button className="gen-text-button" onClick={() => {onChange([]);setError('')}}>Clear all</button>}</div>
    <div className="gen-chips">{ingredients.length ? ingredients.map(name => <button key={name} className="gen-chip selected" aria-label={'Remove '+name} onClick={() => {onChange(ingredients.filter(item => item !== name));setError('')}}>{name}<X size={14}/></button>) : <p className="gen-hint">Your added ingredients will appear here.</p>}</div></div>
    <div className="gen-quick"><h3>Quick add</h3><div className="gen-chips">{suggestions.map(name => <button key={name} className="gen-chip" disabled={ingredients.length >= 50 || ingredients.some(item => item.toLowerCase() === name.toLowerCase())} onClick={() => add(name)}><Plus size={14}/>{name}</button>)}</div></div>
  </section>
}