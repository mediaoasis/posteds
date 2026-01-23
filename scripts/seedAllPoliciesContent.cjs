const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const allPoliciesContent = [
  // =====================================
  // TERMS OF SERVICE
  // =====================================
  {
    pageId: 'terms',
    section: 'hero',
    contentKey: 'title',
    contentValue: 'Terms of Service',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'hero',
    contentKey: 'subtitle',
    contentValue: 'Last Updated: January 21, 2026',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'acceptance',
    contentKey: 'title',
    contentValue: 'Acceptance of Terms',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'acceptance',
    contentKey: 'content',
    contentValue: 'By accessing and using Posteds ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these terms, please do not use our Service.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'service_description',
    contentKey: 'title',
    contentValue: 'Service Description',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'service_description',
    contentKey: 'content',
    contentValue: 'Posteds provides AI-powered social media management tools, including content generation, scheduling, analytics, and multi-platform publishing. The Service is provided "as is" and we reserve the right to modify, suspend, or discontinue any aspect of the Service at any time.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'user_accounts',
    contentKey: 'title',
    contentValue: 'User Accounts',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'user_accounts',
    contentKey: 'content',
    contentValue: 'You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'content_ownership',
    contentKey: 'title',
    contentValue: 'Content Ownership and Rights',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'content_ownership',
    contentKey: 'content',
    contentValue: 'You retain all rights to the content you create and publish through Posteds. By using our Service, you grant us a license to host, store, and transmit your content as necessary to provide the Service. You are solely responsible for the content you publish and must ensure it complies with all applicable laws and regulations.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'payment',
    contentKey: 'title',
    contentValue: 'Payment Terms',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'payment',
    contentKey: 'content',
    contentValue: 'Some aspects of the Service are provided on a subscription basis. Subscription fees are charged in advance and are non-refundable. We reserve the right to change our pricing with 30 days notice to existing subscribers.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'prohibited_conduct',
    contentKey: 'title',
    contentValue: 'Prohibited Conduct',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'prohibited_conduct',
    contentKey: 'intro',
    contentValue: 'You may not use Posteds to:',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'prohibited_conduct',
    contentKey: 'items',
    contentValue: JSON.stringify([
      'Violate any laws or regulations',
      'Infringe on intellectual property rights',
      'Distribute spam or malicious content',
      'Impersonate others or provide false information',
      "Interfere with the Service's security features",
      'Attempt to gain unauthorized access to systems',
      'Use the Service for any illegal or unauthorized purpose'
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'termination',
    contentKey: 'title',
    contentValue: 'Termination',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'terms',
    section: 'termination',
    contentKey: 'content',
    contentValue: 'We may terminate or suspend your account immediately, without prior notice, for any breach of these Terms. Upon termination, your right to use the Service will immediately cease.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },

  // =====================================
  // PRIVACY POLICY
  // =====================================
  {
    pageId: 'privacy',
    section: 'hero',
    contentKey: 'title',
    contentValue: 'Privacy Policy',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'hero',
    contentKey: 'subtitle',
    contentValue: 'Last Updated: January 21, 2026',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'introduction',
    contentKey: 'title',
    contentValue: 'Introduction',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'introduction',
    contentKey: 'content',
    contentValue: 'Posteds ("we", "our", "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Service.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_collection',
    contentKey: 'title',
    contentValue: 'Information We Collect',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_collection',
    contentKey: 'content',
    contentValue: 'We collect information you provide directly to us, including account information, profile data, content you create, and social media credentials. We also collect usage data, device information, and analytics through cookies and similar technologies.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_usage',
    contentKey: 'title',
    contentValue: 'How We Use Your Information',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_usage',
    contentKey: 'content',
    contentValue: 'We use your information to provide, maintain, and improve our Service, process transactions, send communications, personalize your experience, and comply with legal obligations.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_sharing',
    contentKey: 'title',
    contentValue: 'Information Sharing',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_sharing',
    contentKey: 'content',
    contentValue: 'We do not sell your personal information. We may share your information with service providers, business partners, and when required by law. Your social media content is shared with platforms according to your publishing instructions.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_security',
    contentKey: 'title',
    contentValue: 'Data Security',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'data_security',
    contentKey: 'content',
    contentValue: 'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'user_rights',
    contentKey: 'title',
    contentValue: 'Your Rights',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'privacy',
    section: 'user_rights',
    contentKey: 'content',
    contentValue: 'You have the right to access, correct, delete, or export your personal information. You may also object to processing, request restrictions, and withdraw consent. Contact us to exercise these rights.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },

  // =====================================
  // COOKIE POLICY
  // =====================================
  {
    pageId: 'cookies',
    section: 'hero',
    contentKey: 'title',
    contentValue: 'Cookie Policy',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'hero',
    contentKey: 'subtitle',
    contentValue: 'Last Updated: January 21, 2026',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'what_are_cookies',
    contentKey: 'title',
    contentValue: 'What Are Cookies',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'what_are_cookies',
    contentKey: 'content',
    contentValue: 'Cookies are small text files that are stored on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our Service.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'cookie_types',
    contentKey: 'title',
    contentValue: 'Types of Cookies We Use',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'cookie_types',
    contentKey: 'types',
    contentValue: JSON.stringify([
      {
        name: 'Essential Cookies',
        description: 'Required for the Service to function properly, including authentication and security features.'
      },
      {
        name: 'Performance Cookies',
        description: 'Help us understand how visitors interact with our Service by collecting anonymous usage data.'
      },
      {
        name: 'Functional Cookies',
        description: 'Enable enhanced functionality and personalization, such as language preferences and user settings.'
      },
      {
        name: 'Targeting Cookies',
        description: 'Used to deliver relevant advertisements and track campaign effectiveness.'
      }
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'cookie_management',
    contentKey: 'title',
    contentValue: 'Managing Cookies',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'cookie_management',
    contentKey: 'content',
    contentValue: 'You can control and manage cookies through your browser settings. Please note that disabling cookies may affect the functionality of our Service. Most browsers allow you to refuse cookies or alert you when cookies are being sent.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'third_party',
    contentKey: 'title',
    contentValue: 'Third-Party Cookies',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'cookies',
    section: 'third_party',
    contentKey: 'content',
    contentValue: 'We may use third-party service providers who also set cookies on our Service to perform services on our behalf, such as analytics and advertising. These cookies are subject to the respective privacy policies of these external services.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },

  // =====================================
  // GDPR COMPLIANCE
  // =====================================
  {
    pageId: 'gdpr',
    section: 'hero',
    contentKey: 'title',
    contentValue: 'GDPR Compliance',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'hero',
    contentKey: 'subtitle',
    contentValue: 'General Data Protection Regulation Compliance',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'commitment',
    contentKey: 'title',
    contentValue: 'Our Commitment',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'commitment',
    contentKey: 'content',
    contentValue: 'Posteds is committed to complying with the General Data Protection Regulation (GDPR) and respecting the data protection rights of individuals in the European Union (EU) and European Economic Area (EEA).',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'legal_basis',
    contentKey: 'title',
    contentValue: 'Legal Basis for Processing',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'legal_basis',
    contentKey: 'bases',
    contentValue: JSON.stringify([
      {
        basis: 'Consent',
        description: 'You have given clear consent for us to process your personal data for specific purposes.'
      },
      {
        basis: 'Contract',
        description: 'Processing is necessary for a contract we have with you, or to take steps to enter into a contract.'
      },
      {
        basis: 'Legal Obligation',
        description: 'Processing is necessary for us to comply with legal obligations.'
      },
      {
        basis: 'Legitimate Interests',
        description: 'Processing is necessary for our legitimate interests or those of a third party, unless overridden by your rights.'
      }
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'your_rights',
    contentKey: 'title',
    contentValue: 'Your GDPR Rights',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'your_rights',
    contentKey: 'rights',
    contentValue: JSON.stringify([
      'Right to access your personal data',
      'Right to rectification of inaccurate data',
      'Right to erasure ("right to be forgotten")',
      'Right to restriction of processing',
      'Right to data portability',
      'Right to object to processing',
      'Rights related to automated decision-making and profiling'
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'data_protection',
    contentKey: 'title',
    contentValue: 'Data Protection Measures',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'data_protection',
    contentKey: 'content',
    contentValue: 'We implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk, including encryption, access controls, regular security assessments, and staff training on data protection.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'data_transfers',
    contentKey: 'title',
    contentValue: 'International Data Transfers',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'data_transfers',
    contentKey: 'content',
    contentValue: 'When we transfer personal data outside the EEA, we ensure appropriate safeguards are in place, such as Standard Contractual Clauses approved by the European Commission, adequacy decisions, or other lawful transfer mechanisms.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'contact_dpo',
    contentKey: 'title',
    contentValue: 'Contact Our Data Protection Officer',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'gdpr',
    section: 'contact_dpo',
    contentKey: 'content',
    contentValue: 'If you have questions about our GDPR compliance or wish to exercise your rights, please contact our Data Protection Officer at: privacy@Posteds.ai',
    contentType: 'text',
    language: 'en',
    isActive: true
  },

  // =====================================
  // ACCEPTABLE USE POLICY
  // =====================================
  {
    pageId: 'acceptable-use',
    section: 'hero',
    contentKey: 'title',
    contentValue: 'Acceptable Use Policy',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'hero',
    contentKey: 'subtitle',
    contentValue: 'Last Updated: January 21, 2026',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'introduction',
    contentKey: 'title',
    contentValue: 'Introduction',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'introduction',
    contentKey: 'content',
    contentValue: 'This Acceptable Use Policy outlines prohibited uses of Posteds. By using our Service, you agree to comply with this policy. Violations may result in immediate suspension or termination of your account.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'prohibited_content',
    contentKey: 'title',
    contentValue: 'Prohibited Content',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'prohibited_content',
    contentKey: 'intro',
    contentValue: 'You may not use Posteds to create, publish, or distribute content that:',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'prohibited_content',
    contentKey: 'items',
    contentValue: JSON.stringify([
      'Is illegal, harmful, threatening, abusive, harassing, or defamatory',
      'Infringes on intellectual property or proprietary rights',
      'Contains viruses, malware, or other harmful code',
      'Promotes violence, discrimination, or hatred',
      'Contains adult content or is sexually explicit',
      'Violates privacy rights or contains personal information without consent',
      'Is false, misleading, or constitutes fraud',
      'Violates platform-specific terms of service'
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'prohibited_activities',
    contentKey: 'title',
    contentValue: 'Prohibited Activities',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'prohibited_activities',
    contentKey: 'intro',
    contentValue: 'You may not:',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'prohibited_activities',
    contentKey: 'items',
    contentValue: JSON.stringify([
      'Use the Service for any illegal purpose',
      'Attempt to gain unauthorized access to systems or networks',
      'Interfere with or disrupt the Service or servers',
      'Use automated means to access the Service without permission',
      'Engage in spamming or bulk unsolicited communications',
      'Impersonate others or misrepresent your affiliation',
      'Collect or harvest user information',
      'Reverse engineer or attempt to extract source code'
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'reporting',
    contentKey: 'title',
    contentValue: 'Reporting Violations',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'reporting',
    contentKey: 'content',
    contentValue: 'If you become aware of any violation of this Acceptable Use Policy, please report it to us immediately at abuse@Posteds.ai. We will investigate all reports and take appropriate action.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'enforcement',
    contentKey: 'title',
    contentValue: 'Enforcement',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'acceptable-use',
    section: 'enforcement',
    contentKey: 'content',
    contentValue: 'We reserve the right to investigate and take appropriate action against anyone who violates this policy, including removing content, suspending or terminating accounts, and reporting to law enforcement authorities when necessary.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },

  // =====================================
  // SECURITY POLICY
  // =====================================
  {
    pageId: 'security',
    section: 'hero',
    contentKey: 'title',
    contentValue: 'Security Policy',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'hero',
    contentKey: 'subtitle',
    contentValue: 'How We Protect Your Data',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'commitment',
    contentKey: 'title',
    contentValue: 'Our Security Commitment',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'commitment',
    contentKey: 'content',
    contentValue: 'Security is fundamental to Posteds. We implement industry-leading security practices to protect your data and ensure the confidentiality, integrity, and availability of our Service.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'technical_measures',
    contentKey: 'title',
    contentValue: 'Technical Security Measures',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'technical_measures',
    contentKey: 'measures',
    contentValue: JSON.stringify([
      {
        measure: 'Encryption',
        description: 'All data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption.'
      },
      {
        measure: 'Authentication',
        description: 'Multi-factor authentication (MFA) available for all accounts, with mandatory MFA for admin access.'
      },
      {
        measure: 'Access Controls',
        description: 'Role-based access control (RBAC) with principle of least privilege and regular access reviews.'
      },
      {
        measure: 'Network Security',
        description: 'Firewalls, intrusion detection/prevention systems, and DDoS protection.'
      },
      {
        measure: 'Monitoring',
        description: '24/7 security monitoring, automated threat detection, and incident response procedures.'
      }
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'organizational_measures',
    contentKey: 'title',
    contentValue: 'Organizational Security Measures',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'organizational_measures',
    contentKey: 'measures',
    contentValue: JSON.stringify([
      'Regular security training for all employees',
      'Background checks for staff with data access',
      'Strict access control policies and procedures',
      'Regular security audits and penetration testing',
      'Incident response and disaster recovery plans',
      'Vendor security assessments'
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'data_protection',
    contentKey: 'title',
    contentValue: 'Data Protection',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'data_protection',
    contentKey: 'content',
    contentValue: 'We implement data minimization principles, collecting only necessary information. Data is regularly backed up with encrypted backups stored in geographically distributed locations. We maintain detailed audit logs and implement data retention policies.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'compliance',
    contentKey: 'title',
    contentValue: 'Compliance & Certifications',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'compliance',
    contentKey: 'content',
    contentValue: 'Posteds maintains compliance with industry standards including GDPR, SOC 2, and follows OWASP security guidelines. We undergo regular third-party security assessments and maintain appropriate insurance coverage.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'vulnerability_disclosure',
    contentKey: 'title',
    contentValue: 'Vulnerability Disclosure',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'vulnerability_disclosure',
    contentKey: 'content',
    contentValue: 'If you discover a security vulnerability, please report it responsibly to security@Posteds.ai. We appreciate security researchers and will acknowledge valid reports. Please do not publicly disclose vulnerabilities without giving us reasonable time to respond.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'incident_response',
    contentKey: 'title',
    contentValue: 'Security Incident Response',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'incident_response',
    contentKey: 'content',
    contentValue: 'In the event of a security incident, we will promptly investigate and take appropriate remedial action. Affected users will be notified in accordance with applicable laws and regulations. We maintain comprehensive incident response procedures and regularly test them.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'user_responsibility',
    contentKey: 'title',
    contentValue: 'Your Security Responsibilities',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'security',
    section: 'user_responsibility',
    contentKey: 'content',
    contentValue: 'While we implement strong security measures, you also play a role in security. Please use strong, unique passwords, enable MFA, keep your credentials confidential, log out when finished, keep your devices secure, and report suspicious activity immediately.',
    contentType: 'text',
    language: 'en',
    isActive: true
  }
];

async function main() {
  console.log('🔄 Seeding all policy pages content...\n');
  
  let successCount = 0;
  let errorCount = 0;

  for (const item of allPoliciesContent) {
    try {
      await prisma.pageContent.upsert({
        where: {
          pageId_section_contentKey_language: {
            pageId: item.pageId,
            section: item.section,
            contentKey: item.contentKey,
            language: item.language
          }
        },
        update: {
          contentValue: item.contentValue,
          contentType: item.contentType,
          isActive: item.isActive
        },
        create: item
      });
      successCount++;
      console.log(`✅ Seeded: ${item.pageId}/${item.section}/${item.contentKey}`);
    } catch (error) {
      errorCount++;
      console.error(`❌ Error seeding ${item.pageId}/${item.section}/${item.contentKey}:`, error.message);
    }
  }
  
  console.log(`\n📊 Seeding Summary:`);
  console.log(`   ✅ Successfully seeded: ${successCount} items`);
  console.log(`   ❌ Errors: ${errorCount} items`);
  console.log(`\n✨ All policy pages content seeded successfully!`);
  console.log(`\n📄 Available policy pages:`);
  console.log(`   - Terms of Service (/terms)`);
  console.log(`   - Privacy Policy (/privacy)`);
  console.log(`   - Cookie Policy (/cookies)`);
  console.log(`   - GDPR Compliance (/gdpr)`);
  console.log(`   - Acceptable Use Policy (/acceptable-use)`);
  console.log(`   - Security Policy (/security)`);
}

main()
  .catch((e) => {
    console.error('❌ Fatal error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
