import type { Metadata } from "next";
import { ButtonPressFeedback } from "@/components/button-press-feedback";
import "./globals.css";
import { QuizSessionProvider } from "@/components/quiz-session";
import { SiteHeader } from "@/components/site-header";
import { SiteSkipLink } from "@/components/site-chrome";
export const metadata: Metadata = {
  title: "RMNE- Little Fun to Korea",
  icons: { shortcut: "/favicon.ico?v=rmne-indigo-1" },
  description:
    "How well do you know Korea? Start with one little question and discover a little more.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QuizSessionProvider>
          <ButtonPressFeedback />
          <SiteSkipLink />
          <SiteHeader />
          {children}
        </QuizSessionProvider>
      </body>
    </html>
  );
}
