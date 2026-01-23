import { PrismaClient } from '@prisma/client';
import emailService from './emailService.js';

const prisma = new PrismaClient();

/**
 * Submit a contact form
 */
async function submitContactForm(data) {
  try {
    const { name, email, subject, message, phone, company, ipAddress, userAgent } = data;

    // Validate required fields
    if (!name || !email || !message) {
      throw new Error('Name, email, and message are required');
    }

    // Create contact form entry
    const contact = await prisma.contactForm.create({
      data: {
        name,
        email,
        subject: subject || 'Contact Form Submission',
        message,
        phone,
        company,
        ipAddress,
        userAgent,
        status: 'new',
        priority: 'normal',
        source: 'website'
      }
    });

    // Send notification email to admin
    try {
      await emailService.sendEmail({
        to: process.env.ADMIN_EMAIL || 'admin@posteds.net',
        subject: `New Contact Form: ${subject || 'General Inquiry'}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #3b82f6;">New Contact Form Submission</h2>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>From:</strong> ${name} (${email})</p>
              ${company ? `<p><strong>Company:</strong> ${company}</p>` : ''}
              ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
              <p><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
            </div>
            
            <div style="background: white; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
              <h3 style="color: #1f2937; margin-top: 0;">Message:</h3>
              <p style="color: #4b5563; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>
            
            <div style="margin-top: 20px; padding: 15px; background: #eff6ff; border-radius: 8px;">
              <p style="margin: 0; color: #1e40af;">
                <strong>Submission ID:</strong> ${contact.id}<br>
                <strong>Submitted:</strong> ${new Date().toLocaleString()}
              </p>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
              Reply directly to this email to respond to ${name}.
            </p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Failed to send contact notification email:', emailError);
      // Don't fail the contact submission if email fails
    }

    // Send confirmation email to user
    try {
      await emailService.sendEmail({
        to: email,
        subject: 'We received your message - Posteds',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #3b82f6;">Thank you for contacting us!</h2>
            
            <p style="color: #4b5563; line-height: 1.6;">
              Hi ${name},
            </p>
            
            <p style="color: #4b5563; line-height: 1.6;">
              We've received your message and our team will get back to you within 24 hours.
            </p>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #1f2937; margin-top: 0;">Your Message:</h3>
              <p style="color: #6b7280; margin: 5px 0;"><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
              <p style="color: #4b5563; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6;">
              In the meantime, feel free to explore our <a href="https://posteds.net/help" style="color: #3b82f6;">Help Center</a> 
              or check out our <a href="https://posteds.net/faq" style="color: #3b82f6;">FAQ</a>.
            </p>
            
            <p style="color: #4b5563; line-height: 1.6;">
              Best regards,<br>
              <strong>The Posteds Team</strong>
            </p>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
            
            <p style="color: #9ca3af; font-size: 12px; line-height: 1.4;">
              Reference ID: ${contact.id}<br>
              This is an automated confirmation. Please do not reply to this email.
            </p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    return contact;
  } catch (error) {
    console.error('Error submitting contact form:', error);
    throw error;
  }
}

/**
 * Get all contact forms (admin only)
 */
async function getContactForms(filters = {}) {
  try {
    const { status, priority, limit = 50, offset = 0 } = filters;

    const where = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const contacts = await prisma.contactForm.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.contactForm.count({ where });

    return { contacts, total };
  } catch (error) {
    console.error('Error fetching contact forms:', error);
    throw error;
  }
}

/**
 * Update contact form status (admin only)
 */
async function updateContactStatus(id, updates) {
  try {
    const contact = await prisma.contactForm.update({
      where: { id },
      data: {
        ...updates,
        updatedAt: new Date()
      }
    });

    return contact;
  } catch (error) {
    console.error('Error updating contact form:', error);
    throw error;
  }
}

/**
 * Delete contact form (admin only)
 */
async function deleteContactForm(id) {
  try {
    await prisma.contactForm.delete({
      where: { id }
    });

    return { success: true };
  } catch (error) {
    console.error('Error deleting contact form:', error);
    throw error;
  }
}

export {
  submitContactForm,
  getContactForms,
  updateContactStatus,
  deleteContactForm
};
