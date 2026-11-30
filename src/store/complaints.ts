export interface ClaimDetails {
  selection: string;
  details: string;
  tags: string[];
  photo: string;
}

export interface ClaimReply {
  response?: string;
  resolved?: boolean;
}

export const CLAIM_REPLIES_KEY = 'tramas-claim-replies';

export function readClaim(id: string): ClaimDetails | null {
  try {
    return JSON.parse(localStorage.getItem(`tramas-claim-${id}`) ?? 'null');
  } catch {
    return null;
  }
}
