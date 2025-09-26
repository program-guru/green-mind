"use client";

import { useState } from "react";
import {
	IoLockClosedOutline,
	IoEyeOutline,
	IoEyeOffOutline,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogFooter,
	DialogClose,
} from "@/components/ui/dialog";

export default function ChangePasswordDialog({
	onPasswordChange,
}: {
	onPasswordChange: (
		oldPassword: string,
		newPassword: string,
		confirmPassword: string
	) => Promise<boolean>; // Modified to return Promise<boolean>
}) {
	const [open, setOpen] = useState(false);
	const [oldPassword, setOldPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showOld, setShowOld] = useState(false);
	const [showNew, setShowNew] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [error, setError] = useState("");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const success = await onPasswordChange(
			oldPassword,
			newPassword,
			confirmPassword
		);
		if (success) {
			setOpen(false);
			// Reset form
			setOldPassword("");
			setNewPassword("");
			setConfirmPassword("");
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button variant="ghost" className="rounded-full">
					<IoLockClosedOutline className="mr-2" /> Change
					Password
				</Button>
			</DialogTrigger>

			<DialogContent className="sm:max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
				<DialogHeader className="text-center">
					<DialogTitle className="text-xl font-bold dark:text-white">
						Change Password
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="mt-4 space-y-4">
					<Input
						type={showOld ? "text" : "password"}
						placeholder="Current Password"
						value={oldPassword}
						onChange={(e) => setOldPassword(e.target.value)}
					/>
					<Input
						type={showNew ? "text" : "password"}
						placeholder="New Password"
						value={newPassword}
						onChange={(e) => setNewPassword(e.target.value)}
					/>
					<Input
						type={showConfirm ? "text" : "password"}
						placeholder="Confirm New Password"
						value={confirmPassword}
						onChange={(e) =>
							setConfirmPassword(e.target.value)
						}
					/>

					{error && (
						<p className="text-red-500 text-sm">{error}</p>
					)}

					<DialogFooter className="flex justify-end gap-2 mt-2">
						<DialogClose asChild>
							<Button
								variant="outline"
								className="rounded-full"
							>
								Cancel
							</Button>
						</DialogClose>
						<Button
							type="submit"
							className="rounded-full bg-[#1ABC9C] text-white hover:bg-[#16a085]"
						>
							Save Changes
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
