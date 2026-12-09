import { AlertCircle } from 'lucide-react'
export default function RecipeError({error,onRetry,onSettings,canGenerate}){
  const auth=[401,403].includes(error.status)
  const retry=![400,401,403,413,429].includes(error.status)
  return <section className="recipe-error" role="alert"><AlertCircle size={24}/><div><h2>Couldn't generate recipes</h2><p>{error.message}</p>{auth?<button className="gen-settings" onClick={onSettings}>Open AI settings</button>:retry?<button className="gen-settings" disabled={!canGenerate} onClick={onRetry}>Try again</button>:null}</div></section>
}