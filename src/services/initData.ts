import { collection, getDocs, addDoc, query, limit } from 'firebase/firestore';
import { db } from '../firebase';

export const initializeElectionData = async () => {
  try {
    // Check if data already exists
    const stepsSnap = await getDocs(query(collection(db, 'electionSteps'), limit(1)));
    if (!stepsSnap.empty) return; // Already initialized

    console.log("Initializing election data...");

    // Steps
    const steps = [
      { order: 1, title: "Eligibility Check", description: "Be 18+, a citizen, and resident.", category: "Voter" },
      { order: 2, title: "Voter Registration", description: "Register online or at a local office.", category: "Voter" },
      { order: 3, title: "Roll Verification", description: "Ensure your name is in the electoral roll.", category: "Voter" },
      { order: 4, title: "Candidate Review", description: "Research your local candidates.", category: "Election" },
      { order: 5, title: "Poll Location", description: "Find your assigned polling booth.", category: "Election" },
      { order: 6, title: "Election Day", description: "Show up with ID and cast your vote.", category: "Voting" }
    ];

    for (const step of steps) {
      await addDoc(collection(db, 'electionSteps'), step);
    }

    // Dates
    const dates = [
      { event: 'Registration Opens', date: new Date('2026-06-01'), region: 'National', type: 'registration', description: 'Begin your journey as a voter.' },
      { event: 'Deadline for Roll Verification', date: new Date('2026-09-15'), region: 'National', type: 'registration', description: 'Final check of voter lists.' },
      { event: 'National Election Day', date: new Date('2026-11-05'), region: 'National', type: 'voting', description: 'Public holiday for voting.' },
      { event: 'Results Announcement', date: new Date('2026-11-10'), region: 'National', type: 'results', description: 'Voices of the nation revealed.' }
    ];

    for (const d of dates) {
      await addDoc(collection(db, 'electionDates'), d);
    }

    // Quizzes
    const quizzes = [
      { 
        question: "What is the primary document required for voting?", 
        options: ["Voter ID Card", "Ration Card", "Work ID", "Student Card"], 
        correctAnswer: 0, 
        explanation: "The Voter ID Card (EPIC) is issued specifically for identification during elections.",
        category: "Basics"
      },
      { 
        question: "Can someone vote on behalf of another person?", 
        options: ["Yes, with permission", "Only for family", "No, never", "Only if they are busy"], 
        correctAnswer: 2, 
        explanation: "Voting is individual and secret. Deceased or absent voters cannot have someone else vote for them.",
        category: "Rules"
      }
    ];

    for (const q of quizzes) {
      await addDoc(collection(db, 'quizzes'), q);
    }

    console.log("Data initialization complete.");
  } catch (error) {
    console.error("Error initializing data:", error);
  }
};
