const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const contactContent = [
  // Header Section
  {
    pageId: 'contact',
    section: 'header',
    contentKey: 'title',
    contentValue: 'Get in',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'header',
    contentKey: 'title_highlight',
    contentValue: 'Touch',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'header',
    contentKey: 'subtitle',
    contentValue: "Have a question or need help? We're here for you 24/7.",
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  
  // Contact Email
  {
    pageId: 'contact',
    section: 'contact_email',
    contentKey: 'title',
    contentValue: 'Email Us',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'contact_email',
    contentKey: 'subtitle',
    contentValue: 'Our support team is ready to help',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'contact_email',
    contentKey: 'email',
    contentValue: 'support@posteds.net',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  
  // Contact Chat
  {
    pageId: 'contact',
    section: 'contact_chat',
    contentKey: 'title',
    contentValue: 'Live Chat',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'contact_chat',
    contentKey: 'subtitle',
    contentValue: 'Chat with us in real-time',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'contact_chat',
    contentKey: 'cta',
    contentValue: 'Start Chat',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  
  // Contact Phone
  {
    pageId: 'contact',
    section: 'contact_phone',
    contentKey: 'title',
    contentValue: 'Call Us',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'contact_phone',
    contentKey: 'hours',
    contentValue: 'Monday - Friday, 9AM - 6PM',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'contact_phone',
    contentKey: 'phone',
    contentValue: '+966 12 345 6789',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  
  // Form Labels
  {
    pageId: 'contact',
    section: 'form',
    contentKey: 'title',
    contentValue: 'Send us a Message',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'form',
    contentKey: 'success_message',
    contentValue: "Message sent successfully! We'll get back to you soon.",
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'form',
    contentKey: 'name_label',
    contentValue: 'Your Name',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'form',
    contentKey: 'name_placeholder',
    contentValue: 'John Doe',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'contact',
    section: 'form',
    contentKey: 'email_label',
    contentValue: 'Email Address',
    contentType: 'text',
    language: 'en',
    isActive: true
  }
];

async function main() {
  console.log('Seeding Contact content...');
  
  for (const item of contactContent) {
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
  
  console.log('Contact content seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
