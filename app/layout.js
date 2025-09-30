import "./globals.css";
import Script from "next/script";
import { Inter } from "next/font/google";
import Header from "../Components/Header";

const inter = Inter({ subsets: ["latin"] });

export const metadata = { title: "Kanban Tasks", description: "Tasks with board, calendar, focus, notes" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem('theme');if(!t){var m=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;t=m?'dark':'light'};document.documentElement.setAttribute('data-theme',t);}catch(e){}`}
        </Script>
      </head>
      <body className={inter.className}>
        <Header />
        {children}
      </body>
    </html>
  );
}