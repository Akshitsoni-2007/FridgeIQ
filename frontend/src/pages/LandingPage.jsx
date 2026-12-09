import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Carrot,
  CookingPot,
  Leaf,
  SlidersHorizontal,
  KeyRound,
  Sparkles,
} from "lucide-react";

const steps = [
  {
    icon: Carrot,
    title: "Start with what you have",
    text: "Add the ingredients sitting in your fridge or pantry.",
  },
  {
    icon: SlidersHorizontal,
    title: "Make it yours",
    text: "Choose your diet, spice level, meal and servings.",
  },
  {
    icon: CookingPot,
    title: "Cook something good",
    text: "Discover ranked Indian recipes with clear cooking instructions.",
  },
];
export function Brand() {
  return (
    <Link className="brand" to="/">
      <CookingPot size={27} aria-hidden="true" /> FridgeIQ<span>.</span>
    </Link>
  );
}
export function StartLink({ children = "Find my next meal" }) {
  return (
    <Link className="cta" to="/generator">
      {children}
      </Link>
  );
}
export default function LandingPage() {
  const reduced = useReducedMotion();
  const reveal = reduced
    ? {}
    : {
      initial: { opacity: 0, y: 24 },
      whileInView: { opacity: 1, y: 0 },
      viewport: { once: true, amount: 0.15 },
      transition: { duration: 0.65 },
    };
  return (
    <>
      <header className="nav shell">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <StartLink>Get started</StartLink>
        </nav>
      </header>
      <main id="main">
        <section className="hero shell">
          <motion.div className="hero-copy" {...reveal}>
            <h1>
              Great meals begin
              <br />
              <em>with what you have.</em>
            </h1>
            <p className="intro">
              A little inspiration for your everyday Indian kitchen. Turn the
              ingredients you already have into something delicious.
            </p>
            <StartLink />
            <p className="fine">No account required · Bring your own AI key</p>
          </motion.div>
          <div className="hero-art">
            <img
              src="/Dish.png"
              alt="Illustration of an Indian meal with rice, dal, vegetables and spices"
              width="1200"
              height="650"
              fetchPriority="high"
            />
            
          </div>
        </section>
        <motion.section className="story shell" {...reveal}>
          <p className="eyebrow">THE EVERYDAY QUESTION</p>
          <h2>
            A full fridge.
            <br />
            <em>Nothing to cook?</em>
          </h2>
          <p>
            FridgeIQ finds possibilities in the ingredients you already own.
            Spend less time deciding what to make and more time enjoying it.
          </p>
        </motion.section>
        <section className="section shell" id="how">
          <motion.div {...reveal}>
            <p className="eyebrow">SIMPLE BY DESIGN</p>
            <h2>From fridge to plate.</h2>
          </motion.div>
          <div className="steps">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <motion.article key={title} {...reveal}>
                <span className="step-number">0{i + 1}</span>
                <Icon size={32} strokeWidth={1.4} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.article>
            ))}
          </div>
        </section>
        <section className="feature-band" id="features">
          <div className="shell feature-layout">
            <motion.div {...reveal}>
              <p className="eyebrow">BUILT FOR YOUR KITCHEN</p>
              <h2>
                Your ingredients.
                <br />
                <em>Your rules.</em>
              </h2>
              <p>
                Practical Indian recipes, ranked by how well they match what you
                have.
              </p>
              <div className="feature-list">
                <span>
                  <Leaf /> Make the most of your ingredients
                </span>
                <span>
                  <SlidersHorizontal /> Personalize every meal
                </span>
                <span>
                  <Sparkles /> Discover substitutions and missing items
                </span>
              </div>
              <StartLink>Explore the generator</StartLink>
            </motion.div>
            <motion.div className="preview" {...reveal}>
              <p className="eyebrow">ILLUSTRATIVE RECIPE PREVIEW</p>
              <h3>Paneer Bhurji</h3>
              <div className="match">
                100% <small>ingredient match</small>
              </div>
              <div className="meter" />
              <p>20 min · Easy · 2 servings</p>
              <div className="chips">
                {["Paneer", "Onion", "Tomato"].map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
              <p className="fine">
                Example only. Actual recipes are generated from your inputs.
              </p>
            </motion.div>
          </div>
        </section>
        <motion.section className="section shell key-section" {...reveal}>
          <KeyRound size={34} strokeWidth={1.4} />
          <div>
            <p className="eyebrow">YOUR AI, YOUR CHOICE</p>
            <h2>Bring your own key.</h2>
            <p>
              Use your own Gemini or Groq API key. No FridgeIQ account is
              required. Your provider's usage limits and charges may apply.
            </p>
          </div>
        </motion.section>
        <section className="closing">
          <div className="shell">
            <p className="eyebrow">READY WHEN YOU ARE</p>
            <h2>
              Let's make something
              <br />
              <em>delicious.</em>
            </h2>
            <StartLink />
          </div>
        </section>
      </main>
      <footer className="shell footer">
        <Brand />
        <p>Made for everyday Indian cooking.</p>
        <a href="#main">Back to top ↑</a>
      </footer>
    </>
  );
}
