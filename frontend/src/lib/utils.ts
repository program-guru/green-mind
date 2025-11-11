import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { RegisterEmailProps, SOSEmailProps } from "./types";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}
export function formatDate(
	input: string | undefined,
	options?: Intl.DateTimeFormatOptions
): string {
	if (!input) return "";

	const date = new Date(input);

	if (isNaN(date.getTime())) {
		return input; // fallback if invalid date
	}

	// Default formatting options
	const defaultOptions: Intl.DateTimeFormatOptions = {
		year: "numeric",
		month: "long", // "short" for "Oct", "long" for "October"
		day: "numeric",
	};

	return date.toLocaleDateString(undefined, options || defaultOptions);
}

/**
 * Checks if assessment results contain any severe risk levels that warrant an SOS alert
 * Returns an object with severe domains if any are found, otherwise null
 */
export function checkForSevereRiskLevels(
	assessmentResult: any
): Record<string, string> | null {
	if (!assessmentResult || !assessmentResult.domains) {
		return null;
	}

	const severeRiskDomains: Record<string, string> = {};

	Object.entries(assessmentResult.domains).forEach(
		([domain, scores]: [string, any]) => {
			const riskLevel = scores.risk_level
				?.toLowerCase()
				.replace(/_/g, " ");
			const normalizedDomain = domain.toLowerCase();

			// Check for severe levels in stress, anxiety, and depression
			if (
				(normalizedDomain === "stress" ||
					normalizedDomain === "anxiety" ||
					normalizedDomain === "depression") &&
				riskLevel === "severe"
			) {
				severeRiskDomains[domain] = "Severe";
			}

			// Check for very poor wellbeing
			if (
				normalizedDomain === "wellbeing" &&
				riskLevel === "very low"
			) {
				severeRiskDomains[domain] = "Very Low";
			}
		}
	);

	return Object.keys(severeRiskDomains).length > 0
		? severeRiskDomains
		: null;
}

export const emotionColors: Record<
	string,
	{ border: string; background: string }
> = {
	admiration: {
		border: "rgb(219, 39, 119)",
		background: "rgba(219, 39, 119, 0.15)",
	},
	amusement: {
		border: "rgb(245, 158, 11)",
		background: "rgba(245, 158, 11, 0.15)",
	},
	anger: {
		border: "rgb(220, 38, 38)",
		background: "rgba(220, 38, 38, 0.15)",
	},
	annoyance: {
		border: "rgb(249, 115, 22)",
		background: "rgba(249, 115, 22, 0.15)",
	},
	approval: {
		border: "rgb(101, 163, 13)",
		background: "rgba(101, 163, 13, 0.15)",
	}, // lime-600 - changed to be distinct
	caring: {
		border: "rgb(236, 72, 153)",
		background: "rgba(236, 72, 153, 0.15)",
	},
	confusion: {
		border: "rgb(168, 85, 247)",
		background: "rgba(168, 85, 247, 0.15)",
	},
	curiosity: {
		border: "rgb(14, 165, 233)",
		background: "rgba(14, 165, 233, 0.15)",
	},
	desire: {
		border: "rgb(190, 24, 93)",
		background: "rgba(190, 24, 93, 0.15)",
	},
	disappointment: {
		border: "rgb(100, 116, 139)",
		background: "rgba(100, 116, 139, 0.15)",
	},
	disapproval: {
		border: "rgb(185, 28, 28)",
		background: "rgba(185, 28, 28, 0.15)",
	},
	disgust: {
		border: "rgb(132, 204, 22)",
		background: "rgba(132, 204, 22, 0.15)",
	},
	embarrassment: {
		border: "rgb(244, 114, 182)",
		background: "rgba(244, 114, 182, 0.15)",
	},
	excitement: {
		border: "rgb(251, 191, 36)",
		background: "rgba(251, 191, 36, 0.15)",
	},
	fear: {
		border: "rgb(124, 58, 237)",
		background: "rgba(124, 58, 237, 0.15)",
	},
	gratitude: {
		border: "rgb(5, 150, 105)",
		background: "rgba(5, 150, 105, 0.15)",
	}, // emerald-600 - darker teal-green
	grief: {
		border: "rgb(71, 85, 105)",
		background: "rgba(71, 85, 105, 0.15)",
	},
	joy: {
		border: "rgb(250, 204, 21)",
		background: "rgba(250, 204, 21, 0.15)",
	},
	love: {
		border: "rgb(244, 63, 94)",
		background: "rgba(244, 63, 94, 0.15)",
	},
	nervousness: {
		border: "rgb(147, 51, 234)",
		background: "rgba(147, 51, 234, 0.15)",
	},
	neutral: {
		border: "rgb(107, 114, 128)",
		background: "rgba(107, 114, 128, 0.15)",
	},
	optimism: {
		border: "rgb(34, 211, 238)",
		background: "rgba(34, 211, 238, 0.15)",
	},
	pride: {
		border: "rgb(217, 70, 239)",
		background: "rgba(217, 70, 239, 0.15)",
	},
	realization: {
		border: "rgb(59, 130, 246)",
		background: "rgba(59, 130, 246, 0.15)",
	},
	relief: {
		border: "rgb(74, 222, 128)",
		background: "rgba(74, 222, 128, 0.15)",
	},
	remorse: {
		border: "rgb(99, 102, 241)",
		background: "rgba(99, 102, 241, 0.15)",
	},
	sadness: {
		border: "rgb(37, 99, 235)",
		background: "rgba(37, 99, 235, 0.15)",
	},
	surprise: {
		border: "rgb(251, 146, 60)",
		background: "rgba(251, 146, 60, 0.15)",
	},
};

