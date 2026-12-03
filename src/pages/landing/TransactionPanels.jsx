import { Activity, CircleDollarSign, CreditCard, Fingerprint } from 'lucide-react';

function TransactionPanels({ phase, reducedMotion }) {
  const visible = reducedMotion || phase >= 3;
  const warning = reducedMotion || phase >= 4;

  return (
    <>
      <article className={`fg-scan-panel fg-transaction-panel ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
        <div className="fg-scan-panel-heading"><span className="fg-scan-panel-icon"><CreditCard size={13} /></span><span>Transaction analysis</span><i className="fg-demo-pill">DEMO</i></div>
        <div className="fg-scan-row"><span>Transaction ID</span><strong>TXN-•••-7842</strong></div>
        <div className="fg-scan-row"><span>Amount</span><strong>$2,840.00</strong></div>
        <div className="fg-scan-row"><span>Status</span><strong className={warning ? 'fg-status-review' : 'fg-status-scan'}><i />{warning ? 'Review suggested' : 'Scanning'}</strong></div>
      </article>

      <article className={`fg-scan-panel fg-risk-panel ${warning ? 'is-visible' : ''} ${phase >= 4 && !reducedMotion ? 'is-warning' : ''}`} aria-hidden={!warning}>
        <div className="fg-scan-panel-heading"><span className="fg-scan-panel-icon fg-warning-icon"><Activity size={13} /></span><span>Risk assessment</span><i className="fg-demo-pill">DEMO</i></div>
        <div className="fg-risk-score"><strong>78</strong><span>/ 100</span><i>Illustrative</i></div>
        <div className="fg-risk-meter"><span /></div>
        <div className="fg-risk-classification"><span className="fg-warning-dot" /> Elevated review</div>
      </article>

      <div className={`fg-scanner-entity fg-entity-account ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
        <span><Fingerprint size={13} /></span>
        <span>ENTITY MATCH<small>Account context</small></span>
      </div>
      <div className={`fg-scanner-entity fg-entity-amount ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
        <span><CircleDollarSign size={13} /></span>
        <span>PAYMENT SIGNAL<small>Amount pattern</small></span>
      </div>
    </>
  );
}

export default TransactionPanels;
