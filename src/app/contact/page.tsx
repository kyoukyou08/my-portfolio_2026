import Reveal from "@/components/Reveal";
import ContactForm from "@/components/ContactForm";
import SocialLinks from "@/components/SocialLinks";

export default function ContactPage() {
  return (
    <div className="page-shell section-wrap contact-page">
      <header className="contact-heading">
        <p className="eyebrow">HELLO</p>
        <h1>Contact</h1>
        <SocialLinks className="contact-social-links" />
      </header>
      <Reveal className="contact-content">
        <p className="eyebrow">MESSAGE</p>
        <ContactForm recipientEmail="your-email@example.com" />
      </Reveal>
    </div>
  );
}
