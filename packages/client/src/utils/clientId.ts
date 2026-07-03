import { v4 as uuidv4 } from 'uuid';

const CLIENT_ID_KEY = 'video_survey_client_id';
const VOTED_KEY = 'video_survey_voted_groups';

export function getClientId(): string {
  let clientId = localStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    clientId = uuidv4();
    localStorage.setItem(CLIENT_ID_KEY, clientId);
  }
  return clientId;
}

export function getVotedGroups(): number[] {
  const raw = localStorage.getItem(VOTED_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function markGroupVoted(groupId: number): void {
  const voted = getVotedGroups();
  if (!voted.includes(groupId)) {
    voted.push(groupId);
    localStorage.setItem(VOTED_KEY, JSON.stringify(voted));
  }
}

export function hasVotedAll(): boolean {
  return getVotedGroups().length >= 3;
}
