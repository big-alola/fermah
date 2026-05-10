'use client'

const steps = [
  {
    num: '01',
    title: 'You commit',
    body: 'Your browser generates a random secret. Only its cryptographic hash goes on-chain — your secret stays local.',
    tag: 'client-side',
  },
  {
    num: '02',
    title: 'Round closes',
    body: 'When the block target is reached, no more entries. The seed is derived from the block hash — unknown to anyone before closing.',
    tag: 'on-chain',
  },
  {
    num: '03',
    title: 'Fermah proves',
    body: 'A zkVM circuit runs off-chain: it derives the winner from seed + all commits, then produces a ZK proof that the computation was correct.',
    tag: 'fermah',
  },
  {
    num: '04',
    title: 'Contract pays out',
    body: 'The verifier contract checks the proof on-chain. If valid, prize transfers to the winner instantly. No operator can interfere.',
    tag: 'on-chain',
  },
]

const tagColors: Record<string, string> = {
  'client-side': 'border-purple-400/40 text-purple-300',
  'on-chain': 'border-acid/40 text-acid',
  'fermah': 'border-blue-400/40 text-blue-300',
}

export default function HowItWorks() {
  return (
    <section>
      <h2 className="font-display text-4xl text-white mb-8">How it works</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-mist">
        {steps.map(step => (
          <div key={step.num} className="bg-void p-8 hover:bg-ghost transition-colors duration-300 group">
            <div className="flex justify-between items-start mb-4">
              <span className="font-display text-5xl text-mist group-hover:text-acid/30 transition-colors duration-300">
                {step.num}
              </span>
              <span className={`text-xs font-mono px-2 py-0.5 border ${tagColors[step.tag]}`}>
                {step.tag}
              </span>
            </div>
            <h3 className="font-mono font-bold text-white text-sm mb-2 tracking-wide uppercase">
              {step.title}
            </h3>
            <p className="text-dim font-mono text-xs leading-relaxed">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
