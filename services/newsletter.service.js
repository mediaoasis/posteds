import { PrismaClient } from '@prisma/client';
import emailService from './emailService.js';

const prisma = new PrismaClient();

/**
 * Subscribe to newsletter
 */
async function subscribeToNewsletter(data) {
  try {
    const { email, name, source = 'footer', ipAddress, userAgent } = data;

    // Validate email
    if (!email || !email.includes('@')) {
      throw new Error('Valid email is required');
    }

    // Check if already subscribed
    const existing = await prisma.newsletter.findUnique({
      where: { email }
    });

    if (existing) {
      if (existing.status === 'active') {
        return { 
          success: true, 
          message: 'You are already subscribed to our newsletter',
          alreadySubscribed: true 
        };
      } else if (existing.status === 'unsubscribed') {
        // Reactivate subscription
        const updated = await prisma.newsletter.update({
          where: { email },
          data: {
            status: 'active',
            name: name || existing.name,
            source,
            confirmedAt: new Date(),
            unsubscribedAt: null,
            updatedAt: new Date()
          }
        });

        await sendWelcomeEmail(email, name || existing.name);

        return { 
          success: true, 
          message: 'Welcome back! Your subscription has been reactivated',
          subscription: updated,
          reactivated: true
        };
      }
    }

    // Create new subscription
    const subscription = await prisma.newsletter.create({
      data: {
        email,
        name,
        source,
        ipAddress,
        userAgent,
        status: 'active',
        confirmedAt: new Date()
      }
    });

    // Send welcome email
    await sendWelcomeEmail(email, name);

    // Log subscription
    await prisma.emailLog.create({
      data: {
        recipient: email,
        subject: 'Welcome to Posteds Newsletter',
        type: 'newsletter_welcome',
        status: 'sent',
        metadata: JSON.stringify({ source, name })
      }
    });

    return { 
      success: true, 
      message: 'Successfully subscribed! Check your email for confirmation',
      subscription 
    };
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    throw error;
  }
}

/**
 * Send welcome email to new subscriber
 */
async function sendWelcomeEmail(email, name) {
  try {
    await emailService.sendEmail({
      to: email,
      subject: '🎉 Welcome to Posteds Newsletter!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 32px;">🚀 Welcome to Posteds!</h1>
          </div>
          
          <div style="background: white; padding: 40px 20px;">
            <p style="color: #4b5563; font-size: 18px; line-height: 1.6;">
              ${name ? `Hi ${name},` : 'Hello there!'}
            </p>
            
            <p style="color: #4b5563; line-height: 1.6;">
              Thank you for subscribing to our newsletter! You're now part of our community of social media enthusiasts 
              who receive:
            </p>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <ul style="color: #4b5563; line-height: 2; margin: 0; padding-left: 20px;">
                <li>📊 <strong>Weekly social media tips</strong> and best practices</li>
                <li>🎯 <strong>Exclusive content strategies</strong> from experts</li>
                <li>💡 <strong>Product updates</strong> and new features</li>
                <li>🎁 <strong>Special offers</strong> and early access</li>
                <li>📈 <strong>Industry insights</strong> and trends</li>
              </ul>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6;">
              We promise to send only valuable content and never spam your inbox. You can unsubscribe anytime with one click.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://posteds.net/dashboard" 
                 style="background: #3b82f6; color: white; padding: 14px 28px; text-decoration: none; 
                        border-radius: 6px; display: inline-block; font-weight: bold;">
                Get Started with Posteds
              </a>
            </div>
            
            <div style="background: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6;">
              <p style="color: #1e40af; margin: 0; line-height: 1.6;">
                <strong>🎁 Special Welcome Offer:</strong><br>
                Get 500 bonus credits when you upgrade to any paid plan within the next 7 days!
              </p>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6; margin-top: 30px;">
              Questions? Just reply to this email - we'd love to hear from you!
            </p>
            
            <p style="color: #4b5563; line-height: 1.6;">
              Best regards,<br>
              <strong>The Posteds Team</strong>
            </p>
          </div>
          
          <div style="background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px;">
            <p style="color: #6b7280; font-size: 14px; margin: 10px 0;">
              <a href="https://twitter.com/Posteds" style="color: #3b82f6; text-decoration: none; margin: 0 10px;">Twitter</a> |
              <a href="https://facebook.com/Posteds" style="color: #3b82f6; text-decoration: none; margin: 0 10px;">Facebook</a> |
              <a href="https://instagram.com/Posteds" style="color: #3b82f6; text-decoration: none; margin: 0 10px;">Instagram</a>
            </p>
            
            <p style="color: #9ca3af; font-size: 12px; line-height: 1.4; margin: 15px 0;">
              Posteds - Your AI-Powered Social Media Companion<br>
              123 Business Ave, San Francisco, CA 94105
            </p>
            
            <p style="color: #9ca3af; font-size: 12px; margin: 10px 0;">
              <a href="{{unsubscribe_url}}" style="color: #9ca3af; text-decoration: underline;">Unsubscribe</a>
            </p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Failed to send welcome email:', error);
    throw error;
  }
}

/**
 * Unsubscribe from newsletter
 */
async function unsubscribeFromNewsletter(email) {
  try {
    const subscription = await prisma.newsletter.update({
      where: { email },
      data: {
        status: 'unsubscribed',
        unsubscribedAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Send goodbye email
    await emailService.sendEmail({
      to: email,
      subject: 'You\'ve been unsubscribed - Posteds',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <h2 style="color: #4b5563;">We're sorry to see you go</h2>
          
          <p style="color: #6b7280; line-height: 1.6;">
            You have been successfully unsubscribed from the Posteds newsletter.
          </p>
          
          <p style="color: #6b7280; line-height: 1.6;">
            If this was a mistake, you can <a href="https://posteds.net" style="color: #3b82f6;">resubscribe anytime</a>.
          </p>
          
          <p style="color: #6b7280; line-height: 1.6;">
            We'd love to hear why you unsubscribed. Your feedback helps us improve:
            <a href="https://posteds.net/feedback" style="color: #3b82f6;">Share Feedback</a>
          </p>
          
          <p style="color: #9ca3af; font-size: 12px; margin-top: 30px;">
            You will no longer receive promotional emails from Posteds.
          </p>
        </div>
      `
    });

    return { success: true, message: 'Successfully unsubscribed' };
  } catch (error) {
    console.error('Error unsubscribing:', error);
    throw error;
  }
}

/**
 * Get newsletter subscribers (admin only)
 */
async function getSubscribers(filters = {}) {
  try {
    const { status, source, limit = 50, offset = 0 } = filters;

    const where = {};
    if (status) where.status = status;
    if (source) where.source = source;

    const subscribers = await prisma.newsletter.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.newsletter.count({ where });

    // Get stats
    const stats = {
      total: await prisma.newsletter.count(),
      active: await prisma.newsletter.count({ where: { status: 'active' } }),
      unsubscribed: await prisma.newsletter.count({ where: { status: 'unsubscribed' } }),
      bounced: await prisma.newsletter.count({ where: { status: 'bounced' } })
    };

    return { subscribers, total, stats };
  } catch (error) {
    console.error('Error fetching subscribers:', error);
    throw error;
  }
}

export {
  subscribeToNewsletter,
  unsubscribeFromNewsletter,
  getSubscribers,
  sendWelcomeEmail
};
