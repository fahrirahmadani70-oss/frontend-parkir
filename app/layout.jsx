import "./globals.css";

export const metadata = {
  title: "TemPark — Midnight Garage",
  description: "Premium parking management, made simple.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
