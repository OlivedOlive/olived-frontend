/** Where a website request stands, as the admin dashboard names it (olived-backend: EnquiryStatus). */
export const ENQUIRY_STATUSES = [["NEW", "New"], ["ANSWERED", "Answered"], ["WON", "Won"], ["LOST", "Not won"]] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number][0];
