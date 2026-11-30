export const WEEKLY_DEMO_SALES = [480, 520, 610, 730];
export const DEMO_MONTH_SALES = WEEKLY_DEMO_SALES.reduce((total, value) => total + value, 0);
export const DEMO_PIECE_VIEWS: Record<string, number> = { p2: 812, p3: 468 };
export const DEMO_NEW_FOLLOWERS = [7, 10, 13, 16];
