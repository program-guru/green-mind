"use client";
import { motion, AnimatePresence } from "framer-motion";
import React, { useState, useEffect } from "react";
import { HiMenu, HiX } from "react-icons/hi";
import Image from "next/image";
import Link from "next/link";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
interface NavbarItem {
  name: string;
  link: string;
}

export function NavbarDemo() {
  const navItems: NavbarItem[] = [
    { name: "Home", link: "/" },
    { name: "Features", link: "/#features" },
    { name: "Contact", link: "/contact" },
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    const savedTheme = localStorage.getItem("greenMindTheme");
    if (savedTheme) {
      setDarkMode(savedTheme === "dark");
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("greenMindTheme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("greenMindTheme", "light");
    }
  }, [darkMode]);

  return (
    <div className="fixed inset-x-0 top-4 z-50">
      {/* Navbar container with gradient */}
      <div
        className="
        md:mx-auto max-w-5xl mx-4
        bg-gradient-to-r from-[#A8E6CF]/90 to-[#56CCF2]/90 
        dark:from-[#1B2735]/90 dark:to-[#0F2027]/90
        backdrop-blur-lg rounded-full px-4 py-2 
        flex items-center justify-between shadow-lg transition-colors
      "
      >
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center space-x-2">
          <Image src="/images/logo.png" alt="Logo" width={32} height={32} />
          <span className="font-bold text-xl text-[#0E5F5F] dark:text-[#B2DFDB]">
            GreenMind
          </span>
        </Link>

        {/* Desktop Nav Items */}
        <div className="hidden lg:flex space-x-6">
          {navItems.map((item, idx) => (
            <Link
              key={idx}
              href={item.link}
              className="px-3 py-1 rounded-full text-sm font-medium 
                         text-[#0E5F5F] dark:text-[#B2DFDB] 
                         hover:text-[#1ABC9C] dark:hover:text-[#4ECDC4] 
                         hover:bg-white/20 dark:hover:bg-white/10 
                         transition"
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Desktop Buttons & Dark Mode Toggle */}
        <div className="hidden lg:flex items-center gap-3">
          <AnimatedThemeToggler />
          <Link
            href="/login"
            className="px-4 py-1 rounded-full text-sm font-bold 
                             text-[#0B3D3D] dark:text-[#E4F9F5] 
                             bg-white/80 dark:bg-white/10 
                             shadow-md hover:-translate-y-0.5 transition"
          >
            Login
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <div className="lg:hidden flex items-center gap-2">
          <AnimatedThemeToggler />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-md text-[#0E5F5F] dark:text-[#B2DFDB] hover:bg-white/20 dark:hover:bg-white/10 transition"
          >
            {isMobileMenuOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:mx-auto mx-4 mt-2 max-w-4xl 
                       bg-gradient-to-r from-[#A8E6CF]/95 to-[#56CCF2]/95 
                       dark:from-[#1B2735]/95 dark:to-[#0F2027]/95
                       backdrop-blur-md rounded-xl shadow-md 
                       flex flex-col px-6 py-3 lg:hidden"
          >
            {navItems.map((item, idx) => (
              <Link
                key={idx}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-[#0B3D3D] dark:text-[#E4F9F5] rounded-md hover:bg-white/20 dark:hover:bg-white/10 transition"
              >
                {item.name}
              </Link>
            ))}
            <div className="flex flex-col gap-2 mt-2">
              <Link
                href="/login"
                className="w-full px-4 py-2 rounded-full font-bold 
                           text-[#0B3D3D] dark:text-[#E4F9F5] 
                           bg-white/80 dark:bg-white/10 
                           shadow-md hover:-translate-y-0.5 transition"
              >
                Login
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
