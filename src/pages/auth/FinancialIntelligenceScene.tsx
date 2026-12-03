import { Activity, ArrowUpRight, CircleUserRound, Landmark } from 'lucide-react';

const FinancialIntelligenceScene = () => (
  <div className="intelligence-scene" aria-label="Connected financial accounts and transactions">
    <div className="scene-vignette" />
    <svg className="scene-circuitry" viewBox="0 0 820 570" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="circuitLine" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#35D6F5" stopOpacity=".05" />
          <stop offset=".48" stopColor="#2C9BFF" stopOpacity=".72" />
          <stop offset="1" stopColor="#35D6F5" stopOpacity=".12" />
        </linearGradient>
        <linearGradient id="cardFace" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#1B4E78" />
          <stop offset=".48" stopColor="#123250" />
          <stop offset="1" stopColor="#091B2C" />
        </linearGradient>
        <linearGradient id="cardEdge" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#41DFFF" stopOpacity=".88" />
          <stop offset=".48" stopColor="#228DCE" stopOpacity=".22" />
          <stop offset="1" stopColor="#74E7FF" stopOpacity=".8" />
        </linearGradient>
        <linearGradient id="cardSide" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#76DFF3" stopOpacity=".78" />
          <stop offset=".2" stopColor="#1B6688" />
          <stop offset="1" stopColor="#071522" />
        </linearGradient>
        <linearGradient id="cardReflection" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#9CF1FF" stopOpacity=".12" />
          <stop offset=".42" stopColor="#9CF1FF" stopOpacity=".025" />
          <stop offset="1" stopColor="#9CF1FF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="chipFill" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#DAF7F9" />
          <stop offset=".48" stopColor="#8EBFC8" />
          <stop offset="1" stopColor="#4A7D90" />
        </linearGradient>
        <radialGradient id="cardLight" cx="0" cy="0" r="1" gradientTransform="matrix(0 247 -391 0 360 112)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#169CE8" stopOpacity=".25" />
          <stop offset="1" stopColor="#169CE8" stopOpacity="0" />
        </radialGradient>
        <filter id="blueGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="cardShadow" x="-30%" y="-30%" width="160%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="20" />
          <feOffset dy="16" />
          <feComponentTransfer><feFuncA type="linear" slope=".55" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <pattern id="microGrid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" stroke="#55C7F4" strokeOpacity=".07" strokeWidth=".7" />
        </pattern>
      </defs>

      <path d="M0 94h100l24 24h82M0 112h70l18 18h56M0 430h130l28-28h77M820 102h-97l-29 29h-74M820 465h-104l-32-32h-71" stroke="url(#circuitLine)" strokeWidth="1.2" />
      <path className="traveling-pulse traveling-pulse--one" pathLength={100} d="M0 94h100l24 24h82" stroke="#62E6FF" strokeDasharray="4 96" strokeLinecap="round" />
      <path className="traveling-pulse traveling-pulse--two" pathLength={100} d="M820 465h-104l-32-32h-71" stroke="#62E6FF" strokeDasharray="4 96" strokeLinecap="round" />
      <path d="M31 180h121l34 34h80M12 388h73l34-34h71M807 196h-89l-30 30h-83M790 386h-119l-27-27h-61" stroke="url(#circuitLine)" strokeWidth=".9" />
      <path d="M92 68v75l27 27v45M163 494v-76l33-33M735 71v74l-30 30M756 500v-65l-35-35" stroke="url(#circuitLine)" strokeWidth="1" />
      <path d="M106 118h111m-44 285h77m386-276h-80m112 317h-84" stroke="#35D6F5" strokeOpacity=".35" strokeDasharray="2 7" />
      <circle cx="124" cy="118" r="3" fill="#35D6F5" filter="url(#blueGlow)" />
      <circle cx="195" cy="402" r="3" fill="#35D6F5" filter="url(#blueGlow)" />
      <circle cx="694" cy="131" r="3" fill="#35D6F5" filter="url(#blueGlow)" />
      <circle cx="680" cy="433" r="3" fill="#35D6F5" filter="url(#blueGlow)" />

      <g className="scene-orbit">
        <ellipse cx="410" cy="305" rx="340" ry="205" stroke="#36BDF1" strokeOpacity=".17" strokeDasharray="2 9" />
        <ellipse cx="410" cy="305" rx="286" ry="173" stroke="#36BDF1" strokeOpacity=".08" transform="rotate(-16 410 305)" />
      </g>
      <ellipse cx="413" cy="464" rx="235" ry="38" fill="#0B6DAB" fillOpacity=".13" filter="url(#blueGlow)" />

      <g className="scene-link scene-link--a" filter="url(#blueGlow)">
        <path d="M230 225C271 242 279 269 319 283M578 204C540 225 538 255 503 277M226 385C267 364 289 350 321 338M594 389C557 365 538 350 506 338" stroke="#35D6F5" strokeOpacity=".66" strokeWidth="1" strokeDasharray="3 7" />
      </g>
      <path className="traveling-pulse traveling-pulse--connection" pathLength={100} d="M230 225C271 242 279 269 319 283M578 204C540 225 538 255 503 277" stroke="#B5F8FF" strokeDasharray="3 97" strokeLinecap="round" />
      <g className="scene-link scene-link--b">
        <path d="M214 285C259 282 280 293 315 301M610 290C565 290 540 300 507 308" stroke="#82DDFB" strokeOpacity=".4" strokeWidth=".8" />
      </g>

      <g className="payment-card-float">
        <g filter="url(#cardShadow)" transform="translate(165 144) rotate(-8 245 142)">
          <rect x="1" y="7" width="488" height="284" rx="22" fill="#061522" stroke="url(#cardSide)" strokeWidth="2" />
          <path d="M20 284h450" stroke="#4FCDEB" strokeOpacity=".48" strokeWidth="1" />
          <path d="M17 279h458" stroke="#B5F5FF" strokeOpacity=".16" strokeWidth=".7" />
          <rect x=".7" y=".7" width="488.6" height="284.6" rx="22.3" fill="url(#cardFace)" stroke="url(#cardEdge)" strokeWidth="1.4" />
          <rect x="1" y="1" width="488" height="284" rx="22" fill="url(#cardLight)" />
          <rect x="1" y="1" width="488" height="284" rx="22" fill="url(#microGrid)" opacity=".55" />
          <path d="M22 1h445c12 0 22 10 22 22v31L1 153V23C1 11 11 1 22 1Z" fill="url(#cardReflection)" />
          <path d="M25 1h440" stroke="#C1F6FF" strokeOpacity=".72" strokeWidth="1.1" />
          <path d="M7 25c0-10 8-18 18-18h425" stroke="#74DDF5" strokeOpacity=".22" strokeWidth=".7" />
          <path d="M2 255h485" stroke="#56C8EF" strokeOpacity=".16" />
          <g transform="translate(34 49)">
            <rect x="-2" y="2" width="61" height="43" rx="8" fill="#081B28" fillOpacity=".6" />
            <rect width="57" height="42" rx="7" fill="url(#chipFill)" stroke="#E1FFFF" strokeOpacity=".78" />
            <path d="M2 2h53v38H2z" stroke="#E4FFFF" strokeOpacity=".44" strokeWidth=".7" />
            <path d="M19 1v40M38 1v40M1 14h55M1 28h55M19 14l19 14M38 14 19 28" stroke="#477B8A" strokeOpacity=".7" strokeWidth=".9" />
            <path d="M4 5h10M43 36h9" stroke="#F0FFFF" strokeOpacity=".62" strokeWidth=".8" strokeLinecap="round" />
          </g>
          <text x="34" y="130" fill="#E9F9FF" fillOpacity=".88" fontSize="10" fontFamily="Arial, sans-serif" letterSpacing="2.7">FINANCIAL INTELLIGENCE</text>
          <text x="34" y="157" fill="#E4F6FF" fillOpacity=".92" fontSize="18" fontFamily="Arial, sans-serif" letterSpacing="4">••••  ••••  ••••  4829</text>
          <text x="34" y="236" fill="#91B7CA" fontSize="9" fontFamily="Arial, sans-serif" letterSpacing="1.5">NETWORK ACCOUNT</text>
          <text x="34" y="254" fill="#E5F8FF" fontSize="12" fontFamily="Arial, sans-serif" letterSpacing="1">FINGUARD SIGNATURE</text>
          <g transform="translate(419 32)">
            <circle cx="17" cy="17" r="16" fill="#2FC7F2" fillOpacity=".2" />
            <path d="M17 7v20m-7-13h9a4 4 0 1 1 0 8h-9" stroke="#A4F1FF" strokeOpacity=".9" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <g transform="translate(398 208)" fill="none" stroke="#9BE8FF" strokeOpacity=".6">
            <circle cx="19" cy="19" r="15" /><circle cx="34" cy="19" r="15" />
          </g>
          <path d="M15 277h456" stroke="#35D6F5" strokeOpacity=".48" strokeWidth="1.2" />
        </g>
      </g>

      <g className="scene-node scene-node--left">
        <circle cx="139" cy="251" r="23" fill="#0B2032" stroke="#35D6F5" strokeOpacity=".4" />
        <circle cx="139" cy="251" r="16" fill="#123C57" fillOpacity=".65" />
        <path d="M131 250h16m-13-5v-3h10v3m-11 0v9m6-9v9m6-9v9m-12 3h12" stroke="#8DEAFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="node-pulse" cx="139" cy="251" r="29" stroke="#35D6F5" strokeOpacity=".32" />
      </g>
      <g className="scene-node scene-node--right">
        <circle cx="687" cy="250" r="23" fill="#0B2032" stroke="#35D6F5" strokeOpacity=".4" />
        <circle cx="687" cy="250" r="16" fill="#123C57" fillOpacity=".65" />
        <path d="M681 246h12v10h-12zM681 249h12m-9 4h3" stroke="#8DEAFF" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="node-pulse" cx="687" cy="250" r="29" stroke="#35D6F5" strokeOpacity=".32" />
      </g>
      <g className="scene-node scene-node--bottom">
        <circle cx="407" cy="480" r="18" fill="#0B2032" stroke="#35D6F5" strokeOpacity=".52" />
        <circle cx="407" cy="480" r="11" fill="#123C57" />
        <path d="M407 474v12m-4-9c0-2 8-2 8 0s-8 2-8 4 8 2 8 0" stroke="#A4F1FF" strokeWidth="1" strokeLinecap="round" />
        <circle className="node-pulse" cx="407" cy="480" r="24" stroke="#35D6F5" strokeOpacity=".25" />
      </g>
    </svg>

    <div className="scene-chip scene-chip--account">
      <span className="chip-icon"><Landmark size={15} /></span>
      <span><strong>Account cluster</strong><small>12 linked entities</small></span>
      <span className="chip-signal" />
    </div>
    <div className="scene-chip scene-chip--transaction">
      <span className="chip-icon"><ArrowUpRight size={15} /></span>
      <span><strong>Transaction</strong><small>$2,840.00 · just now</small></span>
      <span className="chip-signal" />
    </div>
    <div className="scene-chip scene-chip--profile">
      <span className="chip-icon"><CircleUserRound size={15} /></span>
      <span><strong>Verified profile</strong><small>Identity linked</small></span>
      <span className="chip-signal" />
    </div>
    <div className="scene-chip scene-chip--risk">
      <span className="risk-icon"><Activity size={14} /></span>
      <span><strong>Pattern match</strong><small>Behavioral signal detected</small></span>
    </div>

    <div className="scene-legend">
      <span><i className="legend-dot legend-dot--blue" /> ACCOUNTS</span>
      <span><i className="legend-dot legend-dot--cyan" /> TRANSACTIONS</span>
      <span><i className="legend-dot legend-dot--white" /> IDENTITIES</span>
    </div>

    <div className="scene-particle scene-particle--one" />
    <div className="scene-particle scene-particle--two" />
    <div className="scene-particle scene-particle--three" />
    <div className="scene-particle scene-particle--four" />
    <div className="scene-particle scene-particle--five" />
  </div>
);

export default FinancialIntelligenceScene;
