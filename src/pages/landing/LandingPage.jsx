import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Brain,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Database,
  Fingerprint,
  Landmark,
  Menu,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Workflow,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const FinancialScanner = lazy(() => import('./FinancialScanner'));

const navigation = [
  { label: 'Platform', href: '#platform' },
  { label: 'How it works', href: '#workflow' },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Technology', href: '#technology' },
  { label: 'About', href: '#about' },
];

const capabilities = [
  {
    icon: Activity,
    number: '01',
    title: 'See risk in real time',
    description:
      'Bring transaction signals together as they happen, so emerging patterns are easier to spot and act on.',
    accent: 'blue',
  },
  {
    icon: Network,
    number: '02',
    title: 'Connect the dots',
    description:
      'Explore relationships across accounts, devices, payments and activity in one connected view.',
    accent: 'cyan',
  },
  {
    icon: Brain,
    number: '03',
    title: 'Make decisions clearer',
    description:
      'Use explainable intelligence to give analysts useful context—not another score without a story.',
    accent: 'violet',
  },
  {
    icon: Search,
    number: '04',
    title: 'Investigate with context',
    description:
      'Move from an alert to the connected entities and events that help explain what may be happening.',
    accent: 'green',
  },
];

const workflow = [
  {
    step: '01',
    title: 'Bring signals together',
    text: 'Unify the financial events and entity context your teams need to assess risk.',
    icon: Database,
  },
  {
    step: '02',
    title: 'Connect related activity',
    text: 'Build a relationship view across accounts, transactions, devices and customers.',
    icon: Network,
  },
  {
    step: '03',
    title: 'Surface meaningful patterns',
    text: 'Use intelligence to help highlight activity and relationships worth a closer look.',
    icon: Sparkles,
  },
  {
    step: '04',
    title: 'Investigate and decide',
    text: 'Give analysts a clearer path from signal to evidence-informed action.',
    icon: ShieldCheck,
  },
];

const solutions = [
  {
    icon: CreditCard,
    title: 'Payment fraud',
    text: 'Understand transaction context and connected activity as payments move through your ecosystem.',
  },
  {
    icon: CircleDollarSign,
    title: 'Account abuse',
    text: 'Spot relationships and behavior that can be difficult to see one account at a time.',
  },
  {
    icon: Fingerprint,
    title: 'Identity risk',
    text: 'Bring customer, device and account signals together for a more complete risk picture.',
  },
  {
    icon: Landmark,
    title: 'Financial crime',
    text: 'Give investigation teams connected context to help assess suspicious financial activity.',
  },
];

const technologies = [
  { name: 'Graph intelligence', detail: 'Relationship context', icon: Network },
  { name: 'Machine learning', detail: 'Pattern discovery', icon: Brain },
  { name: 'Streaming signals', detail: 'Timely event context', icon: Activity },
  { name: 'Entity resolution', detail: 'Connected identities', icon: Fingerprint },
  { name: 'Investigation tools', detail: 'Analyst workflows', icon: Search },
  { name: 'Data foundations', detail: 'Flexible integrations', icon: Database },
];