/**
 * Generates a beautifully formatted HTML email for successful registration
 */
export function generateRegistrationEmail(props: RegisterEmailProps): string {
	const { userName, userEmail } = props;

	return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to GreenMind</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f0fdfa;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0fdfa; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #0f766e 0%, #134e4a 100%); padding: 40px 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">
                                🌿 GreenMind
                            </h1>
                            <p style="margin: 10px 0 0 0; color: #99f6e4; font-size: 16px; font-weight: 500;">
                                Digital Mental Wellness
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 20px 0; color: #134e4a; font-size: 24px; font-weight: 600;">
                                Welcome Aboard, ${userName}! 🎉
                            </h2>
                            
                            <p style="margin: 0 0 16px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                                Thank you for joining <strong>GreenMind</strong>, your trusted companion on the journey to better mental wellness.
                            </p>
                            
                            <p style="margin: 0 0 16px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                                Your account has been successfully created with the email address:
                            </p>
                            
                            <div style="background-color: #ccfbf1; border-left: 4px solid #0f766e; padding: 16px; margin: 20px 0; border-radius: 4px;">
                                <p style="margin: 0; color: #134e4a; font-size: 16px; font-weight: 600;">
                                    📧 ${userEmail}
                                </p>
                            </div>
                            
                            <p style="margin: 24px 0 16px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                                <strong>What's Next?</strong>
                            </p>
                            
                            <ul style="margin: 0 0 24px 0; padding-left: 24px; color: #374151; font-size: 16px; line-height: 1.8;">
                                <li>Take personalized mental health assessments</li>
                                <li>Chat with our AI-powered wellness assistant</li>
                                <li>Track your emotional journey over time</li>
                                <li>Access resources tailored to your needs</li>
                            </ul>
                            
                            <p style="margin: 0 0 16px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                                We're here to support you every step of the way. Remember, taking care of your mental health is a sign of strength, not weakness.
                            </p>
                            
                            <div style="text-align: center; margin: 32px 0;">
                                <a href="${
								process.env.NEXT_PUBLIC_APP_URL ||
								"https://greenmind.app"
							}" style="display: inline-block; background: linear-gradient(135deg, #0f766e 0%, #134e4a 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 2px 4px rgba(15, 118, 110, 0.3);">
                                    Get Started Now
                                </a>
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f0fdfa; padding: 30px; text-align: center; border-top: 1px solid #ccfbf1;">
                            <p style="margin: 0 0 8px 0; color: #0f766e; font-size: 16px; font-weight: 600;">
                                GreenMind Support System
                            </p>
                            <p style="margin: 0; color: #5eead4; font-size: 14px; line-height: 1.5;">
                                Your privacy and well-being are our top priorities.<br/>
                                If you need help, we're just a message away.
                            </p>
                            <p style="margin: 16px 0 0 0; color: #99f6e4; font-size: 12px;">
                                © ${new Date().getFullYear()} GreenMind. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
	`.trim();
}

/**
 * Generates a beautifully formatted HTML email for SOS alerts to emergency contacts
 */
export function generateSOSEmail(props: SOSEmailProps): string {
	const { emergencyContactName, userName, domains } = props;

	// Generate domain risk level rows
	const domainRows = Object.entries(domains)
		.map(([domain, riskLevel]) => {
			// Determine color based on risk level
			let bgColor = "#ccfbf1";
			let textColor = "#0f766e";
			let borderColor = "#5eead4";

			const normalizedRisk = riskLevel.toLowerCase();
			if (
				normalizedRisk.includes("severe") ||
				normalizedRisk.includes("extremely severe")
			) {
				bgColor = "#fee2e2";
				textColor = "#991b1b";
				borderColor = "#f87171";
			} else if (normalizedRisk.includes("moderate")) {
				bgColor = "#fef3c7";
				textColor = "#92400e";
				borderColor = "#fbbf24";
			} else if (normalizedRisk.includes("mild")) {
				bgColor = "#fef3c7";
				textColor = "#92400e";
				borderColor = "#fbbf24";
			}

			return `
				<tr>
					<td style="padding: 12px; border-bottom: 1px solid #e5e7eb; background-color: ${bgColor}; border-left: 4px solid ${borderColor};">
						<span style="color: ${textColor}; font-weight: 600; font-size: 15px;">
							${domain.charAt(0).toUpperCase() + domain.slice(1)}
						</span>
					</td>
					<td style="padding: 12px; border-bottom: 1px solid #e5e7eb; background-color: ${bgColor}; text-align: right;">
						<span style="color: ${textColor}; font-weight: 700; font-size: 15px;">
							${riskLevel.toUpperCase()}
						</span>
					</td>
				</tr>
			`;
		})
		.join("");

	return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GreenMind - Urgent Alert</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f0fdfa;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0fdfa; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden; border-top: 6px solid #dc2626;">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #0f766e 0%, #134e4a 100%); padding: 40px 30px; text-align: center;">
                            <div style="font-size: 48px; margin-bottom: 10px;">⚠️</div>
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                                URGENT ALERT
                            </h1>
                            <p style="margin: 10px 0 0 0; color: #99f6e4; font-size: 16px; font-weight: 500;">
                                GreenMind Automated Support System
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h2 style="margin: 0 0 20px 0; color: #134e4a; font-size: 22px; font-weight: 600;">
                                Hello ${emergencyContactName},
                            </h2>
                            
                            <div style="background-color: #fff7ed; border-left: 4px solid #f97316; padding: 14px; margin: 0 0 24px 0; border-radius: 4px;">
                                <p style="margin: 0; color: #9a3412; font-size: 14px; line-height: 1.5; font-style: italic;">
                                    ⚙️ <strong>Note:</strong> This is an automated alert from the <strong>GreenMind</strong> digital mental-wellness system.
                                </p>
                            </div>
                            
                            <div style="background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); border-left: 4px solid #dc2626; padding: 20px; margin: 24px 0; border-radius: 4px;">
                                <p style="margin: 0 0 12px 0; color: #991b1b; font-size: 17px; font-weight: 700;">
                                    🚨 Critical Alert
                                </p>
                                <p style="margin: 0; color: #7f1d1d; font-size: 15px; line-height: 1.6;">
                                    The user <strong>${userName}</strong> has shown signs of <strong>severe emotional distress</strong> during an assessment or chat session.
                                </p>
                            </div>
                            
                            <h3 style="margin: 32px 0 16px 0; color: #134e4a; font-size: 18px; font-weight: 600;">
                                Assessment Results:
                            </h3>
                            
                            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
                                <thead>
                                    <tr style="background-color: #0f766e;">
                                        <th style="padding: 14px; text-align: left; color: #ffffff; font-size: 15px; font-weight: 600;">Domain</th>
                                        <th style="padding: 14px; text-align: right; color: #ffffff; font-size: 15px; font-weight: 600;">Risk Level</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${domainRows}
                                </tbody>
                            </table>
                            
                            <div style="background-color: #fef3c7; border-left: 4px solid #d97706; padding: 20px; margin: 32px 0; border-radius: 4px;">
                                <p style="margin: 0 0 12px 0; color: #92400e; font-size: 16px; font-weight: 700;">
                                    ⚡ Immediate Action Required
                                </p>
                                <p style="margin: 0; color: #78350f; font-size: 15px; line-height: 1.6;">
                                    We recommend you <strong>reach out to ${userName} immediately</strong> to ensure their safety and emotional well-being.
                                </p>
                            </div>
                            
                            <h3 style="margin: 32px 0 16px 0; color: #134e4a; font-size: 18px; font-weight: 600;">
                                What You Can Do:
                            </h3>
                            
                            <ul style="margin: 0 0 24px 0; padding-left: 24px; color: #374151; font-size: 15px; line-height: 1.8;">
                                <li><strong>Contact them immediately</strong> via phone or in person</li>
                                <li>Listen without judgment and offer support</li>
                                <li>Help them access professional mental health services</li>
                                <li>If there's immediate danger, contact emergency services</li>
                            </ul>
                            
                            <div style="background-color: #dbeafe; border-left: 4px solid #2563eb; padding: 16px; margin: 24px 0; border-radius: 4px;">
                                <p style="margin: 0 0 8px 0; color: #1e40af; font-size: 15px; font-weight: 600;">
                                    📞 Mental Health Resources:
                                </p>
                                <p style="margin: 0; color: #1e3a8a; font-size: 14px; line-height: 1.6;">
                                    • National Suicide Prevention Lifeline: 988<br/>
                                    • Crisis Text Line: Text HOME to 741741<br/>
                                    • SAMHSA Helpline: 1-800-662-4357
                                </p>
                            </div>
                            
                            <p style="margin: 24px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6; font-style: italic;">
                                If necessary, please contact local mental-health helplines or emergency services.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f0fdfa; padding: 30px; text-align: center; border-top: 1px solid #ccfbf1;">
                            <p style="margin: 0 0 8px 0; color: #0f766e; font-size: 16px; font-weight: 600;">
                                – GreenMind Support System
                            </p>
                            <p style="margin: 0; color: #5eead4; font-size: 13px; line-height: 1.5;">
                                This message is auto-generated. Please treat it as <strong>confidential</strong> and act with care.
                            </p>
                            <p style="margin: 16px 0 0 0; color: #99f6e4; font-size: 12px;">
                                © ${new Date().getFullYear()} GreenMind. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
	`.trim();
}
