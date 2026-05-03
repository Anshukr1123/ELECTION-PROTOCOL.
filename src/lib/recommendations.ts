import { UserProfile, ElectionDate } from '../services/election';

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  type: 'urgent' | 'info' | 'success';
  deadline?: string;
}

export function getNextAction(userProfile: UserProfile | null, electionDates: ElectionDate[]): Recommendation | null {
  if (!userProfile) return null;

  const now = new Date();
  
  // 1. Check Registration Status
  if (!userProfile.isRegistered) {
    const regDeadline = electionDates.find(d => d.type === 'registration');
    if (regDeadline) {
      const deadlineDate = new Date(regDeadline.date.seconds * 1000);
      const daysLeft = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysLeft > 0) {
        return {
          id: 'register',
          title: 'Voter Registration Required',
          description: `Register before the deadline to participate in the upcoming election.`,
          actionLabel: 'Register Now',
          type: daysLeft <= 7 ? 'urgent' : 'info',
          deadline: `${daysLeft} days left`
        };
      }
    }
  }

  // 2. Check Voter ID
  if (userProfile.isRegistered && !userProfile.hasVoterId) {
    return {
      id: 'voter-id',
      title: 'Obtain Voter ID Card',
      description: 'You are registered but need your physical or digital Voter ID for the polling booth.',
      actionLabel: 'Learn How',
      type: 'info'
    };
  }

  // 3. Voting Proximity
  const votingDate = electionDates.find(d => d.type === 'voting');
  if (votingDate) {
    const vDate = new Date(votingDate.date.seconds * 1000);
    const daysUntilVoting = Math.ceil((vDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilVoting > 0 && daysUntilVoting <= 14) {
      return {
        id: 'find-booth',
        title: 'Locate Your Polling Booth',
        description: `Election Day is in ${daysUntilVoting} days. Verify your polling location today.`,
        actionLabel: 'Find Booth',
        type: 'urgent',
        deadline: `${daysUntilVoting} days away`
      };
    }
  }

  // 4. Default Success
  if (userProfile.isRegistered && userProfile.hasVoterId) {
    return {
      id: 'all-set',
      title: 'You Are Prepared',
      description: 'Your registration and ID are verified. Keep tracking election updates here.',
      actionLabel: 'View Updates',
      type: 'success'
    };
  }

  return null;
}
