import { resolveApiBaseUrl } from './api-config'

const baseUrl = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL, import.meta.env.PROD)
const messages = {
  400:'Check your ingredients and preferences and try again.',
  401:'Your API key is missing or invalid. Check AI settings.',
  403:'The provider denied access. Check your key and provider permissions.',
  413:'Your request is too large. Try fewer ingredients.',
  429:'Rate limit reached. Wait before trying again.',
  500:'The server encountered an error. Try again later.',
  502:'The AI provider returned an unusable response. Try again.',
  503:'Recipe generation is busy or temporarily unavailable. Please try again shortly.',
  504:'Recipe generation timed out. Try again.'
}
export async function generateRecipes({ingredients,preferences,provider,key,signal}) {
  const timeout = AbortSignal.timeout(60000)
  let response, body
  try {
    response = await fetch(baseUrl+'/api/recipes/generate',{
      method:'POST',headers:{'Content-Type':'application/json','X-AI-API-Key':key},
      body:JSON.stringify({ingredients,preferences,ai:{provider}}),
      signal:AbortSignal.any([signal,timeout]),redirect:'error',credentials:'omit'
    })
    body = await response.json().catch(()=>null)
  } catch {
    if(signal.aborted) throw new DOMException('Cancelled','AbortError')
    throw Object.assign(new Error(timeout.aborted?'Recipe generation timed out. Try again.':'Unable to connect to the backend. Check your connection and server.'),{status:timeout.aborted?504:0})
  }
  if(signal.aborted) throw new DOMException('Cancelled','AbortError')
  if(timeout.aborted) throw Object.assign(new Error(messages[504]),{status:504})
  if(!response.ok) throw Object.assign(new Error(messages[response.status]||'Recipe generation failed. Try again.'),{status:response.status})
  if(body?.success!==true || !Array.isArray(body?.data?.recipes)) throw Object.assign(new Error(messages[502]),{status:502})
  return body.data.recipes
}