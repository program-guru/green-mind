import { RegisterPayload, UpdateUserPayload, User } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const handleResponse = async <T>(res: Response): Promise<T> => {
	let data: any;
	try {
		data = await res.json();
	} catch {
		return Promise.reject("Invalid server response");
	}

	if (!res.ok) {
		return Promise.reject(data?.message || "Something went wrong");
	}

	return data.data;
};

export const updateProfile = async (
	payload: UpdateUserPayload
): Promise<User> => {
	const res = await fetch(`${API_BASE_URL}/user-service/api/user`, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
		},
		credentials: "include",
		body: JSON.stringify(payload),
	});

	return handleResponse<User>(res);
};

export const updatePassword = async (
  oldPassword: string,
  newPassword: string ): Promise<void> => {
  const res = await fetch(`${API_BASE_URL}/auth-service/api/update-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ oldPassword, newPassword }),
  });

  return handleResponse<void>(res);
}