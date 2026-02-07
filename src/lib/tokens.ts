import crypto from "crypto";

/**
 * Generates a 6-digit numeric activation token for VR clients.
 * Format: "000000" to "999999"
 */
export function generateActivationToken(): string {
    // Generate a random number between 0 and 999999
    const num = crypto.randomInt(0, 1000000);
    // Pad with leading zeros to ensure 6 digits
    return num.toString().padStart(6, "0");
}

/**
 * Checks if the current date is within the rental period.
 * @param rentalStart The start date of the rental
 * @param rentalEnd The end date of the rental
 * @returns boolean
 */
export function isWithinRentalPeriod(rentalStart: Date, rentalEnd: Date): boolean {
    const now = new Date();
    // Ensure the dates are comparable (ignoring time if needed, but here we use full precision)
    return now >= rentalStart && now <= rentalEnd;
}
