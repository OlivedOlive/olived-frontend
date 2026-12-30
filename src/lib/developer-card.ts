/** Opens the card about the developer of the website (src/components/layout/DeveloperCard.tsx), from anywhere. */
export const DEVELOPER_CARD_EVENT = "olived:developer";

/** The link of the search result that opens the card, instead of a page. */
export const DEVELOPER_CARD_HREF = "#developer";

export const openDeveloperCard = () => window.dispatchEvent(new Event(DEVELOPER_CARD_EVENT));
