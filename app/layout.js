import "./globals.css";

export const metadata = {
  title: "Morning Pulse HK",
  description: "A personal Hong Kong dashboard for local conditions, priorities, news and daily learning.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Morning Pulse", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png", icon: "/icon-192.png" },
  other: { "mobile-web-app-capable": "yes" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false }
};
export const viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f6f8f7"
};
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