function NetworkIllustration() {
  const nodes = [
    { className: 'node-core', label: 'Transaction', value: '$2,480.00', icon: CircleDollarSign },
    { className: 'node-account', label: 'Account', value: 'AC •••• 4821', icon: Landmark },
    { className: 'node-customer', label: 'Customer', value: 'Profile linked', icon: Fingerprint },
    { className: 'node-card', label: 'Payment card', value: 'Card •••• 0194', icon: CreditCard },
    { className: 'node-device', label: 'Device', value: 'Known device', icon: Smartphone },
  ];

  return (
    <div className="fg-graph-visual" aria-label="Illustrative connected financial entities">
      <div className="fg-graph-topline">
        <span><span className="fg-status-dot" /> Relationship view</span>
        <span>Illustrative data</span>
      </div>
      <svg className="fg-graph-lines" viewBox="0 0 760 430" role="presentation">
        <defs>
          <linearGradient id="fg-line-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#078bff" stopOpacity=".08" />
            <stop offset="55%" stopColor="#35d6f5" stopOpacity=".8" />
            <stop offset="100%" stopColor="#078bff" stopOpacity=".12" />
          </linearGradient>
          <filter id="fg-line-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path d="M380 214 154 105M380 214 610 104M380 214 147 326M380 214 611 329M154 105 147 326M610 104 611 329" />
        <path className="fg-graph-pulse-line" d="M154 105 380 214 611 329" />
        <path className="fg-graph-pulse-line delay-one" d="M610 104 380 214 147 326" />
      </svg>
      {nodes.map(({ className, label, value, icon: Icon }) => (
        <div className={`fg-graph-node ${className}`} key={label}>
          <span className="fg-graph-node-icon"><Icon size={17} strokeWidth={1.7} /></span>
          <span className="fg-graph-node-copy">
            <span className="fg-graph-node-label">{label}</span>
            <span className="fg-graph-node-value">{value}</span>
          </span>
        </div>
      ))}
      <div className="fg-graph-caption"><span className="fg-graph-caption-dot" /> Connected signals <span className="fg-graph-caption-separator">·</span> 4 related entities</div>
    </div>
  );
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('platform');

  useEffect(() => {
    document.body.classList.add('landing-effects-ready');
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-28% 0px -62% 0px' },
    );
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll('.fg-section[id]').forEach((section) => sectionObserver.observe(section));
    document.querySelectorAll('.fg-reveal').forEach((element) => revealObserver.observe(element));

    return () => {
      document.body.classList.remove('landing-effects-ready');
      sectionObserver.disconnect();
      revealObserver.disconnect();
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="finguard-home">
      <header className="fg-header">
        <div className="fg-header-inner">
          <a className="fg-brand" href="#home" aria-label="FinGuard AI home" onClick={closeMenu}>
            <span className="fg-brand-mark"><Network size={20} strokeWidth={2} /></span>
            <span>FinGuard <strong>AI</strong></span>
          </a>
          <button
            type="button"
            className="fg-menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`fg-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
            {navigation.map(({ label, href }) => {
              const section = href.slice(1);
              return (
                <a
                  className={activeSection === section ? 'is-active' : ''}
                  href={href}
                  key={label}
                  onClick={closeMenu}
                >
                  {label}
                </a>
              );
            })}
            <Link className="fg-nav-login" to="/login" onClick={closeMenu}>Log in</Link>
            <Link className="fg-button fg-button-small" to="/signup" onClick={closeMenu}>
              Get started <ArrowUpRight size={15} />
            </Link>
          </nav>
        </div>
      </header>

      <section className="fg-hero" id="home">
        <div className="fg-hero-grid" />
        <div className="fg-hero-glow fg-hero-glow-one" />
        <div className="fg-hero-glow fg-hero-glow-two" />
        <div className="fg-container fg-hero-content">
          <div className="fg-hero-copy">
            <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> FINANCIAL INTELLIGENCE, CONNECTED</div>
            <h1>See the whole<br /><span>financial picture.</span></h1>
            <p className="fg-hero-description">
              Detect the signals. Connect the relationships. Give your team the context to investigate financial risk with confidence.
            </p>
            <div className="fg-hero-actions">
              <Link className="fg-button" to="/login">Explore FinGuard AI <ArrowRight size={17} /></Link>
              <a className="fg-text-link" href="#platform">Discover the platform <ChevronRight size={16} /></a>
            </div>
            <div className="fg-hero-proof">
              <span className="fg-proof-icon"><ShieldCheck size={17} /></span>
              <span>Built for clearer financial risk decisions</span>
            </div>
          </div>
          <div className="fg-hero-artwork">
            <Suspense fallback={<div className="fg-scanner-loading" aria-label="Loading financial scanner illustration" />}>
              <FinancialScanner />
            </Suspense>
          </div>
        </div>
        <div className="fg-hero-bottomline"><span>INTELLIGENCE THAT CONNECTS THE DOTS</span><span>SCROLL TO EXPLORE <span className="fg-scroll-mark">↓</span></span></div>
      </section>

      <section className="fg-section fg-platform-section" id="platform">
        <div className="fg-container">
          <div className="fg-section-heading fg-reveal">
            <div>
              <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> THE PLATFORM</div>
              <h2>One connected view.<br /><span>More meaningful decisions.</span></h2>
            </div>
            <p>FinGuard AI brings financial signals and entity relationships into focus—so teams can understand what matters and investigate with context.</p>
          </div>
          <div className="fg-capability-grid">
            {capabilities.map(({ icon: Icon, number, title, description, accent }, index) => (
              <article className={`fg-capability-card fg-reveal accent-${accent}`} key={number} style={{ '--reveal-order': index }}>
                <div className="fg-capability-top"><span className="fg-capability-icon"><Icon size={20} strokeWidth={1.7} /></span><span className="fg-card-number">{number}</span></div>
                <h3>{title}</h3>
                <p>{description}</p>
                <a href="#workflow" className="fg-card-link" aria-label={`Learn how FinGuard ${title.toLowerCase()}`}><ArrowUpRight size={17} /></a>
              </article>
            ))}
          </div>
          <div className="fg-platform-footnote"><span className="fg-status-dot" /> Signals in context <i /> Relationships made visible <i /> Investigations with a clearer story</div>
        </div>
      </section>

      <section className="fg-section fg-workflow-section" id="workflow">
        <div className="fg-container">
          <div className="fg-section-heading fg-section-heading-centered fg-reveal">
            <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> FROM SIGNAL TO UNDERSTANDING</div>
            <h2>A clearer path through<br /><span>complex financial activity.</span></h2>
            <p>Bring together the context teams need, then follow connected signals through an intuitive investigation flow.</p>
          </div>
          <div className="fg-workflow-grid">
            <div className="fg-workflow-track" />
            {workflow.map(({ step, title, text, icon: Icon }, index) => (
              <article className="fg-workflow-step fg-reveal" key={step} style={{ '--reveal-order': index }}>
                <div className="fg-step-icon"><Icon size={21} strokeWidth={1.7} /><span>{step}</span></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fg-section fg-graph-section" id="intelligence">
        <div className="fg-container fg-graph-layout">
          <div className="fg-graph-copy fg-reveal">
            <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> RELATIONSHIP INTELLIGENCE</div>
            <h2>Fraud rarely happens<br /><span>in isolation.</span></h2>
            <p>See beyond a single event. FinGuard AI helps bring accounts, transactions and related entities into one connected financial picture—giving investigators more context to explore.</p>
            <ul className="fg-check-list">
              <li><span><Network size={15} /></span> Reveal connections across financial entities</li>
              <li><span><Search size={15} /></span> Explore relationships around an event</li>
              <li><span><Brain size={15} /></span> Keep the reasoning visible to your team</li>
            </ul>
            <a className="fg-text-link" href="#technology">Explore the intelligence layer <ArrowRight size={16} /></a>
          </div>
          <div className="fg-graph-wrap fg-reveal"><NetworkIllustration /></div>
        </div>
      </section>

      <section className="fg-section fg-model-section" id="models">
        <div className="fg-container">
          <div className="fg-section-heading fg-reveal">
            <div>
              <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> INTELLIGENCE WITH CONTEXT</div>
              <h2>Signals are useful.<br /><span>Explanations are better.</span></h2>
            </div>
            <p>Support faster, more informed review with intelligence designed to make patterns easier to understand—not harder to trust.</p>
          </div>
          <div className="fg-model-grid">
            <article className="fg-model-card fg-reveal">
              <div className="fg-model-card-head"><span className="fg-model-icon"><Brain size={19} /></span><span className="fg-model-tag">MACHINE LEARNING</span></div>
              <h3>Discover patterns across activity</h3>
              <p>Machine-learning capabilities can help teams prioritize unusual signals and focus their attention where context matters.</p>
              <div className="fg-signal-bars" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
              <span className="fg-illustrative-note">Illustrative visualization · Not live customer data</span>
            </article>
            <article className="fg-model-card fg-model-card-cyan fg-reveal">
              <div className="fg-model-card-head"><span className="fg-model-icon"><Sparkles size={19} /></span><span className="fg-model-tag">AI-ASSISTED INSIGHT</span></div>
              <h3>Make investigation context easier to use</h3>
              <p>AI-assisted experiences can help organize relevant signals and explain connections for analyst review.</p>
              <div className="fg-insight-sample"><span className="fg-insight-spark"><Sparkles size={14} /></span><span className="fg-insight-text">Related activity found across connected entities<span className="fg-insight-sub">Review linked transactions and account context</span></span><ChevronRight size={17} /></div>
              <span className="fg-illustrative-note">Illustrative interface concept · Subject to analyst review</span>
            </article>
          </div>
        </div>
      </section>

      <section className="fg-section fg-solutions-section" id="solutions">
        <div className="fg-container">
          <div className="fg-section-heading fg-reveal">
            <div>
              <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> BUILT FOR FINANCIAL RISK TEAMS</div>
              <h2>Different challenges.<br /><span>A connected perspective.</span></h2>
            </div>
            <p>Bring a consistent, relationship-aware view to the financial activities your teams work to understand.</p>
          </div>
          <div className="fg-solutions-grid">
            {solutions.map(({ icon: Icon, title, text }, index) => (
              <article className="fg-solution-card fg-reveal" key={title} style={{ '--reveal-order': index }}>
                <span className="fg-solution-icon"><Icon size={20} strokeWidth={1.7} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="fg-solution-arrow"><ArrowUpRight size={17} /></span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fg-section fg-technology-section" id="technology">
        <div className="fg-container">
          <div className="fg-section-heading fg-reveal">
            <div>
              <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> THE INTELLIGENCE LAYER</div>
              <h2>Purposeful technology.<br /><span>Designed to work together.</span></h2>
            </div>
            <p>A connected foundation for making financial activity easier to explore, understand and investigate.</p>
          </div>
          <div className="fg-tech-grid">
            {technologies.map(({ name, detail, icon: Icon }, index) => (
              <div className="fg-tech-item fg-reveal" key={name} style={{ '--reveal-order': index }}>
                <span className="fg-tech-icon"><Icon size={19} strokeWidth={1.7} /></span>
                <span><strong>{name}</strong><small>{detail}</small></span>
                <span className="fg-tech-check">+</span>
              </div>
            ))}
          </div>
          <div className="fg-tech-note"><span className="fg-status-dot" /> Designed to complement your existing financial data landscape</div>
        </div>
      </section>

      <section className="fg-section fg-about-section" id="about">
        <div className="fg-container fg-about-layout">
          <div className="fg-about-mark fg-reveal"><span><Network size={39} strokeWidth={1.35} /></span><i className="fg-about-orbit orbit-a" /><i className="fg-about-orbit orbit-b" /></div>
          <div className="fg-about-copy fg-reveal">
            <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> ABOUT FINGUARD AI</div>
            <h2>Clarity for a more<br /><span>connected financial world.</span></h2>
            <p>FinGuard AI is built around a simple idea: financial risk becomes easier to investigate when the relationships behind the activity are visible. We bring connected data and intelligent analysis together to help teams see more of the picture.</p>
            <a className="fg-text-link" href="#home">Back to the beginning <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

      <section className="fg-cta-section">
        <div className="fg-cta-grid" />
        <div className="fg-container fg-cta-content fg-reveal">
          <div className="fg-eyebrow"><span className="fg-eyebrow-line" /> YOUR NEXT CLEARER VIEW STARTS HERE</div>
          <h2>Bring the whole picture<br /><span>into focus.</span></h2>
          <p>See how connected financial intelligence can support your team.</p>
          <Link className="fg-button fg-button-light" to="/login">Explore FinGuard AI <ArrowRight size={17} /></Link>
        </div>
      </section>

      <footer className="fg-footer">
        <div className="fg-container">
          <div className="fg-footer-top">
            <div className="fg-footer-brand-wrap">
              <a className="fg-brand" href="#home">
                <span className="fg-brand-mark"><Network size={20} strokeWidth={2} /></span>
                <span>FinGuard <strong>AI</strong></span>
              </a>
              <p>Detect. Investigate. Explain.</p>
            </div>
            <div className="fg-footer-links">
              <div><span>EXPLORE</span><a href="#platform">Platform</a><a href="#workflow">How it works</a><a href="#solutions">Solutions</a></div>
              <div><span>DISCOVER</span><a href="#technology">Technology</a><a href="#about">About FinGuard</a><Link to="/login">Log in</Link></div>
            </div>
            <a className="fg-back-top" href="#home">Back to top <ArrowUpRight size={15} /></a>
          </div>
          <div className="fg-footer-bottom">
            <span>© {new Date().getFullYear()} FinGuard AI. All rights reserved.</span>
            <span>Intelligent financial protection.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
