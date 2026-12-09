import { SlidersHorizontal } from 'lucide-react'
import { defaultPreferences } from './defaults'
const fields = [
  { key: 'diet', label: 'Diet', options: [['any','Any diet'],['vegetarian','Vegetarian'],['non-vegetarian','Non-vegetarian'],['vegan','Vegan'],['eggetarian','Eggetarian']] },
  { key: 'spiceLevel', label: 'Spice level', options: [['mild','Mild'],['medium','Medium'],['hot','Hot']] },
  { key: 'mealType', label: 'Meal type', options: [['any','Any meal'],['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snack','Snack']] },
]
export default function PreferencesForm({preferences,onChange}) {
  const servingsInvalid = !Number.isInteger(preferences.servings) || preferences.servings < 1 || preferences.servings > 20
  return <section className="gen-panel" aria-labelledby="preferences-heading">
    <div className="gen-panel-heading"><SlidersHorizontal aria-hidden="true"/><div><h2 id="preferences-heading">Preferences</h2><p>Make your next meal your own.</p></div></div>
    <div className="gen-fields">{fields.map(({key,label,options}) => <div className="gen-field" key={key}><label htmlFor={'pref-'+key}>{label}</label><select id={'pref-'+key} value={preferences[key]} onChange={event=>onChange({...preferences,[key]:event.target.value})}>{options.map(([value,text])=><option key={value} value={value}>{text}</option>)}</select></div>)}
    <div className="gen-field"><label htmlFor="pref-servings">Servings</label><input id="pref-servings" type="number" min={1} max={20} step={1} required value={preferences.servings} aria-describedby="servings-hint" aria-invalid={servingsInvalid} style={servingsInvalid ? {borderColor:'#a32929'} : undefined} onChange={event=>onChange({...preferences,servings:event.target.value === '' ? '' : Number(event.target.value)})}/><p id="servings-hint" className={servingsInvalid ? 'gen-error' : 'gen-hint'} aria-live="polite">{servingsInvalid ? 'Servings must be a whole number between 1 and 20.' : 'Enter a whole number from 1 to 20.'}</p></div></div>
    <button className="gen-text-button" onClick={()=>onChange({...defaultPreferences})}>Reset preferences</button>
  </section>
}