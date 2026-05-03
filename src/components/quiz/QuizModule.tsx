import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, Check, X, Award, RotateCcw, ChevronRight, BookOpen } from 'lucide-react';
import { getQuizzes, Quiz, getUserProfile } from '../../services/election';
import { db } from '../../firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';

export default function QuizModule({ userId }: { userId: string }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      const data = await getQuizzes();
      if (data.length === 0) {
        const mockQuizzes: Quiz[] = [
          {
            id: '1',
            question: "What is the minimum age required to vote in national elections?",
            options: ["16 years", "18 years", "21 years", "25 years"],
            correctAnswer: 1,
            explanation: "In most democratic systems, the voting age was lowered to 18 years to encourage youth participation in building the nation.",
            category: "Eligibility"
          },
          {
            id: '2',
            question: "Which document is primarily used as proof for voting?",
            options: ["School ID", "Bank Passbook", "Voter ID Card", "Library Card"],
            correctAnswer: 2,
            explanation: "A Voter ID card (also known as EPIC) is the primary document, although other government IDs like Passport or Aadhaar are also often accepted.",
            category: "Documents"
          },
          {
            id: '3',
            question: "What is marked on your finger after casting a vote?",
            options: ["Sticker", "Rubber band", "Indelible Ink", "Pen mark"],
            correctAnswer: 2,
            explanation: "Indelible ink is used to prevent duplicate voting. It stays on the finger for several days.",
            category: "Process"
          }
        ];
        setQuizzes(mockQuizzes);
      } else {
        setQuizzes(data);
      }
      setLoading(false);
    };
    fetchQuizzes();
  }, []);

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    if (index === quizzes[currentIndex].correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const handleNext = async () => {
    if (currentIndex < quizzes.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
      // Save progress to firebase
      try {
        const userRef = doc(db, 'userProfiles', userId);
        await updateDoc(userRef, {
          completedQuizzes: arrayUnion(...quizzes.map(q => q.id))
        });
      } catch (e) {
        console.error("Error saving quiz progress", e);
      }
    }
  };

  const resetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowResult(false);
  };

  if (loading) return <div className="p-8 text-center text-slate-400">Loading quizzes...</div>;

  if (showResult) {
    return (
      <div className="p-6 bg-slate-50 min-h-full flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-3xl shadow-xl w-full text-center"
        >
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Award className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Quiz Completed!</h2>
          <p className="text-slate-500 mb-8">You've unlocked the <span className="font-bold text-slate-900">Civic Awareness Badge</span></p>
          
          <div className="flex flex-col gap-3 mb-8">
            <div className="p-4 bg-slate-50 rounded-2xl flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-600">Total Questions</span>
              <span className="font-bold text-slate-900">{quizzes.length}</span>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-600">Correct Answers</span>
              <span className="font-bold text-green-600">{score}</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={resetQuiz}
              className="flex-1 flex items-center justify-center gap-2 p-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
              Retry
            </button>
            <button
              id="back-to-home"
              className="flex-[2] flex items-center justify-center gap-2 p-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200"
              onClick={() => window.location.reload()}
            >
              Finish
              <Check className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentQuiz = quizzes[currentIndex];

  return (
    <div className="p-8 bg-[#FDFDFB] min-h-full">
      <div className="mb-12 flex justify-between items-end">
        <div>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-2">Test your knowledge</h3>
          <h2 className="text-5xl font-serif italic text-slate-900 leading-none">Civic Quiz</h2>
        </div>
        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-full uppercase tracking-widest border border-blue-100">
          {currentIndex + 1} of {quizzes.length}
        </span>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
        {/* Simplified Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-50">
          <motion.div 
            className="h-full bg-blue-600"
            animate={{ width: `${((currentIndex + 1) / quizzes.length) * 100}%` }}
          />
        </div>

        <div className="pt-4">
          <div className="flex items-center gap-2 text-blue-600 mb-6">
            <HelpCircle className="w-5 h-5 opacity-40" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{currentQuiz.category}</span>
          </div>
          <h3 className="text-3xl font-serif font-normal text-slate-900 mb-10 leading-tight">{currentQuiz.question}</h3>

          <div className="space-y-4">
            {currentQuiz.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuiz.correctAnswer;
              
              let buttonClass = "bg-slate-50 border-slate-100 text-slate-700";
              if (isAnswered) {
                if (isCorrect) buttonClass = "bg-green-50 border-green-200 text-green-700";
                else if (isSelected) buttonClass = "bg-red-50 border-red-200 text-red-700 shadow-inner";
                else buttonClass = "bg-slate-50 border-slate-50 text-slate-300";
              } else if (isSelected) {
                buttonClass = "bg-blue-50 border-blue-600 text-blue-600";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(idx)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center justify-between font-medium group ${buttonClass}`}
                >
                  <span className="flex items-center gap-4">
                    <span className={`w-6 h-6 rounded-full border border-current flex items-center justify-center text-[10px] font-bold ${isSelected ? 'bg-blue-600 text-white border-blue-600' : ''}`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {option}
                  </span>
                  {isAnswered && isCorrect && <Check className="w-4 h-4" />}
                  {isAnswered && isSelected && !isCorrect && <X className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence>
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-12 pt-8 border-t border-slate-50"
            >
              <div className="flex gap-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                <div className="shrink-0 p-3 bg-white rounded-2xl shadow-sm h-fit">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Context</h4>
                  <p className="text-sm text-slate-600 leading-relaxed font-serif italic">{currentQuiz.explanation}</p>
                </div>
              </div>
              <button
                onClick={handleNext}
                className="mt-8 w-full p-5 bg-slate-900 text-white rounded-full font-bold flex items-center justify-center gap-3 hover:bg-black transition-all text-xs uppercase tracking-widest shadow-xl shadow-slate-100"
              >
                {currentIndex === quizzes.length - 1 ? "Complete Challenge" : "Next Question"}
                <ChevronRight className="w-4 h-4 font-bold" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
