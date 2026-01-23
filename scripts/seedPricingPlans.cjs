/**
 * Seed script for pricing plans data
 * Creates default pricing plans in English
 * Run with: node scripts/seedPricingPlans.cjs
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const defaultPlans = [
  {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started',
    priceMonthly: 'FREE',
    priceYearly: 'FREE',
    periodMonthly: 'forever',
    periodYearly: 'forever',
    features: [
      '300 AI credits/month',
      '1 social account',
      'Basic analytics',
      'Post scheduling',
      'Community support'
    ],
    cta: 'Get Started',
    color: 'slate',
    icon: 'Sparkles',
    highlighted: false
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For serious content creators',
    priceMonthly: 'SR 100',
    priceYearly: 'SR 90',
    periodMonthly: '/month',
    periodYearly: '/month (billed yearly)',
    features: [
      '1,000 AI credits/month',
      '5 social accounts',
      'Advanced analytics',
      'Priority scheduling',
      'Email support',
      'Brand DNA analysis'
    ],
    cta: 'Upgrade to Pro',
    color: 'indigo',
    icon: 'Zap',
    highlighted: true
  },
  {
    id: 'business',
    name: 'Business',
    description: 'For growing businesses',
    priceMonthly: 'SR 350',
    priceYearly: 'SR 290',
    periodMonthly: '/month',
    periodYearly: '/month (billed yearly)',
    features: [
      '10,000 AI credits/month',
      '15 social accounts',
      'Premium analytics',
      'Team collaboration',
      'API access',
      'Custom branding',
      'Priority support'
    ],
    cta: 'Upgrade to Business',
    color: 'purple',
    icon: 'Crown',
    highlighted: false
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large organizations',
    priceMonthly: 'SR 1,000',
    priceYearly: 'SR 850',
    periodMonthly: '/month',
    periodYearly: '/month (billed yearly)',
    features: [
      'Unlimited AI credits',
      'Unlimited accounts',
      'Enterprise analytics',
      'Dedicated account manager',
      'Custom integrations',
      'SLA guarantee',
      'White-label options',
      '24/7 support'
    ],
    cta: 'Contact Sales',
    color: 'emerald',
    icon: 'Building2',
    highlighted: false
  }
];

async function seedPricingPlans() {
  try {
    console.log('🌱 Starting pricing plans seed...');
    
    // Seed English pricing plans
    console.log('📝 Creating English pricing plans...');
    const enResult = await prisma.pageContent.upsert({
      where: {
        pageId_section_contentKey_language: {
          pageId: 'home',
          section: 'pricing',
          contentKey: 'plans',
          language: 'en'
        }
      },
      create: {
        pageId: 'home',
        section: 'pricing',
        contentKey: 'plans',
        contentValue: JSON.stringify(defaultPlans),
        contentType: 'json',
        language: 'en',
        isActive: true
      },
      update: {
        contentValue: JSON.stringify(defaultPlans),
        updatedAt: new Date()
      }
    });
    
    console.log('✅ English pricing plans created/updated');
    
    // Create Arabic translations (basic structure, needs proper translation)
    const arPlans = defaultPlans.map(plan => ({
      ...plan,
      name: plan.name, // Keep English for now - admin can translate
      description: plan.description, // Keep English for now
      priceMonthly: plan.id === 'free' ? 'مجاني' : plan.priceMonthly.replace('SR', 'ريال'),
      priceYearly: plan.id === 'free' ? 'مجاني' : plan.priceYearly.replace('SR', 'ريال'),
      periodMonthly: plan.id === 'free' ? 'للأبد' : '/شهر',
      periodYearly: plan.id === 'free' ? 'للأبد' : '/شهر (فاتورة سنوية)',
      cta: plan.id === 'free' ? 'ابدأ الآن' : 
           plan.id === 'enterprise' ? 'اتصل بالمبيعات' : 
           `الترقية إلى ${plan.name}`
    }));
    
    console.log('📝 Creating Arabic pricing plans...');
    await prisma.pageContent.upsert({
      where: {
        pageId_section_contentKey_language: {
          pageId: 'home',
          section: 'pricing',
          contentKey: 'plans',
          language: 'ar'
        }
      },
      create: {
        pageId: 'home',
        section: 'pricing',
        contentKey: 'plans',
        contentValue: JSON.stringify(arPlans),
        contentType: 'json',
        language: 'ar',
        isActive: true
      },
      update: {
        contentValue: JSON.stringify(arPlans),
        updatedAt: new Date()
      }
    });
    
    console.log('✅ Arabic pricing plans created/updated');
    
    // Create Spanish translations (basic structure, needs proper translation)
    const esPlans = defaultPlans.map(plan => ({
      ...plan,
      name: plan.name, // Keep English for now - admin can translate
      description: plan.description, // Keep English for now
      periodMonthly: plan.id === 'free' ? 'para siempre' : '/mes',
      periodYearly: plan.id === 'free' ? 'para siempre' : '/mes (facturado anualmente)',
      cta: plan.id === 'free' ? 'Comenzar' : 
           plan.id === 'enterprise' ? 'Contactar Ventas' : 
           `Actualizar a ${plan.name}`
    }));
    
    console.log('📝 Creating Spanish pricing plans...');
    await prisma.pageContent.upsert({
      where: {
        pageId_section_contentKey_language: {
          pageId: 'home',
          section: 'pricing',
          contentKey: 'plans',
          language: 'es'
        }
      },
      create: {
        pageId: 'home',
        section: 'pricing',
        contentKey: 'plans',
        contentValue: JSON.stringify(esPlans),
        contentType: 'json',
        language: 'es',
        isActive: true
      },
      update: {
        contentValue: JSON.stringify(esPlans),
        updatedAt: new Date()
      }
    });
    
    console.log('✅ Spanish pricing plans created/updated');
    
    console.log('\n✅ Pricing plans seed completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Created ${defaultPlans.length} pricing plans per language`);
    console.log(`   - Languages: English, Arabic, Spanish`);
    console.log(`   - Plans: ${defaultPlans.map(p => p.name).join(', ')}`);
    console.log('\n💡 You can now manage these plans through the Admin Pricing Manager');
    
  } catch (error) {
    console.error('❌ Error seeding pricing plans:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed
seedPricingPlans()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
