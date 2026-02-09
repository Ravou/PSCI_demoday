import React from 'react';
import './Legal.css'; // Crée un fichier CSS spécifique si tu veux

function Legal() {
  return (
    <div className="legal-page">
      <div className="legal-container">
        <h1 className="legal-title">Legal Information</h1>

        {/* Cookies */}
        <section className="legal-section">
          <h2 className="legal-section-title">Cookies</h2>
          <p className="legal-text">
            PSCI uses cookies to enhance your browsing experience. Cookies help us understand how you interact with our website,
            remember your preferences, and improve our services. You can manage or disable cookies directly in your browser settings,
            but some features of the website may not function properly without them.
          </p>
        </section>

        {/* Privacy Policy */}
        <section className="legal-section">
          <h2 className="legal-section-title">Privacy Policy</h2>
          <p className="legal-text">
            Your privacy is our priority. PSCI complies with GDPR regulations to ensure your personal data is processed securely and transparently. 
            We collect only the data necessary to perform audits, improve our services, and provide an optimal experience. 
            All information collected is used solely for technical and analytical purposes, with your consent. 
            You can request access, modification, or deletion of your personal data at any time.
          </p>
        </section>

        {/* Legal Notice */}
        <section className="legal-section">
          <h2 className="legal-section-title">Legal Notice</h2>
          <p className="legal-text">
            Project PSCI is a web-based compliance tool designed for website owners and administrators. 
            Its purpose is to assess the level of compliance of a website with privacy and data protection regulations. 
            The platform is provided as-is, without warranties. PSCI cannot be held responsible for errors, omissions, or misuse of the results.
          </p>
        </section>

        {/* Forms and Consents */}
        <section className="legal-section">
          <h2 className="legal-section-title">Forms and Consents</h2>
          <p className="legal-text">
            Any information provided through PSCI forms is collected with your explicit consent. 
            We only request information necessary to perform audits or contact you about your results. 
            You can withdraw your consent or delete your data at any time by contacting the PSCI team.
          </p>
        </section>

        {/* Security and Data Transfers */}
        <section className="legal-section">
          <h2 className="legal-section-title">Security and Data Transfers</h2>
          <p className="legal-text">
            PSCI takes all reasonable technical and organizational measures to protect your data against unauthorized access, alteration, or loss. 
            All communications are encrypted via HTTPS. We do not transfer personal data outside the European Economic Area (EEA) 
            unless strictly necessary and with appropriate safeguards.
          </p>
        </section>

        {/* Minors */}
        <section className="legal-section">
          <h2 className="legal-section-title">Minors</h2>
          <p className="legal-text">
            PSCI is not intended for children under the age of 16. We do not knowingly collect or process data relating to minors. 
            If such data is mistakenly collected, it will be deleted immediately upon request.
          </p>
        </section>

        {/* Documentation */}
        <section className="legal-section">
          <h2 className="legal-section-title">Documentation</h2>
          <p className="legal-text">
            PSCI provides documentation and reports for informational and educational purposes. 
            These materials help website owners understand compliance topics such as cookies, privacy, consent, 
            legal requirements, and data protection. This documentation is not a substitute for professional legal advice.
          </p>
        </section>

        {/* Final Report */}
        <section className="legal-section">
          <h2 className="legal-section-title">Final Report</h2>
          <p className="legal-text">
            Each audit generates a private, temporary report summarizing detected compliance issues and recommendations. 
            This report is automatically deleted after a certain period, unless you choose to save it.
          </p>
        </section>

        {/* Terms of Use */}
        <section className="legal-section">
          <h2 className="legal-section-title">Terms of Use (CGU)</h2>
          <p className="legal-text">
            By using PSCI, you agree to comply with our Terms of Use. This tool is intended exclusively for website owners and administrators
            who wish to evaluate their site's compliance with privacy and GDPR regulations.
          </p>
          <p className="legal-text">
            You must not use PSCI for illegal or unauthorized purposes, nor perform audits on websites without the site owner's consent.
            PSCI is not responsible for the legality or accuracy of third-party websites. We reserve the right to suspend any account
            that violates these terms.
          </p>
        </section>
      </div>
    </div>
  );
}

export default Legal;