"use client";

import { useState, useEffect } from "react";
// import { FaGoogle } from "react-icons/fa"; // Commented out for now
import { IoEyeOutline, IoEyeOffOutline, IoInformation } from "react-icons/io5";
import {Info} from "lucide-react"
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "../../../components/Layout/Toast";
import { useAuth } from "@/context/AuthContext";
import { redirect } from "next/navigation";

export default function LoginPage() {
  const { login, register, user, loading:dataLoading } = useAuth();
  if(user){
    redirect("/");
  }
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
    dob: "",                // Added DOB
    emergencyContact: "",   // Added emergencyContact
    acceptTerms: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLogin && formData.password !== formData.confirmPassword) {
      toast.error("Passwords don't match!");
      return;
    }

    setLoading(true);

    try {
      const authPromise = isLogin
        ? login({ email: formData.email, password: formData.password })
        : register({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            mobileNumber: formData.phone,
            dob: formData.dob,                   // Include DOB
            emergencyContact: formData.emergencyContact, // Include emergencyContact
          });

      await toast.promise(authPromise, {
        loading: isLogin ? "Logging in..." : "Creating account...",
        success: isLogin ? "Logged in successfully!" : "Account created!",
        error: (err) => err?.toString() || "Something went wrong!",
      });

      window.location.href = "/";
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const toggleView = () => {
    setIsLogin(!isLogin);
    // Reset form when switching between login/signup
    setFormData({
      email: "",
      password: "",
      confirmPassword: "",
      name: "",
      phone: "",
      dob: "",                  // Reset DOB
      emergencyContact: "",     // Reset emergencyContact
      acceptTerms: false,
    });
  };

  if (loading || dataLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="loader animate-spin border-4 border-t-green-500 border-gray-200 rounded-full w-16 h-16"></div>
      </div>
    );
  }

  return (
    <>
      <div className="pt-25 pb-50 min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200 dark:from-[#1B2735]/90 dark:to-[#0F2027]/90 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden w-full max-w-5xl flex flex-col md:flex-row">
          <div className="md:w-1/2 bg-gradient-to-b from-[#0E5F5F] to-[#0B3D3D] dark:from-[#0E5F5F] dark:to-[#0B3D3D] p-8 flex flex-col justify-between">
            <div className="h-1/4"></div>
            <div className="flex flex-col items-center justify-center text-center">
              <img
                src="/images/logo.png"
                alt="Green Mind Logo"
                className="h-24 mb-4"
              />
              <h1 className="text-3xl font-bold text-white mb-2">Green Mind</h1>
              <p className="text-[#B2DFDB]">
                Sustainable living for a better tomorrow
              </p>
            </div>
            <div className="mt-auto">
              <div className="border-l-4 border-[#4ECDC4] pl-4">
                <p className="text-white text-lg italic font-light">
                  "We do not inherit the earth from our ancestors; we borrow it
                  from our children."
                </p>
                <p className="text-[#B2DFDB] mt-2 text-sm font-medium">
                  — Native American Proverb
                </p>
              </div>
            </div>
          </div>

          <div className="md:w-1/2 p-8">
            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-bold text-center text-[#0E5F5F] dark:text-[#B2DFDB] mb-6">
                {isLogin ? "Welcome Back" : "Create an Account"}
              </h2>

              <AnimatePresence mode="wait">
                <motion.div
                  key={isLogin ? "login" : "signup"}
                  initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                      <>
                        <div className="space-y-4">
                          <div>
                            <label
                              htmlFor="name"
                              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                            >
                              Full Name
                            </label>
                            <input
                              id="name"
                              name="name"
                              type="text"
                              required
                              value={formData.name}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-[#1ABC9C] focus:border-[#1ABC9C] dark:bg-gray-700 dark:text-white"
                              placeholder="Enter your name"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="phone"
                              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                            >
                              Phone Number
                            </label>
                            <input
                              id="phone"
                              name="phone"
                              type="tel"
                              required
                              value={formData.phone}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-[#1ABC9C] focus:border-[#1ABC9C] dark:bg-gray-700 dark:text-white"
                              placeholder="Enter your phone number"
                            />
                          </div>

                          {/* Added DOB field */}
                          <div>
                            <label
                              htmlFor="dob"
                              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                            >
                              Date of Birth
                            </label>
                            <input
                              id="dob"
                              name="dob"
                              type="date"
                              required
                              value={formData.dob}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-[#1ABC9C] focus:border-[#1ABC9C] dark:bg-gray-700 dark:text-white"
                            />
                          </div>

                          {/* Added Emergency Contact field */}
                          <div>
                            <label
                              htmlFor="emergencyContact"
                              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                            >
                              Emergency Contact Email
                            </label>
                            <input
                              id="emergencyContact"
                              name="emergencyContact"
                              type="email"
                              required
                              value={formData.emergencyContact}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-[#1ABC9C] focus:border-[#1ABC9C] dark:bg-gray-700 dark:text-white"
                              placeholder="Enter emergency contact email id"
                            />
                          </div>
                          <div className="bg-yellow-100 rounded-md my-4 text-black p-3">
                            <h1 className="flex items-center gap-2 font-semibold mb-1">
                              <Info className="h-5 w-5" />
                              Attention
                            </h1>
                            <p className="text-sm">
                              Please provide a counselor's email or the contact of someone you would be comfortable sharing information about your mental wellness with. This will be used only for emergency contact purposes.
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        Email Address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-[#1ABC9C] focus:border-[#1ABC9C] dark:bg-gray-700 dark:text-white"
                        placeholder="Enter your email"
                      />
                    </div>

                    <div className="relative">
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          required
                          value={formData.password}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-[#1ABC9C] focus:border-[#1ABC9C] dark:bg-gray-700 dark:text-white"
                          placeholder="Enter your password"
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <IoEyeOffOutline size={20} />
                          ) : (
                            <IoEyeOutline size={20} />
                          )}
                        </button>
                      </div>
                    </div>

                    {!isLogin && (
                      <>
                        <div className="relative">
                          <label
                            htmlFor="confirmPassword"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                          >
                            Confirm Password
                          </label>
                          <div className="relative">
                            <input
                              id="confirmPassword"
                              name="confirmPassword"
                              type={showConfirmPassword ? "text" : "password"}
                              required
                              value={formData.confirmPassword}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-[#1ABC9C] focus:border-[#1ABC9C] dark:bg-gray-700 dark:text-white"
                              placeholder="Confirm your password"
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                              onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                              }
                            >
                              {showConfirmPassword ? (
                                <IoEyeOffOutline size={20} />
                              ) : (
                                <IoEyeOutline size={20} />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <input
                            id="acceptTerms"
                            name="acceptTerms"
                            type="checkbox"
                            required
                            checked={formData.acceptTerms}
                            onChange={handleInputChange}
                            className="h-4 w-4 text-[#1ABC9C] focus:ring-[#1ABC9C] border-gray-300 rounded dark:border-gray-600 dark:bg-gray-700"
                          />
                          <label
                            htmlFor="acceptTerms"
                            className="ml-2 block text-sm text-gray-700 dark:text-gray-300"
                          >
                            I accept the{" "}
                            <Link
                              href="/terms-and-conditions"
                              className="text-[#0E5F5F] hover:text-[#1ABC9C] dark:text-[#B2DFDB] dark:hover:text-[#4ECDC4]"
                            >
                              Terms and Conditions
                            </Link> {"and "}
                                                        <Link
                              href="/privacy-policy"
                              className="text-[#0E5F5F] hover:text-[#1ABC9C] dark:text-[#B2DFDB] dark:hover:text-[#4ECDC4]"
                            >
                              Privacy Policy
                            </Link>
                          </label>
                        </div>
                      </>
                    )}

                    {/* Commented out forgot password for now */}
                    {/* {isLogin && (
                      <div className="flex items-center justify-end">
                        <div className="text-sm">
                          <a
                            href="#"
                            className="font-medium text-[#0E5F5F] hover:text-[#1ABC9C] dark:text-[#B2DFDB] dark:hover:text-[#4ECDC4]"
                          >
                            Forgot password?
                          </a>
                        </div>
                      </div>
                    )} */}

                    <motion.button
                      type="submit"
                      className="w-full flex justify-center py-2 px-4 rounded-full font-bold text-[#0B3D3D] dark:text-[#E4F9F5] bg-green-200 dark:bg-white/10 shadow-md hover:-translate-y-0.5 transition"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isLogin ? "Sign In" : "Sign Up"}
                    </motion.button>
                  </form>
                </motion.div>
              </AnimatePresence>

              {/* Commented out Google login for now */}
              {/* <div className="mt-6">
                <motion.button
                  type="button"
                  className="w-full flex items-center justify-center gap-3 py-2 px-4 rounded-full font-bold text-[#0B3D3D] dark:text-[#E4F9F5] bg-white/80 dark:bg-white/10 shadow-md hover:-translate-y-0.5 transition"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => toast.loading("Connecting to Google...")}
                >
                  <FaGoogle className="text-red-500" />
                  <span>Sign {isLogin ? "in" : "up"} with Google</span>
                </motion.button>
              </div> */}

              <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                {isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}{" "}
                <motion.button
                  onClick={toggleView}
                  className="font-medium text-[#0E5F5F] hover:text-[#1ABC9C] dark:text-[#B2DFDB] dark:hover:text-[#4ECDC4] focus:outline-none"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isLogin ? "Sign up" : "Sign in"}
                </motion.button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
