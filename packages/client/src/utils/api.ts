import axios from 'axios';
import { getClientId } from './clientId';

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

export interface VotePayload {
  groupId: number;
  choice: 'A' | 'B';
}

export async function submitVote(payload: VotePayload): Promise<void> {
  await request.post('/vote', {
    groupId: payload.groupId,
    choice: payload.choice,
    clientId: getClientId(),
  });
}

export async function fetchVotedStatus(): Promise<number[]> {
  const { data } = await request.get<{ success: boolean; data: Array<{ group_id: number; choice: string }> }>('/status', {
    params: { clientId: getClientId() },
  });
  return data.data.map((item) => item.group_id);
}
