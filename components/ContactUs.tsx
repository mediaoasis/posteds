import React, { useState, useEffect } from 'react';
import { ArrowLeft, Mail, MessageSquare, Phone, MapPin, Send, CheckCircle, Loader2 } from 'lucide-react';
import SEO from './SEO';
import { getSEOConfig, getSEOConfigSync, PageSEO } from '../config/seo.config';

interface ContactUsProps {
  onBack: () => void;
  onNavigate?: (page: 'faq') => void;
  isAuthenticated?: boolean;
  onDashboard?: () => void;
}

interface PageContent {
  [section: string]: {
    [key: string]: any;
  };
}

const ContactUs: React.FC<ContactUsProps> = ({ onBack, onNavigate, isAuthenticated = false, onDashboard }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<PageContent>({});
  const [contentLoading, setContentLoading] = useState(true);
  const [seo, setSeo] = useState<PageSEO>(getSEOConfigSync('contact'));

  useEffect(() => {
    getSEOConfig('contact', 'en').then(setSeo);
  }, []);

  useEffect(() => {
    const fetchPageContent = async () => {
      try {
        const response = await fetch('/api/pages/contact');
        
        if (response.ok) {
          const data = await response.json();
          const contentMap: PageContent = {};
          
          data.forEach((item: any) => {
            if (!contentMap[item.section]) {
              contentMap[item.section] = {};
            }
            
            if (item.contentType === 'json') {
              contentMap[item.section][item.contentKey] = JSON.parse(item.contentValue);
            } else {
              contentMap[item.section][item.contentKey] = item.contentValue;
            }
          });
          
          setContent(contentMap);
        }
      } catch (error) {
        console.error('Error fetching contact content:', error);
      } finally {
        setContentLoading(false);
      }
    };

    fetchPageContent();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate submission
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
      
      // Reset success message after 5 seconds
      setTimeout(() => setSubmitted(false), 5000);
    }, 1000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (contentLoading) {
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
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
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
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">Posteds</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            {content.header?.title || 'Get in'} <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{content.header?.title_highlight || 'Touch'}</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {content.header?.subtitle || "Have a question or need help? We're here for you 24/7."}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {/* Contact Cards */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">{content.contact_email?.title || 'Email Us'}</h3>
            <p className="text-slate-600 text-sm mb-3">{content.contact_email?.subtitle || 'Our support team is ready to help'}</p>
            <a href={`mailto:${content.contact_email?.email || 'support@posteds.net'}`} className="text-indigo-600 hover:text-indigo-700 font-medium">
              {content.contact_email?.email || 'support@posteds.net'}
            </a>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">{content.contact_chat?.title || 'Live Chat'}</h3>
            <p className="text-slate-600 text-sm mb-3">{content.contact_chat?.subtitle || 'Chat with us in real-time'}</p>
            <button className="text-purple-600 hover:text-purple-700 font-medium">
              {content.contact_chat?.cta || 'Start Chat'}
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Phone className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">{content.contact_phone?.title || 'Call Us'}</h3>
            <p className="text-slate-600 text-sm mb-3">{content.contact_phone?.hours || 'Monday - Friday, 9AM - 6PM'}</p>
            <a href={`tel:${content.contact_phone?.phone || '+966123456789'}`} className="text-pink-600 hover:text-pink-700 font-medium">
              {content.contact_phone?.phone || '+966 12 345 6789'}
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">{content.form?.title || 'Send us a Message'}</h2>
            
            {submitted && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-green-800 font-medium">{content.form?.success_message || "Message sent successfully! We'll get back to you soon."}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">
                  {content.form?.name_label || 'Your Name'}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder={content.form?.name_placeholder || 'John Doe'}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                  {content.form?.email_label || 'Email Address'}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-semibold text-slate-700 mb-2">
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  <option value="">Select a subject</option>
                  <option value="general">General Inquiry</option>
                  <option value="technical">Technical Support</option>
                  <option value="billing">Billing Question</option>
                  <option value="feature">Feature Request</option>
                  <option value="partnership">Partnership Opportunity</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-semibold text-slate-700 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                  placeholder="Tell us how we can help you..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Additional Info */}
          <div className="space-y-8">
            {/* Office Location */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-2">Our Office</h3>
                  <p className="text-slate-600 leading-relaxed">
                    King Fahd Road<br />
                    Riyadh, Saudi Arabia<br />
                    12345
                  </p>
                </div>
              </div>
            </div>

            {/* Business Hours */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h3 className="font-bold text-slate-900 mb-4">Business Hours</h3>
              <div className="space-y-2 text-slate-600">
                <div className="flex justify-between">
                  <span>Monday - Friday</span>
                  <span className="font-medium">9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Saturday</span>
                  <span className="font-medium">10:00 AM - 4:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday</span>
                  <span className="font-medium text-red-600">Closed</span>
                </div>
              </div>
            </div>

            {/* FAQ Link */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-sm p-8 text-white">
              <h3 className="font-bold text-xl mb-2">Looking for quick answers?</h3>
              <p className="text-indigo-100 mb-4">
                Check out our FAQ section for instant solutions to common questions.
              </p>
              <button 
                onClick={() => onNavigate?.('faq')}
                className="px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
              >
                Visit FAQ
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-400 text-sm">© 2026 Posteds. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default ContactUs;
