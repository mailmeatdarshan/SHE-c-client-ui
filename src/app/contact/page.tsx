import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Shri Hari Enterprises",
  description:
    "Reach Shri Hari Enterprises for industrial coating quotes, dealer partnerships, bulk order inquiries, and technical support.",
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <AnnouncementBar variant="shipping" />
      <SiteHeader />

      <main className="flex-1 px-4 pt-12 pb-20 sm:px-6 sm:pt-16">
        <div className="mx-auto max-w-2xl text-center">
          <h1
            id="contact-form-heading"
            className="text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl"
          >
            Contact Us
          </h1>
        </div>

        <ContactForm />

        <div className="mx-auto mt-10 max-w-[460px] border-t border-neutral-200 pt-6 text-center text-xs text-neutral-500">
          Prefer direct contact? Email{" "}
          <a
            href="mailto:shriharienterprises.operations@gmail.com"
            className="font-medium text-neutral-800 hover:underline"
          >
            shriharienterprises.operations@gmail.com
          </a>{" "}
          or call{" "}
          <a
            href="tel:+918010537193"
            className="font-medium text-neutral-800 hover:underline"
          >
            +91 8010537193
          </a>
          .
        </div>
      </main>

      <NewsletterBanner />
      <SiteFooter />
    </div>
  );
}
