import type { Metadata, Viewport } from "next";
import "./globals.css";
import GlobalPageLoader from "../components/GlobalPageLoader";
import VisitorTracker from "../components/VisitorTracker";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://tafe.bubt.edu.bd";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0b2545",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BUBT TAFE — Official Technical, Vocational & IELTS Training Center | BUBT",
    template: "%s | BUBT TAFE Training Center",
  },
  description:
    "Official Technical & Further Education (TAFE) Training Center of Bangladesh University of Business and Technology (BUBT), Mirpur-2, Dhaka. British Council partnered IELTS preparation, Computer-Delivered IELTS Mock Test Portal, Python AI, Cyber Security, Data Analytics, and Government-funded certifications.",
  keywords: [
    "BUBT TAFE",
    "BUBT Training Center",
    "BUBT IELTS",
    "IELTS Academy BUBT",
    "IELTS Mock Test Portal",
    "British Council IELTS Dhaka",
    "BUBT Certificate Verification",
    "Technical and Further Education Bangladesh",
    "Python AI Course Dhaka",
    "Cyber Security Training BUBT",
    "Mirpur 2 Training Center",
  ],
  authors: [{ name: "Masruf Rahman", url: "https://www.masrufrahman.info" }],
  creator: "BUBT TAFE Training Center",
  publisher: "Bangladesh University of Business and Technology (BUBT)",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "BUBT TAFE Training Center",
    title: "BUBT TAFE — Official Technical, Vocational & IELTS Training Center",
    description:
      "Master industry skills at BUBT TAFE Training Center in Mirpur-2, Dhaka. Official British Council IELTS partner, Computer-Delivered IELTS Mock Portal, IT & AI certifications.",
    images: [
      {
        url: "/students-real.jpg",
        width: 1200,
        height: 630,
        alt: "BUBT TAFE Training Center",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BUBT TAFE — Official Technical, Vocational & IELTS Training Center",
    description:
      "Official vocational, IT, and British Council IELTS training wing of Bangladesh University of Business and Technology (BUBT).",
    images: ["/students-real.jpg"],
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "BUBT TAFE Training Center",
    alternateName: "BUBT Technical & Further Education Training Center",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description:
      "Official vocational, IT, and British Council partnered IELTS training wing of Bangladesh University of Business and Technology (BUBT).",
    telephone: "+8801935734566",
    email: "tafe@bubt.edu.bd",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Plot # 77-78, Road No. 7, Rupnagar R/A, Mirpur-2",
      addressLocality: "Dhaka",
      postalCode: "1216",
      addressCountry: "BD",
    },
    sameAs: ["https://www.facebook.com/bubttafe", "https://bubt.edu.bd"],
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <meta charSet="utf-8" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@400;500;600;700;800&family=Literata:ital,opsz,wght@0,7..72,400..800;1,7..72,400..700&family=Hind+Siliguri:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;1,500;1,600&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
        <GlobalPageLoader />
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
