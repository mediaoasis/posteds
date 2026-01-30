import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Shield, FileText, Lock, Loader2, Cookie, CheckCircle, AlertTriangle } from 'lucide-react';
import DynamicHeader from './DynamicHeader';
import DynamicFooter from './DynamicFooter';
import SEO from './SEO';
import { getSEOConfig, getSEOConfigSync, PageSEO } from '../config/seo.config';

interface PoliciesProps {
  onBack: () => void;
  policyType?: 'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security';
  onNavigate?: (page: string) => void;
  isAuthenticated?: boolean;
  onDashboard?: () => void;
}

interface PageContent {
  [section: string]: {
    [key: string]: any;
  };
}

const Policies: React.FC<PoliciesProps> = ({ onBack, policyType, onNavigate, isAuthenticated = false, onDashboard }) => {
  const { i18n } = useTranslation();
  const [activePolicy, setActivePolicy] = React.useState<'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security'>(
    policyType || 'terms'
  );
  const [content, setContent] = useState<PageContent>({});
  const [loading, setLoading] = useState(true);
  const [seo, setSeo] = useState<PageSEO>(getSEOConfigSync(policyType || 'terms'));

  // Fetch SEO config asynchronously
  useEffect(() => {
    getSEOConfig(activePolicy, i18n.language).then(setSeo);
  }, [activePolicy, i18n.language]);

  useEffect(() => {
    if (policyType) {
      setActivePolicy(policyType);
    }
  }, [policyType]);

  useEffect(() => {
    const fetchPageContent = async () => {
      setLoading(true);
      try {
        // Fetch content for the specific policy page
        const currentLanguage = i18n.language || 'en';
        const pageId = activePolicy; // Use the activePolicy as pageId (terms, privacy, cookies, etc.)
        const response = await fetch(`/api/pages/${pageId}?language=${currentLanguage}`);
        
        if (response.ok) {
          const data = await response.json();
          const contentMap: PageContent = {};
          
          data.forEach((item: any) => {
            if (!contentMap[item.section]) {
              contentMap[item.section] = {};
            }
            
            // Try to parse JSON if contentType is 'json' OR if value looks like JSON
            const valueStr = item.contentValue;
            const looksLikeJson = typeof valueStr === 'string' && 
              (valueStr.trim().startsWith('[') || valueStr.trim().startsWith('{'));
            
            if (item.contentType === 'json' || looksLikeJson) {
              try {
                contentMap[item.section][item.contentKey] = JSON.parse(valueStr);
              } catch {
                contentMap[item.section][item.contentKey] = valueStr;
              }
            } else {
              contentMap[item.section][item.contentKey] = valueStr;
            }
          });
          
          setContent(contentMap);
        } else {
          // Fallback to 'policies' page if individual page doesn't exist
          const currentLanguage = i18n.language || 'en';
          const fallbackResponse = await fetch(`/api/pages/policies?language=${currentLanguage}`);
          if (fallbackResponse.ok) {
            const data = await fallbackResponse.json();
            const contentMap: PageContent = {};
            
            data.forEach((item: any) => {
              if (!contentMap[item.section]) {
                contentMap[item.section] = {};
              }
              
              // Try to parse JSON if contentType is 'json' OR if value looks like JSON
              const valueStr = item.contentValue;
              const looksLikeJson = typeof valueStr === 'string' && 
                (valueStr.trim().startsWith('[') || valueStr.trim().startsWith('{'));
              
              if (item.contentType === 'json' || looksLikeJson) {
                try {
                  contentMap[item.section][item.contentKey] = JSON.parse(valueStr);
                } catch {
                  contentMap[item.section][item.contentKey] = valueStr;
                }
              } else {
                contentMap[item.section][item.contentKey] = valueStr;
              }
            });
            
            setContent(contentMap);
          }
        }
      } catch (error) {
        console.error('Error fetching policies content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPageContent();
  }, [activePolicy, i18n.language]); // Re-fetch when activePolicy changes

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <SEO 
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        ogType={seo.ogType}
        twitterCard={seo.twitterCard}
      />
      <DynamicHeader onGetStarted={onBack} isAuthenticated={isAuthenticated} />
      
      {/* Back navigation section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Home</span>
            </button>
              {isAuthenticated && onDashboard && (
                <button
                  onClick={onDashboard}
                  className="ml-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                >
                  Go to Dashboard
                </button>
              )}
            </div>
          </div>
        </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Policy Tabs - Only show if no specific policyType (general policies page) */}
        {!policyType && (
          <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200">
            <button
              onClick={() => setActivePolicy('terms')}
              className={`pb-4 px-3 font-semibold transition-all text-sm ${
                activePolicy === 'terms'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Terms
              </div>
            </button>
            <button
              onClick={() => setActivePolicy('privacy')}
              className={`pb-4 px-3 font-semibold transition-all text-sm ${
                activePolicy === 'privacy'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Privacy
              </div>
            </button>
            <button
              onClick={() => setActivePolicy('cookies')}
              className={`pb-4 px-3 font-semibold transition-all text-sm ${
                activePolicy === 'cookies'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <Cookie className="w-4 h-4" />
                Cookies
              </div>
            </button>
            <button
              onClick={() => setActivePolicy('gdpr')}
              className={`pb-4 px-3 font-semibold transition-all text-sm ${
                activePolicy === 'gdpr'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                GDPR
              </div>
            </button>
            <button
              onClick={() => setActivePolicy('acceptable-use')}
              className={`pb-4 px-3 font-semibold transition-all text-sm ${
                activePolicy === 'acceptable-use'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Acceptable Use
              </div>
            </button>
            <button
              onClick={() => setActivePolicy('security')}
              className={`pb-4 px-3 font-semibold transition-all text-sm ${
                activePolicy === 'security'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Security
              </div>
            </button>
          </div>
        )}

        {/* Terms of Service */}
        {activePolicy === 'terms' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{content.hero?.title || 'Terms of Service'}</h1>
              <p className="text-slate-600">{content.hero?.subtitle || 'Last updated: January 20, 2026'}</p>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.acceptance?.title || '1. Acceptance of Terms'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.acceptance?.content || 'By accessing and using Posteds ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these terms, please do not use our Service.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.service_description?.title || '2. Description of Service'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.service_description?.content || 'Posteds provides AI-powered social media management tools, including content generation, scheduling, analytics, and multi-platform publishing. The Service is provided "as is" and we reserve the right to modify, suspend, or discontinue any aspect of the Service at any time.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.user_accounts?.title || '3. User Accounts'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.user_accounts?.content || 'You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.content_ownership?.title || '4. Content and Intellectual Property'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.content_ownership?.content || 'You retain all rights to the content you create and publish through Posteds. By using our Service, you grant us a license to host, store, and transmit your content as necessary to provide the Service. You are solely responsible for the content you publish and must ensure it complies with all applicable laws and regulations.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.payment?.title || '5. Subscription and Payments'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.payment?.content || 'Some aspects of the Service are provided on a subscription basis. Subscription fees are charged in advance and are non-refundable. We reserve the right to change our pricing with 30 days notice to existing subscribers.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.prohibited_conduct?.title || '6. Prohibited Uses'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.prohibited_conduct?.intro || 'You may not use Posteds to:'}
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                {(content.prohibited_conduct?.items || [
                  'Violate any laws or regulations',
                  'Infringe on intellectual property rights',
                  'Distribute spam or malicious content',
                  'Impersonate others or provide false information',
                  'Interfere with the Service\'s security features',
                  'Attempt to gain unauthorized access to systems'
                ]).map((item: string) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">7. Limitation of Liability</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.terms_section7?.content || 'Posteds shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the Service. Our total liability shall not exceed the amount you paid for the Service in the past 12 months.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.termination?.title || '8. Termination'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.termination?.content || 'We may terminate or suspend your account immediately, without prior notice, for any breach of these Terms. Upon termination, your right to use the Service will immediately cease.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">9. Changes to Terms</h2>
              <p className="text-slate-700 leading-relaxed">
                We reserve the right to modify these terms at any time. We will notify users of any material
                changes via email or through the Service. Continued use of the Service after changes constitutes
                acceptance of the modified terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">10. Contact Information</h2>
              <p className="text-slate-700 leading-relaxed">
                For questions about these Terms, please contact us at legal@posteds.net
              </p>
            </section>
          </div>
        )}

        {/* Privacy Policy */}
        {activePolicy === 'privacy' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{content.hero?.title || 'Privacy Policy'}</h1>
              <p className="text-slate-600">{content.hero?.subtitle || 'Last updated: January 20, 2026'}</p>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.data_collection?.title || '1. Information We Collect'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.data_collection?.content || 'We collect information you provide directly to us, including:'}
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                <li>Account information (name, email, password)</li>
                <li>Social media account connections and tokens</li>
                <li>Content you create and publish</li>
                <li>Payment information (processed securely by HyperPay)</li>
                <li>Usage data and analytics</li>
                <li>Communication with our support team</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.data_usage?.title || '2. How We Use Your Information'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.data_usage?.content || 'We use the information we collect to:'}
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                <li>Provide, maintain, and improve our Service</li>
                <li>Process your transactions and send notifications</li>
                <li>Generate AI-powered content based on your brand profile</li>
                <li>Publish content to your connected social media accounts</li>
                <li>Analyze service usage and optimize performance</li>
                <li>Send you technical notices and support messages</li>
                <li>Respond to your comments and questions</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.data_sharing?.title || '3. Information Sharing'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.data_sharing?.content || 'We do not sell your personal information. We may share information in the following circumstances:'}
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                <li>With social media platforms when you authorize us to publish content</li>
                <li>With service providers who assist in operating our Service</li>
                <li>To comply with legal obligations or protect our rights</li>
                <li>With your consent or at your direction</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.data_security?.title || '4. Data Security'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.data_security?.content || 'We implement industry-standard security measures to protect your information:'}
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                <li>Encryption of data in transit and at rest</li>
                <li>Secure authentication with JWT tokens</li>
                <li>Regular security audits and updates</li>
                <li>Access controls and monitoring</li>
                <li>PCI-compliant payment processing</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">5. Social Media Connections</h2>
              <p className="text-slate-700 leading-relaxed">
                When you connect social media accounts, we receive access tokens that allow us to publish
                content on your behalf. These tokens are encrypted and stored securely. We only access the
                permissions you explicitly grant, and you can revoke access at any time.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">6. Data Retention</h2>
              <p className="text-slate-700 leading-relaxed">
                We retain your information for as long as your account is active or as needed to provide
                services. You can request deletion of your data at any time by contacting support. Some
                information may be retained for legal compliance or legitimate business purposes.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.user_rights?.title || '7. Your Rights'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.user_rights?.content || 'You have the right to:'}
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                <li>Access your personal information</li>
                <li>Correct inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Export your content</li>
                <li>Opt-out of marketing communications</li>
                <li>Revoke social media connections</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">8. Cookies and Tracking</h2>
              <p className="text-slate-700 leading-relaxed">
                We use cookies and similar technologies to maintain your session, remember your preferences,
                and analyze usage patterns. You can control cookies through your browser settings.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">9. Children's Privacy</h2>
              <p className="text-slate-700 leading-relaxed">
                Our Service is not intended for users under 18 years of age. We do not knowingly collect
                information from children. If you believe we have collected information from a child,
                please contact us immediately.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">10. Changes to Privacy Policy</h2>
              <p className="text-slate-700 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of significant
                changes via email or through the Service. Your continued use after changes indicates
                acceptance of the updated policy.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">11. Contact Us</h2>
              <p className="text-slate-700 leading-relaxed">
                For privacy-related questions or to exercise your rights, contact us at privacy@posteds.net
              </p>
            </section>
          </div>
        )}

        {/* Cookie Policy */}
        {activePolicy === 'cookies' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{content.hero?.title || 'Cookie Policy'}</h1>
              <p className="text-slate-600">{content.hero?.subtitle || 'Last updated: January 20, 2026'}</p>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.what_are_cookies?.title || '1. What Are Cookies'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.what_are_cookies?.content || 'Cookies are small text files stored on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our Service.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.cookie_types?.title || '2. Types of Cookies We Use'}</h2>
              {content.cookie_types?.types ? (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  {content.cookie_types.types.map((type: any) => (
                    <li key={type.name}><strong>{type.name}:</strong> {type.description}</li>
                  ))}
                </ul>
              ) : (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li><strong>Essential Cookies:</strong> Required for the Service to function, including authentication and security</li>
                  <li><strong>Functional Cookies:</strong> Remember your preferences and settings</li>
                  <li><strong>Analytics Cookies:</strong> Help us understand how you use the Service and improve it</li>
                  <li><strong>Performance Cookies:</strong> Measure and improve the performance of our Service</li>
                </ul>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.cookie_management?.title || '3. Managing Cookies'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.cookie_management?.content || 'You can control cookies through your browser settings. However, disabling cookies may affect the functionality of our Service. Most browsers allow you to refuse cookies or delete existing ones.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.third_party?.title || '4. Third-Party Cookies'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.third_party?.content || 'We may use third-party services that set cookies, including analytics providers and payment processors. These cookies are governed by the respective third party\'s privacy policy.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">5. Contact Us</h2>
              <p className="text-slate-700 leading-relaxed">
                For questions about our use of cookies, contact us at privacy@posteds.net
              </p>
            </section>
          </div>
        )}

        {/* GDPR Compliance */}
        {activePolicy === 'gdpr' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{content.hero?.title || 'GDPR Compliance'}</h1>
              <p className="text-slate-600">{content.hero?.subtitle || 'Last updated: January 20, 2026'}</p>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.commitment?.title || '1. Our Commitment'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.commitment?.content || 'Posteds is committed to protecting your personal data in compliance with the General Data Protection Regulation (GDPR). This policy explains your rights and how we handle your data.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.your_rights?.title || '2. Your GDPR Rights'}</h2>
              {content.your_rights?.rights ? (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  {content.your_rights.rights.map((right: string) => (
                    <li key={right}>{right}</li>
                  ))}
                </ul>
              ) : (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li><strong>Right to Access:</strong> Request a copy of your personal data</li>
                  <li><strong>Right to Rectification:</strong> Correct inaccurate or incomplete data</li>
                  <li><strong>Right to Erasure:</strong> Request deletion of your personal data</li>
                  <li><strong>Right to Restrict Processing:</strong> Limit how we use your data</li>
                  <li><strong>Right to Data Portability:</strong> Receive your data in a structured format</li>
                  <li><strong>Right to Object:</strong> Object to processing of your data</li>
                  <li><strong>Right to Withdraw Consent:</strong> Withdraw consent at any time</li>
                </ul>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.legal_basis?.title || '3. Legal Basis for Processing'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.legal_basis?.bases ? (
                  content.legal_basis.bases.map((basis: any) => `${basis.basis}: ${basis.description}`).join('; ')
                ) : (
                  'We process your data based on: contract performance, legal obligations, legitimate interests, and your explicit consent for specific activities.'
                )}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.contact_dpo?.title || '4. Data Protection Officer'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.contact_dpo?.content || 'For GDPR-related inquiries, contact our Data Protection Officer at dpo@posteds.net'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">5. Supervisory Authority</h2>
              <p className="text-slate-700 leading-relaxed">
                You have the right to lodge a complaint with your local data protection supervisory authority if you believe your rights have been violated.
              </p>
            </section>
          </div>
        )}

        {/* Acceptable Use Policy */}
        {activePolicy === 'acceptable-use' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{content.hero?.title || 'Acceptable Use Policy'}</h1>
              <p className="text-slate-600">{content.hero?.subtitle || 'Last updated: January 20, 2026'}</p>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.introduction?.title || '1. Purpose'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.introduction?.content || 'This Acceptable Use Policy outlines the prohibited uses of Posteds. By using our Service, you agree to comply with this policy.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.prohibited_activities?.title || '2. Prohibited Activities'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.prohibited_activities?.intro || 'You may not:'}
              </p>
              {content.prohibited_activities?.items ? (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  {content.prohibited_activities.items.map((item: string) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li>Posting illegal, harmful, or offensive content</li>
                  <li>Spamming or sending unsolicited communications</li>
                  <li>Impersonating others or providing false information</li>
                  <li>Violating intellectual property rights</li>
                  <li>Interfering with the Service or other users</li>
                  <li>Attempting to gain unauthorized access to systems</li>
                  <li>Using the Service for fraudulent activities</li>
                  <li>Distributing malware or harmful code</li>
                  <li>Violating platform policies of connected social media</li>
                </ul>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">3. Content Guidelines</h2>
              <p className="text-slate-700 leading-relaxed">
                Content generated and published through Posteds must comply with all applicable laws and the terms of service of the social media platforms you publish to. You are solely responsible for your content.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.enforcement?.title || '4. Enforcement'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.enforcement?.content || 'Violations of this policy may result in suspension or termination of your account. We reserve the right to remove content and take appropriate action without prior notice.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.reporting?.title || '5. Reporting Violations'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.reporting?.content || 'To report violations of this policy, contact us at abuse@posteds.net'}
              </p>
            </section>
          </div>
        )}

        {/* Security Policy */}
        {activePolicy === 'security' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{content.hero?.title || 'Security Policy'}</h1>
              <p className="text-slate-600">{content.hero?.subtitle || 'Last updated: January 20, 2026'}</p>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.commitment?.title || '1. Our Security Commitment'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.commitment?.content || 'Posteds takes the security of your data seriously. We implement industry-standard security measures to protect your information from unauthorized access, disclosure, alteration, and destruction.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.technical_measures?.title || '2. Security Measures'}</h2>
              {content.technical_measures?.measures ? (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  {content.technical_measures.measures.map((measure: any) => (
                    <li key={measure.measure}><strong>{measure.measure}:</strong> {measure.description}</li>
                  ))}
                </ul>
              ) : (
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li><strong>Encryption:</strong> All data is encrypted in transit (TLS/SSL) and at rest</li>
                  <li><strong>Authentication:</strong> Secure JWT-based authentication with token rotation</li>
                  <li><strong>Access Controls:</strong> Role-based access control and principle of least privilege</li>
                  <li><strong>Monitoring:</strong> 24/7 security monitoring and intrusion detection</li>
                  <li><strong>Auditing:</strong> Regular security audits and penetration testing</li>
                  <li><strong>Updates:</strong> Timely security patches and updates</li>
                  <li><strong>Payment Security:</strong> PCI-DSS compliant payment processing</li>
                </ul>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.data_protection?.title || '3. Data Protection'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.data_protection?.content || 'Your social media tokens and sensitive data are encrypted using AES-256 encryption. We use secure key management practices and never store plain-text credentials.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.incident_response?.title || '4. Incident Response'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.incident_response?.content || 'In the event of a security breach, we will notify affected users within 72 hours and take immediate action to mitigate the impact. We maintain an incident response plan and conduct regular drills.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.user_responsibility?.title || '5. User Responsibilities'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.user_responsibility?.content || 'Users are expected to:'}
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                <li>Use strong, unique passwords</li>
                <li>Enable two-factor authentication when available</li>
                <li>Keep your account credentials confidential</li>
                <li>Report suspicious activity immediately</li>
                <li>Keep your contact information up to date</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.vulnerability_disclosure?.title || '6. Security Disclosure'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.vulnerability_disclosure?.content || 'If you discover a security vulnerability, please report it responsibly to security@posteds.net. We appreciate responsible disclosure and will work with you to address the issue.'}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">{content.compliance?.title || '7. Compliance'}</h2>
              <p className="text-slate-700 leading-relaxed">
                {content.compliance?.content || 'We comply with industry standards including GDPR, CCPA, PCI-DSS, and follow OWASP security best practices.'}
              </p>
            </section>
          </div>
        )}
      </main>

      {/* Dynamic Footer */}
      {onNavigate && <DynamicFooter onNavigate={onNavigate} />}
    </div>
  );
};

export default Policies;
