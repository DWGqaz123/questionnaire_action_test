import { create } from 'zustand';
import { getVotedGroups, markGroupVoted, hasVotedAll } from '../utils/clientId';
import { submitVote, fetchVotedStatus } from '../utils/api';

interface VoteState {
  currentGroup: number;
  votes: Record<number, 'A' | 'B'>;
  votedGroups: number[];
  isSubmitting: boolean;
  allDone: boolean;

  init: () => Promise<void>;
  selectChoice: (groupId: number, choice: 'A' | 'B') => void;
  submitCurrentVote: (groupId: number) => Promise<boolean>;
  goNext: () => void;
}

const useVoteStore = create<VoteState>((set, get) => ({
  currentGroup: 1,
  votes: {},
  votedGroups: [],
  isSubmitting: false,
  allDone: false,

  init: async () => {
    let votedGroups = getVotedGroups();

    try {
      const serverVoted = await fetchVotedStatus();
      for (const g of serverVoted) {
        if (!votedGroups.includes(g)) {
          markGroupVoted(g);
        }
      }
      votedGroups = getVotedGroups();
    } catch {
      // fallback to localStorage only
    }

    const allDone = votedGroups.length >= 3;
    const currentGroup = allDone ? 3 : Math.min(...[1, 2, 3].filter((g) => !votedGroups.includes(g)), 3);
    set({ votedGroups, allDone, currentGroup });
  },

  selectChoice: (groupId, choice) => {
    set((state) => ({
      votes: { ...state.votes, [groupId]: choice },
    }));
  },

  submitCurrentVote: async (groupId) => {
    const { votes } = get();
    const choice = votes[groupId];
    if (!choice) return false;

    set({ isSubmitting: true });
    try {
      await submitVote({ groupId, choice });
      markGroupVoted(groupId);
      const votedGroups = getVotedGroups();
      const allDone = hasVotedAll();
      set({ votedGroups, allDone, isSubmitting: false });
      return true;
    } catch {
      set({ isSubmitting: false });
      return false;
    }
  },

  goNext: () => {
    set((state) => ({
      currentGroup: Math.min(state.currentGroup + 1, 3),
    }));
  },
}));

export default useVoteStore;
