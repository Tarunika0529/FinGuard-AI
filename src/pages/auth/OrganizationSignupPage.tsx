import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import apiClient, { extractApiError } from '../../services/api/client';
import FinancialIntelligenceScene from './FinancialIntelligenceScene';
import './LoginPage.css';
import './OrganizationSignupPage.css';

type OrganizationForm = {
  organizationName: string;
  officialEmail: string;
  analystCount: string;
  phoneCountryCode: string;
  phoneNumber: string;
  alternateEmail: string;
  registrationType: string;
  registrationNumber: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
};

type FormField = keyof OrganizationForm;
type FormErrors = Partial<Record<FormField | 'declaration', string>>;

const initialForm: OrganizationForm = {
  organizationName: '',
  officialEmail: '',
  analystCount: '',
  phoneCountryCode: '+1',
  phoneNumber: '',
  alternateEmail: '',
  registrationType: '',
  registrationNumber: '',
  address: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const registrationTypes = [
  'Private Limited Company',
  'Public Limited Company',
  'Limited Liability Partnership (LLP)',
  'Partnership Firm',
  'Sole Proprietorship',
  'Government Organization',
  'Other',
];

const countries = [
  'Australia',
  'Brazil',
  'Canada',
  'China',
  'France',
  'Germany',
  'India',
  'Indonesia',
  'Ireland',
  'Italy',
  'Japan',
  'Malaysia',
  'Mexico',
  'Netherlands',
  'New Zealand',
  'Nigeria',
  'Philippines',
  'Singapore',
  'South Africa',
  'South Korea',
  'Spain',
  'Sri Lanka',
  'Sweden',
  'Switzerland',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
];

const phoneCodes = [
  { country: 'US', code: '+1' },
  { country: 'GB', code: '+44' },
  { country: 'IN', code: '+91' },
  { country: 'AU', code: '+61' },
  { country: 'CA', code: '+1' },
  { country: 'AE', code: '+971' },
  { country: 'SG', code: '+65' },
  { country: 'ZA', code: '+27' },
  { country: 'NZ', code: '+64' },
];

const OrganizationSignupPage = () => {
  const [form, setForm] = useState<OrganizationForm>(initialForm);
  const [step, setStep] = useState<1 | 2>(1);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [errors, setErrors] = useState<FormErrors>({});
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [registeredOrgId, setRegisteredOrgId] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [statusLookupOpen, setStatusLookupOpen] = useState(false);
  const [lookupInput, setLookupInput] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    organization_id: string;
    organization_name: string;
    status: string;
    rejection_reason?: string;
    info_request_message?: string;
    created_at: string;
  } | null>(null);

  const updateField = (field: FormField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validateStepOne = () => {
    const nextErrors: FormErrors = {};
    if (!form.organizationName.trim()) {
      nextErrors.organizationName = 'Enter your registered organization name.';
    }
    if (!emailPattern.test(form.officialEmail.trim())) {
      nextErrors.officialEmail = 'Enter a valid official email address.';
    }
    if (!/^[1-9]\d*$/.test(form.analystCount)) {
      nextErrors.analystCount = 'Enter a positive whole number of analysts.';
    }
    const phoneDigits = form.phoneNumber.replace(/\D/g, '');
    if (!/^[\d\s().-]+$/.test(form.phoneNumber) || phoneDigits.length < 7 || phoneDigits.length > 15) {
      nextErrors.phoneNumber = 'Enter a valid phone number with 7 to 15 digits.';
    }
    if (form.alternateEmail.trim() && !emailPattern.test(form.alternateEmail.trim())) {
      nextErrors.alternateEmail = 'Enter a valid alternate email address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStepTwo = () => {
    const nextErrors: FormErrors = {};
    if (!form.registrationType) nextErrors.registrationType = 'Select an organization registration type.';
    if (!form.registrationNumber.trim()) nextErrors.registrationNumber = 'Enter the registration or incorporation number.';
    if (!form.address.trim()) nextErrors.address = 'Enter the registered business address.';
    if (!form.city.trim()) nextErrors.city = 'Enter the city.';
    if (!form.state.trim()) nextErrors.state = 'Enter the state or region.';
    if (!form.country) nextErrors.country = 'Select the organization’s country.';
    if (!form.postalCode.trim()) nextErrors.postalCode = 'Enter the postal or ZIP code.';
    if (!declarationAccepted) nextErrors.declaration = 'Accept the declaration and platform terms to continue.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateStepOne()) return;
    setDirection('forward');
    setStep(2);
  };

  const handleBack = () => {
    setDirection('backward');
    setErrors({});
    setStep(1);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading || !validateStepTwo()) return;

    setSubmitError('');
    setLoading(true);
    try {
      const { data } = await apiClient.post<{ organization_id: string }>('/api/auth/register-organization', {
        organization_name: form.organizationName.trim(),
        official_email: form.officialEmail.trim(),
        requested_analysts: Number(form.analystCount),
        phone: `${form.phoneCountryCode} ${form.phoneNumber.trim()}`,
        alternate_email: form.alternateEmail.trim(),
        organization_type: form.registrationType,
        registration_number: form.registrationNumber.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country,
        postal_code: form.postalCode.trim(),
      });
      setRegisteredOrgId(data.organization_id);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(extractApiError(err, 'Unable to submit organization registration. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusLookup = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!lookupInput.trim()) return;
    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);
    try {
      const { data } = await apiClient.get('/api/auth/organization-status', {
        params: { identifier: lookupInput.trim() },
      });
      setLookupResult(data);
    } catch (err) {
      setLookupError(extractApiError(err, 'No matching organization registration found.'));
    } finally {
      setLookupLoading(false);
    }
  };

  const fieldError = (field: FormField) => errors[field] && (
    <p className="field-error" id={`${field}-error`} role="alert">{errors[field]}</p>
  );

  const errorProps = (field: FormField) => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  });

  return (
    <main className="login-page organization-signup">
      <div className="login-orbit login-orbit--one" aria-hidden="true" />
      <div className="login-orbit login-orbit--two" aria-hidden="true" />

      <section className="login-shell" aria-label="FinGuard AI organization registration">
        <div className="login-visual">
          <div className="visual-topline">
            <Link to="/" className="brand-lockup" aria-label="FinGuard AI home">
              <span className="brand-mark"><ShieldCheck size={20} strokeWidth={2.2} /></span>
              <span className="brand-copy">
                <span className="brand-name">FinGuard<span>AI</span></span>
                <span className="brand-tagline">Detect. Investigate. Explain.</span>
              </span>
            </Link>
            <span className="visual-status"><span /> INTELLIGENCE NETWORK ACTIVE</span>
          </div>

          <div className="visual-copy">
            <span className="eyebrow"><span className="eyebrow-line" /> FINANCIAL INTELLIGENCE, CONNECTED</span>
            <h1>See the whole<br /><span>financial picture.</span></h1>
            <p>Every transaction tells a story. Follow the signals, connect the entities, find what others miss.</p>
          </div>

          <FinancialIntelligenceScene />

          <div className="visual-bottomline">
            <div className="network-live"><span className="live-dot" /> LIVE NETWORK ANALYSIS</div>
            <div className="visual-caption">TRUST, BUILT ON CONTEXT <span>—</span> 01 / 04</div>
          </div>
        </div>

        <div className="login-panel">
          <div className="mobile-brand">
            <span className="brand-mark"><ShieldCheck size={19} strokeWidth={2.2} /></span>
            <span className="brand-copy">
              <span className="brand-name">FinGuard<span>AI</span></span>
              <span className="brand-tagline">Detect. Investigate. Explain.</span>
            </span>
          </div>

          <div className="login-content organization-content">
            {submitted ? (
              <section className="organization-success" aria-labelledby="registration-success-heading" role="status">
                <span className="organization-success-icon"><CheckCircle2 size={29} strokeWidth={1.8} /></span>
                <div className="login-kicker"><span className="kicker-spark">✳</span> REQUEST RECEIVED</div>
                <h2 id="registration-success-heading">Registration Submitted Successfully<span>!</span></h2>
                <p className="organization-success-message">
                  Your organization registration request has been submitted successfully. Our platform administrator will review your details. Once approved, your organization will receive its Admin login credentials and the requested Fraud Analyst accounts.
                </p>
                <div className="organization-status-card">
                  <div><CheckCircle2 size={17} /><span>Organization ID: <strong>{registeredOrgId || 'Assigned'}</strong></span></div>
                  <div><span className="pending-status-dot" /><span>Status: <strong>PENDING Admin Approval</strong></span></div>
                </div>
                <p className="organization-success-note">
                  Your registration has been saved and queued for review under FinGuard Admin Access Management.
                </p>
                <Link to="/login" className="login-submit organization-login-button">
                  <span>Back to Login</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </section>
            ) : (
              <>
                <div className="login-intro organization-intro">
                  <div className="login-kicker"><span className="kicker-spark">✳</span> ORGANIZATION REGISTRATION</div>
                  <h2>Register Your Organization</h2>
                  <p>Join FinGuard AI to strengthen your organization's financial fraud detection and investigation capabilities.</p>
                </div>

                <div className="organization-steps" aria-label={`Step ${step} of 2`}>
                  <div className={`organization-step${step === 1 ? ' is-active' : ' is-complete'}`} aria-current={step === 1 ? 'step' : undefined}>
                    <span className="organization-step-number">{step === 2 ? <CheckCircle2 size={16} /> : '1'}</span>
                    <span className="organization-step-label">Organization Information</span>
                  </div>
                  <span className={`organization-step-connector${step === 2 ? ' is-complete' : ''}`} aria-hidden="true" />
                  <div className={`organization-step${step === 2 ? ' is-active' : ''}`} aria-current={step === 2 ? 'step' : undefined}>
                    <span className="organization-step-number">2</span>
                    <span className="organization-step-label">Contact &amp; Registration Details</span>
                  </div>
                </div>

                <form
                  className={`login-form organization-form organization-form--${direction}`}
                  onSubmit={handleSubmit}
                  noValidate
                  key={step}
                  aria-label={step === 1 ? 'Organization information' : 'Contact and registration details'}
                >
                  {step === 1 ? (
                    <>
                      <div className="form-field">
                        <label htmlFor="organizationName">Organization / Company Name</label>
                        <div className={`input-shell${errors.organizationName ? ' input-shell--error' : ''}`}>
                          <Building2 className="input-icon" size={18} aria-hidden="true" />
                          <input
                            id="organizationName"
                            name="organizationName"
                            type="text"
                            autoComplete="organization"
                            placeholder="Enter your registered organization name"
                            value={form.organizationName}
                            onChange={(event) => updateField('organizationName', event.target.value)}
                            {...errorProps('organizationName')}
                            required
                          />
                        </div>
                        {fieldError('organizationName')}
                      </div>

                      <div className="form-field">
                        <label htmlFor="officialEmail">Official Organization Email</label>
                        <div className={`input-shell${errors.officialEmail ? ' input-shell--error' : ''}`}>
                          <Mail className="input-icon" size={18} aria-hidden="true" />
                          <input
                            id="officialEmail"
                            name="officialEmail"
                            type="email"
                            autoComplete="email"
                            placeholder="Enter your organization's official email address"
                            value={form.officialEmail}
                            onChange={(event) => updateField('officialEmail', event.target.value)}
                            {...errorProps('officialEmail')}
                            required
                          />
                        </div>
                        {fieldError('officialEmail')}
                      </div>

                      <div className="form-field">
                        <label htmlFor="analystCount">Number of Fraud Analysts</label>
                        <div className={`input-shell${errors.analystCount ? ' input-shell--error' : ''}`}>
                          <Users className="input-icon" size={18} aria-hidden="true" />
                          <input
                            id="analystCount"
                            name="analystCount"
                            type="number"
                            min="1"
                            step="1"
                            inputMode="numeric"
                            placeholder="Enter the number of analyst accounts required"
                            value={form.analystCount}
                            onChange={(event) => updateField('analystCount', event.target.value)}
                            {...errorProps('analystCount')}
                            required
                          />
                        </div>
                        <p className="organization-field-hint">Specify how many fraud analyst accounts your organization requires.</p>
                        {fieldError('analystCount')}
                      </div>

                      <div className="form-field">
                        <label htmlFor="phoneNumber">Organization Phone Number</label>
                        <div className={`input-shell organization-phone-shell${errors.phoneNumber ? ' input-shell--error' : ''}`}>
                          <Phone className="input-icon" size={18} aria-hidden="true" />
                          <label className="organization-code-label" htmlFor="phoneCountryCode">Country code</label>
                          <select
                            id="phoneCountryCode"
                            name="phoneCountryCode"
                            className="organization-phone-code"
                            value={form.phoneCountryCode}
                            onChange={(event) => updateField('phoneCountryCode', event.target.value)}
                            aria-label="Phone country code"
                          >
                            {phoneCodes.map(({ country, code }) => (
                              <option key={`${country}-${code}`} value={code}>{country} {code}</option>
                            ))}
                          </select>
                          <input
                            id="phoneNumber"
                            name="phoneNumber"
                            type="tel"
                            autoComplete="tel-national"
                            placeholder="Enter your organization's contact number"
                            value={form.phoneNumber}
                            onChange={(event) => updateField('phoneNumber', event.target.value)}
                            {...errorProps('phoneNumber')}
                            required
                          />
                        </div>
                        {fieldError('phoneNumber')}
                      </div>

                      <div className="form-field">
                        <label htmlFor="alternateEmail">Alternate Email Address <span className="organization-optional">(Optional)</span></label>
                        <div className={`input-shell${errors.alternateEmail ? ' input-shell--error' : ''}`}>
                          <Mail className="input-icon" size={18} aria-hidden="true" />
                          <input
                            id="alternateEmail"
                            name="alternateEmail"
                            type="email"
                            placeholder="Enter an alternate contact email address"
                            value={form.alternateEmail}
                            onChange={(event) => updateField('alternateEmail', event.target.value)}
                            {...errorProps('alternateEmail')}
                          />
                        </div>
                        {fieldError('alternateEmail')}
                      </div>

                      <button className="login-submit organization-submit" type="button" onClick={handleContinue}>
                        <span>Continue</span>
                        <ArrowRight size={18} aria-hidden="true" />
                      </button>
                      <p className="organization-login-prompt">
                        Already registered? <Link to="/login">Login</Link> ·{' '}
                        <button
                          type="button"
                          onClick={() => setStatusLookupOpen((v) => !v)}
                          style={{ color: '#22d3ee', background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, font: 'inherit' }}
                        >
                          Check registration status
                        </button>
                      </p>
                      {statusLookupOpen && (
                        <div className="organization-account-note" style={{ marginTop: 10 }}>
                          <div className="organization-account-note-title">Check Registration Status</div>
                          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                            <input
                              type="text"
                              value={lookupInput}
                              onChange={(e) => setLookupInput(e.target.value)}
                              placeholder="Official email or ORG ID"
                              style={{ flex: 1, padding: '8px 10px', borderRadius: 8, background: '#020817', color: '#fff', border: '1px solid #334155', fontSize: 12 }}
                            />
                            <button
                              type="button"
                              onClick={handleStatusLookup}
                              disabled={lookupLoading}
                              style={{ padding: '8px 12px', borderRadius: 8, background: '#0891b2', color: '#fff', border: 'none', fontSize: 12, cursor: 'pointer' }}
                            >
                              {lookupLoading ? 'Checking...' : 'Check'}
                            </button>
                          </div>
                          {lookupError && <p className="field-error" style={{ marginTop: 6 }}>{lookupError}</p>}
                          {lookupResult && (
                            <div style={{ marginTop: 8, fontSize: 12, lineHeight: 1.5 }}>
                              <div><strong>{lookupResult.organization_name}</strong> ({lookupResult.organization_id})</div>
                              <div>Status: <strong>{lookupResult.status}</strong></div>
                              {lookupResult.rejection_reason && (
                                <div style={{ color: '#fca5a5', marginTop: 4 }}>Rejection Reason: {lookupResult.rejection_reason}</div>
                              )}
                              {lookupResult.info_request_message && (
                                <div style={{ color: '#fde68a', marginTop: 4 }}>Admin Message: {lookupResult.info_request_message}</div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="form-field">
                        <label htmlFor="registrationType">Organization Registration Type</label>
                        <div className={`input-shell organization-select-shell${errors.registrationType ? ' input-shell--error' : ''}`}>
                          <Building2 className="input-icon" size={18} aria-hidden="true" />
                          <select
                            id="registrationType"
                            name="registrationType"
                            className="organization-select"
                            value={form.registrationType}
                            onChange={(event) => updateField('registrationType', event.target.value)}
                            {...errorProps('registrationType')}
                            required
                          >
                            <option value="">Select organization type</option>
                            {registrationTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                          </select>
                          <ChevronDown className="organization-select-chevron" size={16} aria-hidden="true" />
                        </div>
                        {fieldError('registrationType')}
                      </div>

                      <div className="form-field">
                        <label htmlFor="registrationNumber">Registration / Incorporation Number</label>
                        <div className={`input-shell${errors.registrationNumber ? ' input-shell--error' : ''}`}>
                          <input
                            id="registrationNumber"
                            name="registrationNumber"
                            type="text"
                            placeholder="Enter your official registration or incorporation number"
                            value={form.registrationNumber}
                            onChange={(event) => updateField('registrationNumber', event.target.value)}
                            {...errorProps('registrationNumber')}
                            required
                          />
                        </div>
                        {fieldError('registrationNumber')}
                      </div>

                      <div className="form-field">
                        <label htmlFor="address">Registered Business Address</label>
                        <div className={`input-shell organization-textarea-shell${errors.address ? ' input-shell--error' : ''}`}>
                          <MapPin className="input-icon" size={18} aria-hidden="true" />
                          <textarea
                            id="address"
                            name="address"
                            rows={3}
                            placeholder="Enter your complete registered business address"
                            value={form.address}
                            onChange={(event) => updateField('address', event.target.value)}
                            {...errorProps('address')}
                            required
                          />
                        </div>
                        {fieldError('address')}
                      </div>

                      <div className="organization-address-grid">
                        <div className="form-field">
                          <label htmlFor="city">City</label>
                          <div className={`input-shell${errors.city ? ' input-shell--error' : ''}`}>
                            <input id="city" name="city" type="text" autoComplete="address-level2" placeholder="Enter city" value={form.city} onChange={(event) => updateField('city', event.target.value)} {...errorProps('city')} required />
                          </div>
                          {fieldError('city')}
                        </div>
                        <div className="form-field">
                          <label htmlFor="state">State</label>
                          <div className={`input-shell${errors.state ? ' input-shell--error' : ''}`}>
                            <input id="state" name="state" type="text" autoComplete="address-level1" placeholder="Enter state" value={form.state} onChange={(event) => updateField('state', event.target.value)} {...errorProps('state')} required />
                          </div>
                          {fieldError('state')}
                        </div>
                      </div>

                      <div className="organization-address-grid">
                        <div className="form-field">
                          <label htmlFor="country">Country</label>
                          <div className={`input-shell organization-select-shell${errors.country ? ' input-shell--error' : ''}`}>
                            <select
                              id="country"
                              name="country"
                              className="organization-select"
                              autoComplete="country-name"
                              value={form.country}
                              onChange={(event) => updateField('country', event.target.value)}
                              {...errorProps('country')}
                              required
                            >
                              <option value="">Select country</option>
                              {countries.map((country) => <option key={country} value={country}>{country}</option>)}
                            </select>
                            <ChevronDown className="organization-select-chevron" size={16} aria-hidden="true" />
                          </div>
                          {fieldError('country')}
                        </div>
                        <div className="form-field">
                          <label htmlFor="postalCode">Postal / ZIP Code</label>
                          <div className={`input-shell${errors.postalCode ? ' input-shell--error' : ''}`}>
                            <input id="postalCode" name="postalCode" type="text" autoComplete="postal-code" placeholder="Enter postal code" value={form.postalCode} onChange={(event) => updateField('postalCode', event.target.value)} {...errorProps('postalCode')} required />
                          </div>
                          {fieldError('postalCode')}
                        </div>
                      </div>

                      <aside className="organization-account-note">
                        <div className="organization-account-note-title"><ShieldCheck size={16} /> What happens after approval</div>
                        <p>Once your organization is approved by the FinGuard AI Admin, your organization will receive one Admin account along with the requested number of unique Fraud Analyst accounts. Login credentials will be securely shared with your registered contact email.</p>
                        <p>Each analyst account will have a unique username and be associated with your organization.</p>
                      </aside>

                      <label className={`remember-option organization-declaration${errors.declaration ? ' organization-declaration--error' : ''}`}>
                        <input
                          type="checkbox"
                          checked={declarationAccepted}
                          onChange={(event) => {
                            setDeclarationAccepted(event.target.checked);
                            setErrors((current) => {
                              if (!event.target.checked || !current.declaration) return current;
                              const next = { ...current };
                              delete next.declaration;
                              return next;
                            });
                          }}
                          aria-invalid={Boolean(errors.declaration)}
                          aria-describedby={errors.declaration ? 'declaration-error' : undefined}
                          required
                        />
                        <span className="custom-checkbox" aria-hidden="true" />
                        <span>I confirm that the information provided above is accurate and that I am authorized to register this organization on FinGuard AI. I accept the platform's Terms and Privacy Policy.</span>
                      </label>
                      {errors.declaration && <p className="field-error organization-declaration-error" id="declaration-error" role="alert">{errors.declaration}</p>}
                      {submitError && <p className="field-error organization-declaration-error" role="alert">{submitError}</p>}

                      <div className="organization-form-actions">
                        <button className="organization-back-button" type="button" onClick={handleBack} disabled={loading}>
                          <ArrowLeft size={17} aria-hidden="true" />
                          <span>Back</span>
                        </button>
                        <button className="login-submit organization-submit" type="submit" disabled={loading}>
                          {loading ? (
                            <>
                              <LoaderCircle className="button-spinner" size={18} aria-hidden="true" />
                              <span>Submitting registration</span>
                            </>
                          ) : (
                            <>
                              <span>Submit Organization Registration</span>
                              <ArrowRight size={18} aria-hidden="true" />
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </form>
              </>
            )}
          </div>

          <footer className="login-footer">
            <span>Powered by <strong>FinGuard AI</strong></span>
            <span className="footer-divider" />
            <span>Intelligent Financial Protection</span>
          </footer>
        </div>
      </section>
    </main>
  );
};

export default OrganizationSignupPage;
