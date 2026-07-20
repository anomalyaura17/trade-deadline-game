import "./globals.css";

export const metadata = {
  title: "Trade Deadline — Football GM",
  description: "A fast strategy game about football, value, leverage, and timing.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f3ef",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
