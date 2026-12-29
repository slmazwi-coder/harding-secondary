import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Scale, Mail, MapPin, Phone } from 'lucide-react';
import { getContact, refreshSharedData, type ContactInfo } from '../admin/utils/storage';

type LegalPageProps = {
  page: 'popia' | 'terms';
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">{title}</h2>
    <div className="space-y-4 text-gray-700 leading-relaxed">{children}</div>
  </section>
);

export const LegalPage = ({ page }: LegalPageProps) => {
  const [contact, setContact] = useState<ContactInfo>(getContact());
  const isPopia = page === 'popia';

  useEffect(() => {
    refreshSharedData('admin_contact').then(() => setContact(getContact()));
  }, []);

  useEffect(() => {
    document.title = isPopia
      ? 'POPIA & Privacy Policy | Harding Secondary School'
      : 'Terms & Conditions | Harding Secondary School';
  }, [isPopia]);

  return (
    <div className="bg-gray-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-school-primary/10 text-school-primary flex items-center justify-center">
            {isPopia ? <ShieldCheck size={32} /> : <Scale size={32} />}
          </div>
          <p className="text-sm font-bold uppercase tracking-widest text-school-primary mb-2">
            {isPopia ? 'Privacy notice' : 'Website policy'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            {isPopia ? 'POPIA & Privacy Policy' : 'Terms & Conditions'}
          </h1>
          <p className="mt-4 text-gray-500">Last updated: 29 December 2026</p>
        </div>

        <div className="space-y-6">
          {isPopia ? (
            <>
              <Section title="1. Who we are">
                <p>
                  Harding Secondary School is responsible for personal information collected
                  through this website and our related school services.
                </p>
                <p>
                  For privacy enquiries or requests, contact the School Information Officer:
                  <strong> TE Laurence, School Principal</strong>.
                </p>
              </Section>

              <Section title="2. Information we collect">
                <p>Depending on how you use our website or submit a request, we may collect:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Names and contact details, including phone numbers and email addresses.</li>
                  <li>Admission, application, learner and guardian information.</li>
                  <li>Messages and attachments submitted through website forms or support channels.</li>
                  <li>Technical information such as browser type, device information and general usage logs.</li>
                </ul>
              </Section>

              <Section title="3. How we use personal information">
                <ul className="list-disc pl-6 space-y-2">
                  <li>To process admission and school-fee enquiries.</li>
                  <li>To respond to questions and provide requested services.</li>
                  <li>To administer learner and staff records required by the school.</li>
                  <li>To improve website security, accessibility and functionality.</li>
                  <li>To meet legal and regulatory obligations.</li>
                </ul>
              </Section>

              <Section title="4. Lawful processing and sharing">
                <p>
                  We process personal information lawfully and only for legitimate purposes.
                  Information is not sold or used for unrelated marketing.
                </p>
                <p>
                  We may share information with authorised school staff, service providers or
                  public authorities where this is necessary to provide a service or where the
                  law requires disclosure. Service providers must protect the information and
                  use it only for our stated purpose.
                </p>
              </Section>

              <Section title="5. Storage and retention">
                <p>
                  Personal information is kept only for as long as necessary for the purpose
                  collected or for any retention period required by law. Reasonable administrative,
                  technical and physical safeguards are used to protect it from loss, misuse or
                  unauthorised access.
                </p>
              </Section>

              <Section title="6. Your rights">
                <p>
                  Subject to applicable law, you may request access to, correction of or deletion
                  of your personal information, object to certain processing, or ask how your
                  information has been used.
                </p>
                <p>
                  Requests will be assessed in line with POPIA and may be subject to verification
                  and lawful exceptions. Complaints may also be lodged with the Information
                  Regulator of South Africa.
                </p>
              </Section>

              <Section title="7. Cookies and local storage">
                <p>
                  The website may use essential browser storage to remember preferences or support
                  site functions. These technologies do not collect payment card details. Where
                  analytics or optional tracking is introduced, visitors will be informed and
                  consent will be requested where required.
                </p>
              </Section>
            </>
          ) : (
            <>
              <Section title="1. Acceptance of these terms">
                <p>
                  By accessing or using this website, you agree to these Terms &amp; Conditions
                  and to the <Link to="/popia" className="text-school-primary font-semibold hover:underline">POPIA &amp; Privacy Policy</Link>.
                  If you do not agree, please do not use the website.
                </p>
              </Section>

              <Section title="2. Use of the website">
                <p>
                  The website is provided to share information about Harding Secondary School,
                  admissions, school activities and official resources.
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Do not misuse, disrupt or attempt to gain unauthorised access to the website.</li>
                  <li>Do not submit false, unlawful, harmful or misleading information.</li>
                  <li>Do not reproduce protected school material for commercial purposes.</li>
                  <li>Use information from this website only for legitimate school-related purposes.</li>
                </ul>
              </Section>

              <Section title="3. Applications and admissions">
                <p>
                  Information on this website is for guidance and does not guarantee placement,
                  admission or acceptance. Admission decisions remain subject to school, provincial
                  and departmental policies, available capacity and confirmation of required
                  information and documents.
                </p>
              </Section>

              <Section title="4. Payments and references">
                <p>
                  Any banking details displayed on this website are subject to verification.
                  Always confirm payment instructions with the school before transferring funds.
                  Learner names or payment references must be used exactly as provided by the
                  school where required.
                </p>
              </Section>

              <Section title="5. Accuracy of information">
                <p>
                  We aim to keep website information accurate and current, but content may change
                  and may contain an error or omission. Dates, notices and official requirements
                  should be confirmed with the school before action is taken.
                </p>
              </Section>

              <Section title="6. Intellectual property">
                <p>
                  Unless otherwise stated, text and original website materials are associated with
                  Harding Secondary School and may not be copied, altered or republished for
                  commercial use without permission. School names, logos and crests remain the
                  property of their respective owners.
                </p>
              </Section>

              <Section title="7. Limitation of liability">
                <p>
                  To the extent permitted by South African law, the school is not responsible for
                  losses arising from reliance on website information, service interruptions,
                  unauthorised access or third-party websites linked from this website.
                </p>
              </Section>

              <Section title="8. Changes and governing law">
                <p>
                  These terms may be updated from time to time. The latest version will be published
                  on this page. These terms are governed by the laws of the Republic of South Africa.
                </p>
              </Section>
            </>
          )}

          <Section title="Contact details">
            <div className="grid gap-3 sm:grid-cols-3">
              <a href={`mailto:${contact.email}`} className="flex items-start gap-3 hover:text-school-primary">
                <Mail className="shrink-0 mt-0.5" size={18} />
                <span>{contact.email}</span>
              </a>
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="flex items-start gap-3 hover:text-school-primary">
                <Phone className="shrink-0 mt-0.5" size={18} />
                <span>{contact.phone}</span>
              </a>
              <span className="flex items-start gap-3">
                <MapPin className="shrink-0 mt-0.5" size={18} />
                <span>{contact.address}</span>
              </span>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
};
