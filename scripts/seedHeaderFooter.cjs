const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedHeaderFooter() {
  console.log('🌱 Seeding Header and Footer content...\n');

  try {
    // ==================== HEADER SETTINGS ====================
    console.log('📋 Seeding Header Settings...');
    
    const headerContent = [
      // Logo & Branding
      {
        pageId: 'header',
        section: 'branding',
        contentKey: 'logo_url',
        contentValue: '/logo.png',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'branding',
        contentKey: 'logo_alt',
        contentValue: 'Posteds Logo',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'branding',
        contentKey: 'brand_name',
        contentValue: 'Posteds',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'branding',
        contentKey: 'tagline',
        contentValue: 'Your AI-Powered Social Media Manager',
        contentType: 'text',
        language: 'en',
        isActive: true
      },

      // Theme Colors
      {
        pageId: 'header',
        section: 'theme',
        contentKey: 'primary_color',
        contentValue: '#9333EA',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'theme',
        contentKey: 'secondary_color',
        contentValue: '#EC4899',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'theme',
        contentKey: 'accent_color',
        contentValue: '#10B981',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'theme',
        contentKey: 'background_gradient',
        contentValue: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        contentType: 'text',
        language: 'en',
        isActive: true
      },

      // Navigation Items - With working scroll links
      {
        pageId: 'header',
        section: 'navigation',
        contentKey: 'nav_items',
        contentValue: JSON.stringify([
          { label: 'Home', href: '#', icon: 'home' },
          { label: 'Features', href: '#features', icon: 'zap' },
          { label: 'Pricing', href: '#pricing', icon: 'dollar-sign' },
          { label: 'Platforms', href: '#platforms', icon: 'globe' },
          { label: 'How It Works', href: '#how-it-works', icon: 'target' },
          { label: 'Testimonials', href: '#testimonials', icon: 'users' },
          { label: 'Get Started', href: '#cta', icon: 'rocket' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'navigation',
        contentKey: 'cta_button_text',
        contentValue: 'Start Your Free Trial',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'navigation',
        contentKey: 'cta_button_link',
        contentValue: '#get-started',
        contentType: 'text',
        language: 'en',
        isActive: true
      },

      // Header Settings
      {
        pageId: 'header',
        section: 'settings',
        contentKey: 'sticky_header',
        contentValue: 'true',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'settings',
        contentKey: 'show_search',
        contentValue: 'false',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'header',
        section: 'settings',
        contentKey: 'show_notifications',
        contentValue: 'true',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== FOOTER SETTINGS ====================
    console.log('📋 Seeding Footer Settings...');
    
    const footerContent = [
      // Company Info
      {
        pageId: 'footer',
        section: 'company',
        contentKey: 'company_name',
        contentValue: 'Posteds',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'company',
        contentKey: 'description',
        contentValue: 'Empowering brands with AI-driven social media management. Schedule, analyze, and grow your presence across all platforms.',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'company',
        contentKey: 'copyright_text',
        contentValue: '© 2024 Posteds. All rights reserved.',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'company',
        contentKey: 'email',
        contentValue: 'support@posteds.net',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'company',
        contentKey: 'phone',
        contentValue: '+1 (555) 123-4567',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'company',
        contentKey: 'address',
        contentValue: '123 Business Ave, Suite 100, San Francisco, CA 94105',
        contentType: 'text',
        language: 'en',
        isActive: true
      },

      // Footer Links - Product (Enhanced)
      {
        pageId: 'footer',
        section: 'links',
        contentKey: 'product_links',
        contentValue: JSON.stringify([
          { label: 'Features', href: '#features' },
          { label: 'Pricing', href: '#pricing' },
          { label: 'API Documentation', href: '#api-docs' },
          { label: 'Integrations', href: '#integrations' },
          { label: 'Changelog', href: '#changelog' },
          { label: 'Roadmap', href: '#roadmap' },
          { label: 'Status', href: '#status' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      },

      // Footer Links - Company (Enhanced)
      {
        pageId: 'footer',
        section: 'links',
        contentKey: 'company_links',
        contentValue: JSON.stringify([
          { label: 'About Us', href: '#about' },
          { label: 'Careers', href: '#careers' },
          { label: 'Blog', href: '#blog' },
          { label: 'Press Kit', href: '#press' },
          { label: 'Contact', href: '#contact' },
          { label: 'Partners', href: '#partners' },
          { label: 'Affiliates', href: '#affiliates' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      },

      // Footer Links - Resources (Enhanced)
      {
        pageId: 'footer',
        section: 'links',
        contentKey: 'resource_links',
        contentValue: JSON.stringify([
          { label: 'Help Center', href: '#help' },
          { label: 'FAQ', href: '#faq' },
          { label: 'Documentation', href: '#docs' },
          { label: 'Community', href: '#community' },
          { label: 'Tutorials', href: '#tutorials' },
          { label: 'Webinars', href: '#webinars' },
          { label: 'Case Studies', href: '#case-studies' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      },

      // Footer Links - Legal (Enhanced)
      {
        pageId: 'footer',
        section: 'links',
        contentKey: 'legal_links',
        contentValue: JSON.stringify([
          { label: 'Terms of Service', href: '#terms' },
          { label: 'Privacy Policy', href: '#privacy' },
          { label: 'Cookie Policy', href: '#cookies' },
          { label: 'GDPR Compliance', href: '#gdpr' },
          { label: 'Acceptable Use', href: '#acceptable-use' },
          { label: 'Security', href: '#security' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      },

      // Social Media Links
      {
        pageId: 'footer',
        section: 'social',
        contentKey: 'social_links',
        contentValue: JSON.stringify([
          { platform: 'twitter', url: 'https://twitter.com/Posteds', icon: 'twitter' },
          { platform: 'facebook', url: 'https://facebook.com/Posteds', icon: 'facebook' },
          { platform: 'instagram', url: 'https://instagram.com/Posteds', icon: 'instagram' },
          { platform: 'linkedin', url: 'https://linkedin.com/company/Posteds', icon: 'linkedin' },
          { platform: 'youtube', url: 'https://youtube.com/@Posteds', icon: 'youtube' },
          { platform: 'github', url: 'https://github.com/Posteds', icon: 'github' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      },

      // Newsletter
      {
        pageId: 'footer',
        section: 'newsletter',
        contentKey: 'newsletter_title',
        contentValue: 'Stay Updated',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'newsletter',
        contentKey: 'newsletter_description',
        contentValue: 'Subscribe to our newsletter for the latest updates, tips, and exclusive offers.',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'newsletter',
        contentKey: 'newsletter_placeholder',
        contentValue: 'Enter your email',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'newsletter',
        contentKey: 'newsletter_button',
        contentValue: 'Subscribe',
        contentType: 'text',
        language: 'en',
        isActive: true
      },

      // Footer Settings
      {
        pageId: 'footer',
        section: 'settings',
        contentKey: 'show_newsletter',
        contentValue: 'true',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'settings',
        contentKey: 'show_social_links',
        contentValue: 'true',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'settings',
        contentKey: 'footer_background',
        contentValue: '#1F2937',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'footer',
        section: 'settings',
        contentKey: 'footer_text_color',
        contentValue: '#F9FAFB',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // Combine all content
    const allContent = [...headerContent, ...footerContent];

    // Insert content using upsert to avoid duplicates
    for (const item of allContent) {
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
    }

    console.log(`✅ Header content: ${headerContent.length} items`);
    console.log(`✅ Footer content: ${footerContent.length} items`);
    console.log(`\n🎉 Total: ${allContent.length} items seeded successfully!`);

    // Display summary
    console.log('\n📊 Summary:');
    console.log('─────────────────────────────────────────');
    console.log('Header Sections:');
    console.log('  • Branding (logo, brand name, tagline)');
    console.log('  • Theme (colors, gradients)');
    console.log('  • Navigation (menu items, CTA)');
    console.log('  • Settings (sticky header, search, notifications)');
    console.log('\nFooter Sections:');
    console.log('  • Company (info, contact)');
    console.log('  • Links (product, company, resources, legal)');
    console.log('  • Social (social media links)');
    console.log('  • Newsletter (subscription form)');
    console.log('  • Settings (background, colors)');
    console.log('─────────────────────────────────────────');

  } catch (error) {
    console.error('❌ Error seeding header/footer content:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedHeaderFooter()
  .then(() => {
    console.log('\n✨ Header and Footer seeding completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to seed:', error);
    process.exit(1);
  });
