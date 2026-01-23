const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const policiesContent = [
  // Terms of Service Sections
  {
    pageId: 'policies',
    section: 'terms_section1',
    contentKey: 'content',
    contentValue: 'By accessing and using Posteds ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these terms, please do not use our Service.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section2',
    contentKey: 'content',
    contentValue: 'Posteds provides AI-powered social media management tools, including content generation, scheduling, analytics, and multi-platform publishing. The Service is provided "as is" and we reserve the right to modify, suspend, or discontinue any aspect of the Service at any time.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section3',
    contentKey: 'content',
    contentValue: 'You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section4',
    contentKey: 'content',
    contentValue: 'You retain all rights to the content you create and publish through Posteds. By using our Service, you grant us a license to host, store, and transmit your content as necessary to provide the Service. You are solely responsible for the content you publish and must ensure it complies with all applicable laws and regulations.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section5',
    contentKey: 'content',
    contentValue: 'Some aspects of the Service are provided on a subscription basis. Subscription fees are charged in advance and are non-refundable. We reserve the right to change our pricing with 30 days notice to existing subscribers.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section6',
    contentKey: 'intro',
    contentValue: 'You may not use Posteds to:',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section6',
    contentKey: 'prohibited_items',
    contentValue: JSON.stringify([
      'Violate any laws or regulations',
      'Infringe on intellectual property rights',
      'Distribute spam or malicious content',
      'Impersonate others or provide false information',
      "Interfere with the Service's security features",
      'Attempt to gain unauthorized access to systems'
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section7',
    contentKey: 'content',
    contentValue: 'Posteds shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the Service. Our total liability shall not exceed the amount you paid for the Service in the past 12 months.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'policies',
    section: 'terms_section8',
    contentKey: 'content',
    contentValue: 'We may terminate or suspend your account immediately, without prior notice, for any breach of these Terms. Upon termination, your right to use the Service will immediately cease.',
    contentType: 'text',
    language: 'en',
    isActive: true
  }
];

async function main() {
  console.log('Seeding Policies content...');
  
  for (const item of policiesContent) {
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
  
  console.log('Policies content seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
