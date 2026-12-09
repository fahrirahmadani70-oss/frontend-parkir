import "./globals.css";

export const metadata = {
  title: "TemPark — Manajemen Parkir",
  description: "Kelola operasional parkir dengan lebih tertata.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
