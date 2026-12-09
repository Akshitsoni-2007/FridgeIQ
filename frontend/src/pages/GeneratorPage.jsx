import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Settings, Sparkles, LoaderCircle } from 'lucide-react'
import { Brand } from './LandingPage'
import IngredientInput from '../features/ingredients/IngredientInput'
import PreferencesForm from '../features/preferences/PreferencesForm'
import { defaultPreferences } from '../features/preferences/defaults'
import AISettings from '../features/ai-config/AISettings'
import RecipeResults from '../features/recipes/RecipeResults'
import RecipeSkeleton from '../features/recipes/RecipeSkeleton'
import RecipeError from '../features/recipes/RecipeError'
import { generateRecipes } from '../lib/api'
import './generator.css'

export default function GeneratorPage() {
  const [ingredients, setIngredients] = useState([])
  const [preferences, setPreferences] = useState(defaultPreferences)
  const [recipes,setRecipes] = useState(null)
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState(null)
  const [aiConfig, setAiConfig] = useState({provider:'groq',key:''})
  const [settingsOpen, setSettingsOpen] = useState(false)
  const active = useRef(null)
  useEffect(()=>()=>{active.current?.abort();active.current=null},[])
  const canGenerate = Boolean(aiConfig.key && ingredients.length && Number.isInteger(preferences.servings) && preferences.servings>=1 && preferences.servings<=20 && !loading)
  function clearResults(){setRecipes(null);setError(null)}
  function updateIngredients(next) { setIngredients(next); clearResults() }
  function updatePreferences(next) { setPreferences(next); clearResults() }
  function cancel(){const controller=active.current;active.current=null;controller?.abort();setLoading(false)}
  async function generate(){
    if(!canGenerate || active.current) return
    const controller=new AbortController()
    active.current=controller
    clearResults()
    setLoading(true)
    try {
      const result=await generateRecipes({ingredients,preferences,provider:aiConfig.provider,key:aiConfig.key,signal:controller.signal})
      if(active.current===controller)setRecipes(result)
    } catch(err){
      if(active.current===controller && err.name!=='AbortError')setError({message:err.message,status:err.status})
    } finally {
      if(active.current===controller){active.current=null;setLoading(false)}
    }
  }
  return <>
    <header className="nav shell"><Brand/><nav className="gen-nav-actions" aria-label="Generator navigation"><Link to="/">Home</Link><button className="gen-settings" disabled={loading} onClick={()=>setSettingsOpen(true)} aria-haspopup="dialog" aria-label={'AI settings: '+(aiConfig.key?'configured, not verified':'not configured')}><Settings size={17}/> AI settings <span className={'gen-config-dot'+(aiConfig.key?' ready':'')} aria-hidden="true"/></button></nav></header>
    {settingsOpen&&<AISettings config={aiConfig} onClose={()=>setSettingsOpen(false)} onSave={next=>{setAiConfig(next);setSettingsOpen(false);clearResults()}}/>}
    <main className="shell generator">
      <p className="eyebrow">YOUR KITCHEN, YOUR RULES</p>
      <h1>What's in your <em>fridge?</em></h1>
      <p className="gen-intro">Tell us what you have. We'll help you discover what you can cook.</p>
      <div className="gen-grid"><fieldset disabled={loading} aria-label="Recipe inputs">
        <IngredientInput ingredients={ingredients} onChange={updateIngredients}/>
        <PreferencesForm preferences={preferences} onChange={updatePreferences}/>
      </fieldset></div>
      <button className="gen-generate" disabled={!canGenerate} onClick={generate}>{loading?<LoaderCircle size={20} className="gen-loading-icon"/>:<Sparkles size={20}/>} {loading?'Generating recipes...':'Generate recipes'}</button>
      {loading&&<button className="gen-cancel-request" onClick={cancel}>Cancel request</button>}
      <p className="gen-notice">{aiConfig.key?'Using '+(aiConfig.provider==='groq'?'Groq':'Google Gemini')+' with your API key.':<>Add an API key in <button className="gen-text-button" onClick={()=>setSettingsOpen(true)}>AI settings</button> to enable generation.</>}</p>
      {loading?<RecipeSkeleton/>:error?<RecipeError error={error} onRetry={generate} onSettings={()=>setSettingsOpen(true)} canGenerate={canGenerate}/>:<RecipeResults recipes={recipes}/>}
    </main>
  </>
}