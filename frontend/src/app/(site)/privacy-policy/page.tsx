import { Metadata } from 'next';
import Link from 'next/link';
import { Shield, Lock, Heart, AlertTriangle, Users, Database, Eye, Bell } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy | Mental Wellness Platform',
  description: 'Learn how we protect your privacy and handle your mental health data with care and confidentiality.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen pt-[100px] bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center justify-center rounded-full bg-primary/10 p-3">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="text-lg text-muted-foreground">
              Your privacy and mental wellness are our top priorities. This policy explains how we collect, use, and protect your personal information.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Last updated: <time dateTime="2025-11-11">November 11, 2025</time>
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          
          {/* Key Highlights */}
          <div className="mb-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <Lock className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">End-to-End Encryption</h3>
              <p className="text-sm text-muted-foreground">
                Your journal entries and chat messages are encrypted to ensure maximum privacy.
              </p>
            </div>
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <Heart className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">Mental Health First</h3>
              <p className="text-sm text-muted-foreground">
                We follow strict ethical guidelines for handling sensitive mental health data.
              </p>
            </div>
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <AlertTriangle className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">Emergency Protocols</h3>
              <p className="text-sm text-muted-foreground">
                In crisis situations, we may share necessary information with designated contacts.
              </p>
            </div>
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <Eye className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">Full Transparency</h3>
              <p className="text-sm text-muted-foreground">
                You have complete control and visibility over your data at all times.
              </p>
            </div>
          </div>

          {/* Policy Sections */}
          <div className="space-y-8">
            
            {/* Section 1 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Database className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">1. Information We Collect</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Personal Information</h3>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Name, email address, and contact information</li>
                    <li>Date of birth and demographic information (optional)</li>
                    <li>Profile preferences and settings</li>
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Mental Wellness Data</h3>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Journal entries and personal reflections</li>
                    <li>Chat conversations with AI wellness assistant</li>
                    <li>Mood tracking and assessment responses</li>
                    <li>Wellness activities and progress data</li>
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Emergency Contact Information</h3>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Designated emergency contacts (name, phone, relationship)</li>
                    <li>Home counselor or therapist contact details (if provided)</li>
                    <li>Crisis support preferences</li>
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Technical Data</h3>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Device information and IP address</li>
                    <li>Usage patterns and feature interactions</li>
                    <li>Log data for security and troubleshooting</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Heart className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">2. How We Use Your Information</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  We use your information exclusively to provide and improve our mental wellness services:
                </p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li>To provide personalized wellness recommendations and support</li>
                  <li>To track your mental health journey and progress over time</li>
                  <li>To power AI-driven conversations and insights</li>
                  <li>To conduct mental health assessments and generate reports</li>
                  <li>To send wellness reminders and motivational content (with your consent)</li>
                  <li>To improve our platform based on aggregated, anonymized usage patterns</li>
                  <li>To ensure platform security and prevent abuse</li>
                </ul>
                <div className="mt-6 rounded-md bg-primary/5 p-4">
                  <p className="text-sm font-medium text-foreground">
                    <strong>We will NEVER:</strong>
                  </p>
                  <ul className="ml-6 mt-2 list-disc space-y-1 text-sm">
                    <li>Sell your mental health data to third parties</li>
                    <li>Use your data for targeted advertising</li>
                    <li>Share your information without your explicit consent (except in emergencies)</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 3 - Emergency Sharing */}
            <section className="rounded-lg border border-amber-200 bg-amber-50/50 p-8 shadow-sm dark:border-amber-900 dark:bg-amber-950/20">
              <div className="mb-4 flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-500" />
                <h2 className="text-2xl font-semibold">3. Emergency Data Sharing Policy</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm font-medium text-foreground">
                  Your safety is our paramount concern. In specific circumstances, we may share limited information with your designated contacts:
                </p>
                
                <div>
                  <h3 className="mb-2 font-medium text-foreground">When We May Share Information</h3>
                  <ul className="ml-6 list-disc space-y-2 text-sm">
                    <li>
                      <strong>Imminent Risk:</strong> When our AI or manual review detects signs of imminent self-harm or harm to others
                    </li>
                    <li>
                      <strong>Crisis Detection:</strong> When assessment results indicate severe mental health crisis requiring immediate intervention
                    </li>
                    <li>
                      <strong>User Request:</strong> When you explicitly request us to contact your emergency contacts
                    </li>
                    <li>
                      <strong>Legal Obligation:</strong> When required by law or court order to prevent serious harm
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-medium text-foreground">Who We May Contact</h3>
                  <ul className="ml-6 list-disc space-y-2 text-sm">
                    <li><strong>Emergency Contacts:</strong> Family members or friends you've designated in your profile</li>
                    <li><strong>Home Counselor/Therapist:</strong> Your designated mental health professional (if provided)</li>
                    <li><strong>Crisis Services:</strong> Local emergency services or crisis hotlines when immediate intervention is needed</li>
                    <li><strong>Educational Institution:</strong> Campus counseling services (if you're a student and have opted in)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-medium text-foreground">What Information We Share</h3>
                  <p className="mb-2 text-sm">
                    In emergency situations, we share only the minimum necessary information:
                  </p>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Your name and contact information</li>
                    <li>Nature and severity of the concern</li>
                    <li>Relevant context from recent assessments or conversations</li>
                    <li>Recommended actions or resources</li>
                  </ul>
                  <p className="mt-2 text-sm italic">
                    We do NOT share your complete journal history or all chat transcripts—only information directly relevant to the emergency.
                  </p>
                </div>

                <div className="mt-4 rounded-md bg-background p-4">
                  <p className="text-sm font-medium text-foreground">
                    💡 You can manage your emergency contacts and sharing preferences in your Profile Settings at any time.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 4 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Lock className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">4. Data Security & Protection</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  We implement industry-leading security measures to protect your sensitive mental health data:
                </p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li><strong>Encryption:</strong> All data is encrypted in transit (TLS/SSL) and at rest (AES-256)</li>
                  <li><strong>Access Controls:</strong> Strict role-based access with multi-factor authentication for staff</li>
                  <li><strong>Anonymization:</strong> Personal identifiers are separated from mental health data where possible</li>
                  <li><strong>Regular Audits:</strong> Independent security audits and vulnerability assessments</li>
                  <li><strong>HIPAA Compliance:</strong> We follow HIPAA guidelines for handling health information</li>
                  <li><strong>Secure Infrastructure:</strong> Data stored in SOC 2 certified cloud environments</li>
                </ul>
              </div>
            </section>

            {/* Section 5 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Users className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">5. Third-Party Services</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  We work with trusted partners to provide our services. These third parties have limited access to your data:
                </p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li><strong>AI Service Providers:</strong> For natural language processing (data is anonymized)</li>
                  <li><strong>Cloud Hosting:</strong> Secure servers to store and process your data</li>
                  <li><strong>Analytics Tools:</strong> Anonymized usage data to improve user experience</li>
                  <li><strong>Email Services:</strong> For account notifications and wellness reminders</li>
                </ul>
                <p className="text-sm">
                  All third parties are contractually bound to maintain confidentiality and comply with applicable privacy laws.
                </p>
              </div>
            </section>

            {/* Section 6 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Eye className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">6. Your Rights & Control</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">You have complete control over your personal information:</p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li><strong>Access:</strong> View all data we have collected about you</li>
                  <li><strong>Edit:</strong> Update or correct your personal information at any time</li>
                  <li><strong>Export:</strong> Download your data in a portable format</li>
                  <li><strong>Delete:</strong> Request complete deletion of your account and data</li>
                  <li><strong>Opt-Out:</strong> Control marketing communications and data collection preferences</li>
                  <li><strong>Portability:</strong> Transfer your data to another service</li>
                </ul>
                <p className="text-sm">
                  To exercise these rights, visit your <Link href="/profile" className="font-medium text-primary underline-offset-4 hover:underline">Profile Settings</Link> or contact us at{' '}
                  <a href="mailto:privacy@mentalwellness.com" className="font-medium text-primary underline-offset-4 hover:underline">
                    privacy@mentalwellness.com
                  </a>
                </p>
              </div>
            </section>

            {/* Section 7 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Bell className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">7. Data Retention</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li><strong>Active Accounts:</strong> We retain your data as long as your account is active</li>
                  <li><strong>After Deletion:</strong> Data is permanently deleted within 30 days of account closure</li>
                  <li><strong>Legal Requirements:</strong> Some data may be retained longer if required by law</li>
                  <li><strong>Backups:</strong> Backup copies are deleted within 90 days</li>
                </ul>
              </div>
            </section>

            {/* Section 8 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">8. Children's Privacy</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  Our service is intended for users aged 13 and older. For users between 13-17, we require parental consent. 
                  We do not knowingly collect information from children under 13. If you believe a child under 13 has provided 
                  us with personal information, please contact us immediately.
                </p>
              </div>
            </section>

            {/* Section 9 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">9. International Users</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  If you access our service from outside the United States, your data may be transferred to and processed 
                  in the U.S. We comply with applicable data protection laws including GDPR for EU users and other regional 
                  privacy regulations.
                </p>
              </div>
            </section>

            {/* Section 10 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">10. Changes to This Policy</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  We may update this privacy policy periodically to reflect changes in our practices or legal requirements. 
                  We will notify you of significant changes via email or through the platform. Continued use of our service 
                  after changes constitutes acceptance of the updated policy.
                </p>
              </div>
            </section>

            {/* Contact Section */}
            <section className="rounded-lg border border-primary/20 bg-primary/5 p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">Contact Us</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  If you have questions, concerns, or requests regarding this privacy policy or your data:
                </p>
                <div className="space-y-2 text-sm">
                  <p><strong>Email:</strong> <a href="mailto:privacy@mentalwellness.com" className="text-primary underline-offset-4 hover:underline">privacy@mentalwellness.com</a></p>
                  <p><strong>Data Protection Officer:</strong> <a href="mailto:dpo@mentalwellness.com" className="text-primary underline-offset-4 hover:underline">dpo@mentalwellness.com</a></p>
                  <p><strong>Support:</strong> <a href="mailto:support@mentalwellness.com" className="text-primary underline-offset-4 hover:underline">support@mentalwellness.com</a></p>
                </div>
                <p className="text-sm">
                  We typically respond to privacy inquiries within 48 hours.
                </p>
              </div>
            </section>

          </div>

          {/* Footer Navigation */}
          <div className="mt-12 flex flex-wrap justify-center gap-4 border-t pt-8 text-sm text-muted-foreground">
            <Link href="/terms" className="hover:text-foreground hover:underline">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/cookie-policy" className="hover:text-foreground hover:underline">
              Cookie Policy
            </Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-foreground hover:underline">
              Contact Support
            </Link>
            <span>•</span>
            <Link href="/" className="hover:text-foreground hover:underline">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}