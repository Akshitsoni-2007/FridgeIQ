import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import GeneratorPage from './pages/GeneratorPage'
export default function App(){return <BrowserRouter><Routes><Route path="/" element={<LandingPage/>}/><Route path="/generator" element={<GeneratorPage/>}/><Route path="*" element={<main className="shell placeholder"><h1>Page not found</h1><Link className="cta" to="/">Back home</Link></main>}/></Routes></BrowserRouter>}