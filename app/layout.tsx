import type { Metadata } from "next";
import "./globals.css";
import { QuizSessionProvider } from "@/components/quiz-session";
import { SiteHeader } from "@/components/site-header";
export const metadata: Metadata = {
  title: "Almeng-E — A little more Korea",
  description:
    "How well do you know Korea? Start with one little question and discover a little more.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        <QuizSessionProvider>{children}</QuizSessionProvider>
        <footer>
          <span>Curiosity looks good on you.</span>
          <span>
            Made for a closer look at Korea. <span aria-hidden="true">→</span>
          </span>
        </footer>
      </body>
    </html>
  );
}
