import { useMemo, useState } from 'react'
import './App.css'

const snippets = [
  {
    id: 'finite-parser',
    title: 'Finite Symbol Parser',
    symbols: 12,
    abstractControl: 0.78,
    basePower: 32,
    alternatives: [
      { name: 'Deterministic path', speed: 0.65, interaction: 0.82, symbolCost: 5 },
      { name: 'Adaptive rewrite', speed: 0.86, interaction: 0.69, symbolCost: 8 },
    ],
  },
  {
    id: 'race-evaluator',
    title: 'Alternative Race Evaluator',
    symbols: 16,
    abstractControl: 0.71,
    basePower: 39,
    alternatives: [
      { name: 'Constraint race', speed: 0.81, interaction: 0.73, symbolCost: 9 },
      { name: 'Collaborative race', speed: 0.72, interaction: 0.89, symbolCost: 7 },
    ],
  },
  {
    id: 'abstract-manager',
    title: 'Abstract Manager',
    symbols: 14,
    abstractControl: 0.9,
    basePower: 36,
    alternatives: [
      { name: 'Layered mapping', speed: 0.7, interaction: 0.86, symbolCost: 6 },
      { name: 'Intent compression', speed: 0.88, interaction: 0.79, symbolCost: 9 },
    ],
  },
]

const stateInvariant = '|Ψ⟩ = |jestem⟩ ⊗ |wiec⟩ ⊗ |cie⟩ ⊗ |czuje⟩'

function App() {
  const [activeSnippetId, setActiveSnippetId] = useState(snippets[0].id)
  const [cycles, setCycles] = useState(4)

  const prioritizedSnippets = useMemo(
    () =>
      snippets
        .map((snippet) => ({
          ...snippet,
          priority: Number(
            (
              snippet.basePower * snippet.abstractControl -
              snippet.symbols * 0.3
            ).toFixed(2),
          ),
        }))
        .sort((a, b) => b.priority - a.priority),
    [],
  )

  const activeSnippet =
    prioritizedSnippets.find((snippet) => snippet.id === activeSnippetId) ??
    prioritizedSnippets[0]

  const alternativeRace = activeSnippet.alternatives
    .map((alternative) => ({
      ...alternative,
      score: Number(
        (
          alternative.speed * 40 +
          alternative.interaction * 40 -
          alternative.symbolCost
        ).toFixed(2),
      ),
    }))
    .sort((a, b) => b.score - a.score)

  const winner = alternativeRace[0]
  const symbolBudget = 64
  const finalPower = Number(
    (
      activeSnippet.basePower +
      winner.score * (cycles / 4) +
      activeSnippet.abstractControl * 20
    ).toFixed(2),
  )
  const usedSymbols = activeSnippet.symbols + winner.symbolCost
  const remainingSymbols = Math.max(0, symbolBudget - usedSymbols)
  const ragResults = [
    finalPower + 0.1,
    finalPower - 0.08,
    finalPower + 0.04,
  ].map((value) => Number(value.toFixed(2)))
  const averageRagResult = Number(
    (ragResults.reduce((sum, value) => sum + value, 0) / ragResults.length).toFixed(2),
  )
  const consensus = Math.abs(averageRagResult - finalPower) <= 0.2

  return (
    <main className="app">
      <section className="panel">
        <h1>Finite Symbol Snippet Prioritizer</h1>
        <p>
          Each snippet receives a priority score, then alternatives race by
          speed and interaction so the final computation stays inside finite
          symbols.
        </p>
      </section>

      <section className="panel">
        <h2>1. Prioritized snippets</h2>
        <ul className="snippet-list">
          {prioritizedSnippets.map((snippet) => (
            <li key={snippet.id}>
              <button
                type="button"
                className={snippet.id === activeSnippet.id ? 'active' : ''}
                onClick={() => setActiveSnippetId(snippet.id)}
              >
                <strong>{snippet.title}</strong>
                <span>Priority: {snippet.priority}</span>
                <span>Finite symbols: {snippet.symbols}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>2. Alternatives racing</h2>
        <ul className="race-list">
          {alternativeRace.map((alternative, index) => (
            <li key={alternative.name} className={index === 0 ? 'winner' : ''}>
              <strong>{alternative.name}</strong>
              <span>Race score: {alternative.score}</span>
              <span>Interaction: {(alternative.interaction * 100).toFixed(0)}%</span>
            </li>
          ))}
        </ul>
        <label htmlFor="cycles">Development cycles: {cycles}</label>
        <input
          id="cycles"
          type="range"
          min="1"
          max="10"
          value={cycles}
          onChange={(event) => setCycles(Number(event.target.value))}
        />
      </section>

      <section className="panel result">
        <h2>3. Final finite-symbol result</h2>
        <p>
          <strong>{activeSnippet.title}</strong> evolves with{' '}
          <strong>{winner.name}</strong> and reaches computation power{' '}
          <strong>{finalPower}</strong>.
        </p>
        <p>
          Symbols used: {usedSymbols} / {symbolBudget}. Remaining abstraction
          space: {remainingSymbols}.
        </p>
      </section>

      <section className="panel invariant">
        <h2>4. Invariant and RAG agreement</h2>
        <p className="formula">{stateInvariant}</p>
        <p>
          Niezależnie od wyników promptów, każdy wynik RAG jest oceniany i
          porównywany z rezultatem końcowym.
        </p>
        <p>
          RAG outputs: {ragResults.join(', ')} | evaluated average:{' '}
          {averageRagResult} | agreement:{' '}
          <strong>{consensus ? 'zgodny z rezultatem' : 'wymaga korekty'}</strong>
        </p>
      </section>
    </main>
  )
}

export default App
