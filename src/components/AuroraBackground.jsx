import './AuroraBackground.css'

export default function AuroraBackground() {
  return (
    <div className="aurora-root" aria-hidden="true">
      <div className="aurora-glow aurora-glow-cyan" />
      <div className="aurora-glow aurora-glow-violet" />
      <div className="aurora-glow aurora-glow-blue" />
      <div className="aurora-grain" />
    </div>
  )
}
