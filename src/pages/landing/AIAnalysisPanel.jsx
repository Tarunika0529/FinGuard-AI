import { ArrowUpRight, Sparkles } from 'lucide-react';

function AIAnalysisPanel({ phase, reducedMotion }) {
  const visible = reducedMotion || phase >= 5;

  return (
    <article className={`fg-scan-panel fg-ai-panel ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
      <div className="fg-scan-panel-heading">
        <span className="fg-scan-panel-icon fg-ai-icon"><Sparkles size={13} /></span>
        <span>AI insights</span>
        <i className="fg-demo-pill">DEMO</i>
      </div>
      <div className="fg-ai-insight-title">Pattern worth reviewing</div>
      <p>Unusual transaction pattern across related activity.</p>
      <div className="fg-ai-panel-footer"><span><i /> Illustrative analysis · Analyst review</span><ArrowUpRight size={13} /></div>
    </article>
  );
}

export default AIAnalysisPanel;
