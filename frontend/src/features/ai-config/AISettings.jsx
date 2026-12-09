import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, Settings, ShieldCheck, X } from 'lucide-react'
import './ai-settings.css'

export default function AISettings({config,onSave,onClose}) {
  const dialog = useRef(null)
  const [provider,setProvider] = useState(config.provider)
  const [key,setKey] = useState(config.key)
  const [visible,setVisible] = useState(false)
  useEffect(()=>{
    const node = dialog.current
    node.showModal()
    return ()=>{if(node.open) node.close()}
  },[])
  function save(event) {
    event.preventDefault()
    if(key.trim()) onSave({provider,key:key.trim()})
  }
  return <dialog ref={dialog} className="ai-dialog" aria-labelledby="ai-title" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget) onClose()}}>
    <form className="ai-form" onSubmit={save} autoComplete="off">
      <div className="ai-heading"><Settings size={22}/><h2 id="ai-title">AI settings</h2><button type="button" className="ai-icon" aria-label="Close settings" onClick={onClose}><X size={22}/></button></div>
      <p className="ai-muted">Choose the AI that powers your recipe recommendations.</p>
      <fieldset className="ai-providers"><legend>AI provider</legend>
        { [['groq','Groq','Fast AI inference'],['gemini','Google Gemini','Google’s generative AI']].map(([value,label,description])=><label className={'ai-provider'+(provider===value?' active':'')} key={value}><input type="radio" name="provider" value={value} checked={provider===value} onChange={()=>{setProvider(value);setKey('');setVisible(false)}}/><span><strong>{label}</strong><small>{description}</small></span></label>) }
      </fieldset>
      <label htmlFor="ai-key">API key</label>
      <div className="ai-key-row"><input id="ai-key" type={visible?'text':'password'} value={key} onChange={event=>setKey(event.target.value)} placeholder={provider==='groq'?'gsk_...':'Enter Gemini API key'} autoComplete="off" spellCheck={false} autoCapitalize="none" required/><button type="button" className="ai-icon" aria-label={visible?'Hide API key':'Show API key'} aria-pressed={visible} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>
      <p className="ai-muted">Don't have a key? <a href={provider==='groq'?'https://console.groq.com/keys':'https://aistudio.google.com/apikey'} target="_blank" rel="noopener noreferrer">Get an API key</a></p>
      <div className="ai-privacy"><ShieldCheck size={22}/><div><strong>Stored only in memory</strong><p>Your key is cleared on refresh or when leaving the generator. It will be sent to the backend when generating recipes, not saved in browser storage.</p></div></div>
      <p className="ai-muted">Key validity will be checked when a recipe request is made.</p>
      <div className="ai-actions">{config.key&&<button type="button" className="ai-remove" onClick={()=>onSave({provider,key:''})}>Remove key</button>}<button type="button" className="ai-cancel" onClick={onClose}>Cancel</button><button type="submit" className="ai-save" disabled={!key.trim()}>Save configuration</button></div>
    </form>
  </dialog>
}