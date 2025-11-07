import { SendEmailRequest } from "@/lib/types";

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

export const sendEmail = async (request: SendEmailRequest): Promise<void> => {
    try {
        const res = await fetch(`${API_BASE_URL}/email-service/sendMail`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(request)
        });
        return await handleResponse<void>(res);
    } catch (err: any) {
        return Promise.reject(
            err?.toString() || "Could not send email"
        );
    }
}