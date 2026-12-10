import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata = {
  title: "Maieutic: think it through",
  description: "A Socratic AI tutor that asks the questions instead of giving the answers.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#15171a" },
  ],
};

const themeScript = `try{var t=localStorage.getItem("maieutic.theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}