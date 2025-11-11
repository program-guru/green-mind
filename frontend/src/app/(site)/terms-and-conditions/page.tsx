import { Metadata } from 'next';
import Link from 'next/link';
import { FileText, Shield, AlertTriangle, Users, Scale, Zap, Heart, Ban } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms and Conditions | Mental Wellness Platform',
  description: 'Terms of Service for our mental wellness platform. Understand your rights and responsibilities.',
};

export default function TermsAndConditionsPage() {
  return (
    <div className="min-h-screen pt-[100px] bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center justify-center rounded-full bg-primary/10 p-3">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Terms and Conditions
            </h1>
            <p className="text-lg text-muted-foreground">
              Please read these terms carefully before using our mental wellness platform. By accessing or using our service, you agree to be bound by these terms.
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
              <Heart className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">Wellness Support</h3>
              <p className="text-sm text-muted-foreground">
                Our platform provides mental wellness support, but is not a substitute for professional medical care.
              </p>
            </div>
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <Shield className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">Your Privacy Matters</h3>
              <p className="text-sm text-muted-foreground">
                We protect your data with encryption and follow strict confidentiality practices.
              </p>
            </div>
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <AlertTriangle className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">Emergency Situations</h3>
              <p className="text-sm text-muted-foreground">
                We may share information with emergency contacts in crisis situations for your safety.
              </p>
            </div>
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <Users className="mb-3 h-6 w-6 text-primary" />
              <h3 className="mb-2 font-semibold">Respectful Community</h3>
              <p className="text-sm text-muted-foreground">
                We maintain a safe, supportive environment for all users seeking mental wellness.
              </p>
            </div>
          </div>

          {/* Policy Sections */}
          <div className="space-y-8">
            
            {/* Section 1 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Scale className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">1. Acceptance of Terms</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  By creating an account, accessing, or using our mental wellness platform ("Service"), you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, please do not use the Service.
                </p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li>These Terms constitute a legally binding agreement between you and our platform</li>
                  <li>You must be at least 13 years old to use the Service (with parental consent if under 18)</li>
                  <li>You represent that you have the legal capacity to enter into this agreement</li>
                  <li>By using the Service, you also agree to our <Link href="/privacy-policy" className="font-medium text-primary underline-offset-4 hover:underline">Privacy Policy</Link></li>
                </ul>
              </div>
            </section>

            {/* Section 2 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Heart className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">2. Nature of Service</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-medium text-foreground">What We Provide</h3>
                  <ul className="ml-6 list-disc space-y-2 text-sm">
                    <li><strong>Digital Wellness Tools:</strong> Journal entries, mood tracking, and self-reflection features</li>
                    <li><strong>AI-Powered Support:</strong> Conversational assistance for mental wellness guidance</li>
                    <li><strong>Assessments:</strong> Self-evaluation tools to monitor mental health</li>
                    <li><strong>Educational Resources:</strong> Articles, exercises, and coping strategies</li>
                    <li><strong>Crisis Resources:</strong> Information about professional help and emergency services</li>
                  </ul>
                </div>
                
                <div className="mt-6 rounded-md border-2 border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
                  <div className="flex gap-3">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-500" />
                    <div>
                      <p className="mb-2 text-sm font-semibold text-foreground">
                        IMPORTANT: Not a Substitute for Professional Care
                      </p>
                      <ul className="ml-4 list-disc space-y-1 text-sm">
                        <li>This Service does NOT provide medical advice, diagnosis, or treatment</li>
                        <li>Our AI assistant is NOT a licensed therapist, counselor, or healthcare provider</li>
                        <li>The Service is NOT designed for emergency mental health crises</li>
                        <li>Always consult qualified healthcare professionals for medical concerns</li>
                        <li>If you're experiencing a mental health emergency, call your local emergency services (911 in the US) or crisis hotline immediately</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3 - Emergency Sharing */}
            <section className="rounded-lg border border-red-200 bg-red-50/50 p-8 shadow-sm dark:border-red-900 dark:bg-red-950/20">
              <div className="mb-4 flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-500" />
                <h2 className="text-2xl font-semibold">3. Emergency Contact & Data Sharing</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm font-medium text-foreground">
                  By using this Service, you acknowledge and explicitly consent to our Emergency Contact Policy:
                </p>
                
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Your Agreement to Emergency Sharing</h3>
                  <p className="mb-2 text-sm">
                    You understand and agree that we may contact your designated emergency contacts and/or mental health professionals in the following situations:
                  </p>
                  <ul className="ml-6 list-disc space-y-2 text-sm">
                    <li>
                      <strong>Imminent Danger:</strong> When our AI system or staff detects expressions or patterns indicating imminent risk of self-harm, suicide, or harm to others
                    </li>
                    <li>
                      <strong>Severe Crisis:</strong> When assessment results indicate a severe mental health crisis requiring immediate professional intervention
                    </li>
                    <li>
                      <strong>Extended Concerning Patterns:</strong> When prolonged concerning behavior suggests escalating risk
                    </li>
                    <li>
                      <strong>User Request:</strong> When you explicitly ask us to contact your emergency contacts
                    </li>
                    <li>
                      <strong>Legal Requirements:</strong> When mandated by law to prevent serious harm
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-medium text-foreground">What Information May Be Shared</h3>
                  <p className="mb-2 text-sm">
                    In emergency situations, we may share with your designated contacts:
                  </p>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Your name, contact information, and current location (if available)</li>
                    <li>The nature and severity of the identified concern</li>
                    <li>Relevant excerpts from recent journal entries, chat conversations, or assessments</li>
                    <li>Summary of concerning patterns or behaviors</li>
                    <li>Recommended immediate actions and professional resources</li>
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-medium text-foreground">Who We May Contact</h3>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Emergency contacts (family, friends, guardians) you've designated in your profile</li>
                    <li>Your home counselor, therapist, or mental health professional (if provided)</li>
                    <li>Campus counseling services (for students who have opted in)</li>
                    <li>Local emergency services or crisis intervention teams</li>
                    <li>Mental health crisis hotlines and professional support services</li>
                  </ul>
                </div>

                <div className="mt-4 rounded-md border-2 border-foreground/20 bg-background p-4">
                  <p className="mb-2 text-sm font-semibold text-foreground">
                    ⚠️ Mandatory Acknowledgment
                  </p>
                  <p className="text-sm">
                    By using this Service, you explicitly acknowledge that:
                  </p>
                  <ul className="ml-4 mt-2 list-disc space-y-1 text-sm">
                    <li>You understand we prioritize your safety over confidentiality in life-threatening situations</li>
                    <li>You consent to emergency contact outreach when safety concerns are identified</li>
                    <li>You are responsible for keeping your emergency contact information current and accurate</li>
                    <li>You can manage emergency contacts in your Profile Settings, but removing all contacts doesn't prevent emergency interventions through other means</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 4 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Users className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">4. User Accounts & Responsibilities</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Account Creation</h3>
                  <ul className="ml-6 list-disc space-y-2 text-sm">
                    <li>You must provide accurate, current, and complete information during registration</li>
                    <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                    <li>You must notify us immediately of any unauthorized access to your account</li>
                    <li>One person may not create multiple accounts</li>
                    <li>Accounts are non-transferable</li>
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-medium text-foreground">Your Responsibilities</h3>
                  <ul className="ml-6 list-disc space-y-2 text-sm">
                    <li>Provide accurate information about your mental health status and emergency contacts</li>
                    <li>Use the Service in a manner consistent with all applicable laws and regulations</li>
                    <li>Not misuse the Service for harmful, fraudulent, or illegal purposes</li>
                    <li>Not attempt to access other users' private information</li>
                    <li>Not interfere with or disrupt the Service's functionality</li>
                    <li>Seek professional help when needed and not rely solely on the Service</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 5 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Ban className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">5. Prohibited Conduct</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">You agree NOT to:</p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li>Use the Service to harass, abuse, or harm others</li>
                  <li>Share content that is violent, hateful, discriminatory, or sexually explicit</li>
                  <li>Impersonate any person or entity</li>
                  <li>Attempt to reverse engineer, decompile, or hack the Service</li>
                  <li>Use automated systems (bots, scrapers) to access the Service</li>
                  <li>Collect or store personal data of other users</li>
                  <li>Bypass security measures or access restrictions</li>
                  <li>Use the Service for commercial purposes without authorization</li>
                  <li>Share your account with others</li>
                </ul>
                <p className="text-sm font-medium text-foreground">
                  Violation of these prohibitions may result in immediate account termination and possible legal action.
                </p>
              </div>
            </section>

            {/* Section 6 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">6. Privacy & Data Protection</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  Your privacy is important to us. Our collection, use, and protection of your personal information is governed by our{' '}
                  <Link href="/privacy-policy" className="font-medium text-primary underline-offset-4 hover:underline">Privacy Policy</Link>, 
                  which is incorporated into these Terms by reference.
                </p>
                <p className="text-sm">Key points:</p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li>Your journal entries and chat messages are encrypted</li>
                  <li>We do not sell your mental health data to third parties</li>
                  <li>You retain ownership of your personal content</li>
                  <li>We may use anonymized, aggregated data to improve the Service</li>
                  <li>Emergency contact sharing is governed by Section 3 above and our Privacy Policy</li>
                </ul>
              </div>
            </section>

            {/* Section 7 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Scale className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">7. Intellectual Property</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Our Property</h3>
                  <p className="text-sm">
                    The Service, including all content, features, functionality, software, designs, text, graphics, logos, and other materials, 
                    is owned by us or our licensors and is protected by copyright, trademark, and other intellectual property laws.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Your Content</h3>
                  <p className="text-sm mb-2">
                    You retain ownership of content you create (journal entries, notes, etc.). However, by using the Service, you grant us a limited license to:
                  </p>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Store and process your content to provide the Service</li>
                    <li>Use anonymized, de-identified content to improve AI models and features</li>
                    <li>Share your content as specified in our Privacy Policy (e.g., emergency situations)</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 8 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <Zap className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">8. Service Availability & Modifications</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li>We strive to provide reliable service but do not guarantee uninterrupted or error-free access</li>
                  <li>We may modify, suspend, or discontinue any aspect of the Service at any time</li>
                  <li>We may update these Terms periodically, with notice provided for material changes</li>
                  <li>Scheduled maintenance may temporarily interrupt service availability</li>
                  <li>We reserve the right to refuse service to anyone for any lawful reason</li>
                </ul>
              </div>
            </section>

            {/* Section 9 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">9. Disclaimers & Limitation of Liability</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div className="rounded-md border-2 border-foreground/20 bg-muted/50 p-4">
                  <p className="text-sm font-semibold uppercase text-foreground">IMPORTANT LEGAL NOTICE</p>
                </div>
                
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Service "AS IS"</h3>
                  <p className="text-sm">
                    THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, 
                    INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 font-medium text-foreground">No Medical Warranty</h3>
                  <p className="text-sm">
                    WE DO NOT WARRANT THAT THE SERVICE WILL IMPROVE YOUR MENTAL HEALTH, PREVENT MENTAL HEALTH CRISES, 
                    OR PROVIDE MEDICAL BENEFITS OF ANY KIND. THE SERVICE IS NOT A SUBSTITUTE FOR PROFESSIONAL MEDICAL CARE.
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 font-medium text-foreground">Limitation of Liability</h3>
                  <p className="text-sm mb-2">
                    TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR:
                  </p>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>Any indirect, incidental, special, consequential, or punitive damages</li>
                    <li>Loss of profits, data, use, goodwill, or other intangible losses</li>
                    <li>Damages resulting from your use or inability to use the Service</li>
                    <li>Unauthorized access to or alteration of your content</li>
                    <li>Actions or content of third parties using the Service</li>
                    <li>Any mental health outcomes or crises</li>
                  </ul>
                </div>

                <p className="text-sm">
                  IF YOU ARE DISSATISFIED WITH THE SERVICE, YOUR SOLE REMEDY IS TO DISCONTINUE USE.
                </p>
              </div>
            </section>

            {/* Section 10 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">10. Indemnification</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  You agree to indemnify, defend, and hold harmless our company, its affiliates, officers, directors, employees, 
                  and agents from any claims, liabilities, damages, losses, costs, or expenses (including reasonable attorneys' fees) 
                  arising from:
                </p>
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li>Your use or misuse of the Service</li>
                  <li>Your violation of these Terms</li>
                  <li>Your violation of any rights of another party</li>
                  <li>Your content or conduct on the platform</li>
                </ul>
              </div>
            </section>

            {/* Section 11 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">11. Termination</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-medium text-foreground">By You</h3>
                  <p className="text-sm">
                    You may terminate your account at any time through your Profile Settings. Upon termination, your data will be 
                    deleted in accordance with our Privacy Policy.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-medium text-foreground">By Us</h3>
                  <p className="text-sm mb-2">
                    We may suspend or terminate your account immediately, without notice, if:
                  </p>
                  <ul className="ml-6 list-disc space-y-1 text-sm">
                    <li>You violate these Terms or our Privacy Policy</li>
                    <li>Your account is used for illegal or harmful activities</li>
                    <li>We are required to do so by law</li>
                    <li>Continuing to provide service creates legal liability or security risks</li>
                  </ul>
                </div>
                <p className="text-sm">
                  Provisions of these Terms that by their nature should survive termination shall survive, including but not limited to 
                  intellectual property, disclaimers, indemnification, and limitation of liability.
                </p>
              </div>
            </section>

            {/* Section 12 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">12. Dispute Resolution</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Governing Law</h3>
                  <p className="text-sm">
                    These Terms shall be governed by and construed in accordance with the laws of [Your State/Country], 
                    without regard to its conflict of law provisions.
                  </p>
                </div>
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Arbitration</h3>
                  <p className="text-sm">
                    Any dispute arising from these Terms or the Service shall be resolved through binding arbitration rather than in court, 
                    except that you may assert claims in small claims court if they qualify. You waive any right to a jury trial or to 
                    participate in a class action.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 13 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">13. General Provisions</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <ul className="ml-6 list-disc space-y-2 text-sm">
                  <li><strong>Entire Agreement:</strong> These Terms, along with our Privacy Policy, constitute the entire agreement between you and us</li>
                  <li><strong>Severability:</strong> If any provision is found unenforceable, the remaining provisions remain in effect</li>
                  <li><strong>No Waiver:</strong> Our failure to enforce any right or provision doesn't constitute a waiver</li>
                  <li><strong>Assignment:</strong> You may not assign these Terms; we may assign them without restriction</li>
                  <li><strong>Force Majeure:</strong> We are not liable for delays or failures due to circumstances beyond our reasonable control</li>
                  <li><strong>Language:</strong> These Terms are provided in English. Translations are for convenience only</li>
                </ul>
              </div>
            </section>

            {/* Section 14 */}
            <section className="rounded-lg border bg-card p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">14. Changes to Terms</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  We reserve the right to modify these Terms at any time. We will notify users of material changes via email or 
                  through the Service. Your continued use of the Service after changes are posted constitutes acceptance of the 
                  modified Terms. If you do not agree to the changes, you must stop using the Service and may close your account.
                </p>
              </div>
            </section>

            {/* Contact Section */}
            <section className="rounded-lg border border-primary/20 bg-primary/5 p-8 shadow-sm">
              <div className="mb-4">
                <h2 className="text-2xl font-semibold">Contact & Questions</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm">
                  If you have questions about these Terms or need to report a violation:
                </p>
                <div className="space-y-2 text-sm">
                  <p><strong>Legal Inquiries:</strong> <a href="mailto:legal@mentalwellness.com" className="text-primary underline-offset-4 hover:underline">legal@mentalwellness.com</a></p>
                  <p><strong>General Support:</strong> <a href="mailto:support@mentalwellness.com" className="text-primary underline-offset-4 hover:underline">support@mentalwellness.com</a></p>
                  <p><strong>Report Abuse:</strong> <a href="mailto:abuse@mentalwellness.com" className="text-primary underline-offset-4 hover:underline">abuse@mentalwellness.com</a></p>
                </div>
              </div>
            </section>

          </div>

          {/* Acknowledgment Box */}
          <div className="mt-12 rounded-lg border-2 border-primary bg-primary/5 p-8 shadow-sm">
            <h3 className="mb-4 text-xl font-semibold">Your Acknowledgment</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              BY CREATING AN ACCOUNT AND USING THIS SERVICE, YOU ACKNOWLEDGE THAT YOU HAVE READ, UNDERSTOOD, AND AGREE TO BE BOUND BY THESE TERMS AND CONDITIONS, INCLUDING:
            </p>
            <ul className="ml-6 list-disc space-y-2 text-sm text-muted-foreground">
              <li>The Service is not a substitute for professional medical or mental health care</li>
              <li>You consent to emergency contact sharing as described in Section 3</li>
              <li>You understand the limitations of liability and disclaimer of warranties</li>
              <li>You agree to use the Service responsibly and in accordance with all applicable laws</li>
            </ul>
          </div>

          {/* Footer Navigation */}
          <div className="mt-12 flex flex-wrap justify-center gap-4 border-t pt-8 text-sm text-muted-foreground">
            <Link href="/privacy-policy" className="hover:text-foreground hover:underline">
              Privacy Policy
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