import type { Metadata } from "next";
import { NavbarDemo } from "@/components/Layout/Navbar";
import Footer from "@/components/Layout/Footer";

export const metadata: Metadata = {
  title: "Green Mind",
  description: "A mental health assessment tool",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <NavbarDemo />
      <div>{children}</div>
      <Footer />
    </>
  );
}
