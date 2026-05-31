import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import ScrollToTop from "@/components/shared/ScrollToTop";
import { getProfile } from "@/services/resumeService";
import GoogleAnalytics from "@/components/shared/GoogleAnalytics";
import CookieConsent from "@/components/shared/CookieConsent";

export async function generateMetadata(): Promise<Metadata> {
  let introduce = "My personal resume portfolio web application.";
  let profile = null;

  try {
    profile = await getProfile();
    if (profile?.introduce) {
      introduce = profile.introduce;
    }
  } catch (error) {
    console.error("Failed to fetch profile in generateMetadata:", error);
  }

  const titleText = "Pornthep Dev";
  const keywords = [
    "Portfolio",
    "Resume",
    "Pornthep Dev",
    profile?.firstName || "",
    profile?.lastName || "",
    profile?.nickName || "",
    profile?.position || "",
  ].filter(Boolean);

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
    ),
    title: {
      default: titleText,
      template: `%s | ${titleText}`,
    },
    description: introduce,
    keywords: keywords,
    openGraph: {
      title: titleText,
      description: introduce,
      images: [
        {
          url: "/assets/2shot-cher.webp",
          width: 1200,
          height: 630,
          alt: titleText,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: titleText,
      description: introduce,
      images: ["/assets/2shot-cher.webp"],
    },
    icons: {
      icon: "/assets/star.ico",
      shortcut: "/assets/star.ico",
      apple: "/assets/star.ico",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50 overflow-x-hidden">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          <main className="flex-grow pt-16 flex flex-col w-full max-w-full overflow-x-hidden">
            {children}
          </main>
          <Footer />
          <ScrollToTop />
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
          <CookieConsent />
        </ThemeProvider>
      </body>
    </html>
  );
}
