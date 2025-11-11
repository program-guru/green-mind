"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
	IoPersonCircleOutline,
	IoPencil,
	IoSave,
	IoClose,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ChangePasswordDialog from "@/components/Profile/ChangePasswordDialogue";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";
import { toast } from "@/components/Layout/Toast";
import { formatDate } from "@/lib/utils";
import { updateProfile, updatePassword } from "@/services/profile";
import JournalStreak from "@/components/Dashboard/JournalStreak";
interface UserProfile {
	name: string;
	email: string;
	mobileNumber?: string;
	dob?: string;
	emergencyContact?: string;
}

export default function ProfilePage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] = useState<UserProfile | null>(null);
	useEffect(() => {
		if (user) {
			setFormData({
				name: user.name ?? "",
				email: user.email ?? "",
				mobileNumber: user.mobileNumber ?? "",
				dob: user.dob ?? "",
				emergencyContact: user.emergencyContact ?? "",
			});
		}
	}, [user]);

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	if (!user || !formData) return null;

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => (prev ? { ...prev, [name]: value } : prev));
	};

	const handleUpdateProfile = async () => {
		if (!formData) return;

		// Validation
		if (
			!formData.name ||
			!formData.email ||
			!formData.mobileNumber ||
			!formData.dob ||
			!formData.emergencyContact
		) {
			toast.error("All fields are required!");
			return;
		}

		try {
			const updatePromise = updateProfile({
				name: formData.name,
				email: formData.email,
				mobileNumber: formData.mobileNumber,
				dob: formData.dob,
				emergencyContact: formData.emergencyContact,
			});

			await toast.promise(updatePromise, {
				loading: "Updating profile...",
				success: "Profile updated successfully!",
				error: (err) =>
					err?.toString() || "Failed to update profile",
			});

			setIsEditing(false);
		} catch (error) {
			// Error is handled by toast.promise
		}
	};
	const handlePasswordChange = async (
		oldPassword: string,
		newPassword: string,
		confirmPassword: string
	): Promise<boolean> => {
		if (newPassword !== confirmPassword) {
			toast.error("New password and confirm password do not match!");
			return false;
		}

		try {
			await toast.promise(updatePassword(oldPassword, newPassword), {
				loading: "Updating password...",
				success: "Password changed successfully!",
				error: (err) =>
					err?.toString() || "Failed to change password",
			});
			return true; // Return true on success
		} catch (error) {
			return false; // Return false on error
		}
	};

	return (
		<ProtectedRoute>
			<div className="h-fit pt-[100px] bg-gradient-to-br from-green-100 to-emerald-200 dark:from-[#1B2735]/90 dark:to-[#0F2027]/90 py-12 px-4 sm:px-6 lg:px-8">
				<motion.div
					initial={{ opacity: 0, y: 24 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
					className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden"
				>
					{/* Header */}
					<div className="bg-gradient-to-r from-[#0E5F5F] to-[#0B3D3D] p-10 text-center relative">
						<div className="w-28 h-28 mx-auto rounded-full bg-white/20 flex items-center justify-center shadow-lg">
							<IoPersonCircleOutline
								className="text-white/90"
								size={90}
							/>
						</div>
						<h1 className="text-4xl font-bold text-white mt-5">
							{formData.name}
						</h1>
						<p className="text-[#B2DFDB] mt-1">
							{formData.email}
						</p>
					</div>

					{/* Profile Fields */}
					<div className="p-8">
						<div className="grid gap-6 sm:grid-cols-2">
							<ProfileField
								label="Full Name"
								name="name"
								value={formData.name}
								isEditing={isEditing}
								onChange={handleInputChange}
							/>
							<ProfileField
								label="Email"
								name="email"
								value={formData.email}
								isEditing={isEditing}
								onChange={handleInputChange}
							/>
							<ProfileField
								label="Phone Number"
								name="mobileNumber"
								value={formData.mobileNumber || ""}
								isEditing={isEditing}
								onChange={handleInputChange}
							/>
							<ProfileField
								label="Date of Birth"
								name="dob"
								value={formatDate(formData.dob) || ""}
								isEditing={isEditing}
								onChange={handleInputChange}
								type="date"
							/>
							<ProfileField
								label="Emergency Contact"
								name="emergencyContact"
								value={formData.emergencyContact || ""}
								isEditing={isEditing}
								onChange={handleInputChange}
							/>
						</div>
					</div>

					{/* Actions */}
					<div className="border-t dark:border-gray-700 p-6 flex flex-col sm:flex-row justify-end items-center gap-4">
						<ChangePasswordDialog
							onPasswordChange={handlePasswordChange}
						/>

						<AnimatePresence mode="wait">
							{isEditing ? (
								<motion.div
									key="editing-buttons"
									initial={{ opacity: 0, x: 12 }}
									animate={{ opacity: 1, x: 0 }}
									exit={{ opacity: 0, x: 12 }}
									transition={{ duration: 0.2 }}
									className="flex gap-4"
								>
									<Button
										variant="outline"
										className="rounded-full"
										onClick={() => {
											setIsEditing(false);
											setFormData(user);
										}}
									>
										<IoClose className="mr-2" />{" "}
										Cancel
									</Button>
									<Button
										className="rounded-full bg-[#1ABC9C] text-white hover:bg-[#16a085] transition-colors duration-200"
										onClick={handleUpdateProfile}
									>
										<IoSave className="mr-2" />{" "}
										Save Changes
									</Button>
								</motion.div>
							) : (
								<motion.div
									key="edit-button"
									initial={{ opacity: 0, x: 12 }}
									animate={{ opacity: 1, x: 0 }}
									exit={{ opacity: 0, x: 12 }}
									transition={{ duration: 0.2 }}
								>
									<Button
										variant="outline"
										className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
										onClick={() =>
											setIsEditing(true)
										}
									>
										<IoPencil className="mr-2" />{" "}
										Edit Profile
									</Button>
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				</motion.div>
			</div>
			            <JournalStreak />
		</ProtectedRoute>
	);
}

function ProfileField({
	label,
	name,
	value,
	isEditing,
	onChange,
	type = "text",
}: {
	label: string;
	name: string;
	value: string;
	isEditing: boolean;
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	type?: string;
}) {
	return (
		<div className="relative">
			<label
				htmlFor={name}
				className="text-sm text-gray-500 dark:text-gray-400"
			>
				{label}
			</label>
			<AnimatePresence mode="wait">
				{isEditing ? (
					<motion.div
						key="input"
						initial={{ opacity: 0, y: -8 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 8 }}
					>
						<Input
							id={name}
							name={name}
							type={type}
							value={value}
							onChange={onChange}
							className="mt-1 text-base dark:bg-gray-700 dark:border-gray-600"
						/>
					</motion.div>
				) : (
					<motion.p
						key="text"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className="mt-1 text-base font-medium text-gray-900 dark:text-gray-100 h-10 flex items-center"
					>
						{value || "—"}
					</motion.p>
				)}
			</AnimatePresence>
		</div>
	);
}
