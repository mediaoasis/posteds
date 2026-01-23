const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const faqContent = [
  // Header Section
  {
    pageId: 'faq',
    section: 'header',
    contentKey: 'title',
    contentValue: 'Frequently Asked',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'faq',
    section: 'header',
    contentKey: 'title_highlight',
    contentValue: 'Questions',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'faq',
    section: 'header',
    contentKey: 'subtitle',
    contentValue: "Find answers to common questions about Posteds. Can't find what you're looking for? Contact our support team.",
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'faq',
    section: 'header',
    contentKey: 'search_placeholder',
    contentValue: 'Search for answers...',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  
  // FAQ Categories
  {
    pageId: 'faq',
    section: 'categories',
    contentKey: 'items',
    contentValue: JSON.stringify([
      {
        title: 'Getting Started',
        icon: '🚀',
        items: [
          {
            question: 'What is Posteds?',
            answer: 'Posteds is an AI-powered social media management platform that helps you create, schedule, and analyze content across multiple social media platforms.'
          },
          {
            question: 'How do I get started?',
            answer: 'Simply sign up for a free account, connect your social media accounts, define your brand DNA, and start generating content.'
          },
          {
            question: 'Which social media platforms are supported?',
            answer: 'Posteds currently supports Instagram, Facebook, and Twitter.'
          }
        ]
      },
      {
        title: 'Pricing & Plans',
        icon: '💰',
        items: [
          {
            question: 'What are the different pricing plans?',
            answer: 'We offer four plans: Free (SR0/month with 100 posts), Pro (SR100/month with 1,000 posts), Business (SR300/month with 5,000 posts), and Enterprise (SR1,000/month with unlimited posts).'
          },
          {
            question: 'Can I try Posteds before purchasing?',
            answer: 'Yes! Our Free plan gives you 100 posts to explore all features. No credit card required.'
          },
          {
            question: 'How does the credit system work?',
            answer: 'Each post you generate or publish uses credits. Credits refresh monthly based on your plan.'
          }
        ]
      },
      {
        title: 'Features & Capabilities',
        icon: '⚡',
        items: [
          {
            question: 'What is Brand DNA?',
            answer: 'Brand DNA is your brand\'s unique identity profile that includes your voice, values, target audience, and content preferences.'
          },
          {
            question: 'How does AI content generation work?',
            answer: 'Our AI analyzes your Brand DNA, current trends, and best practices to create engaging, platform-optimized content.'
          },
          {
            question: 'Can I schedule posts in advance?',
            answer: 'Yes! Our Smart Scheduling feature lets you plan posts days, weeks, or months ahead.'
          }
        ]
      },
      {
        title: 'Support & Help',
        icon: '💬',
        items: [
          {
            question: 'How can I get help if I\'m stuck?',
            answer: 'We offer multiple support channels: email support, live chat (Pro plans and above), comprehensive documentation, and video tutorials.'
          },
          {
            question: 'What are your support hours?',
            answer: 'Email support is available 24/7 with responses within 24 hours. Live chat is available Monday-Friday, 9 AM - 6 PM (GMT+3).'
          }
        ]
      }
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  }
];

async function main() {
  console.log('Seeding FAQ content...');
  
  for (const item of faqContent) {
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
  
  console.log('FAQ content seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
