import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Clock, CheckCircle2, ShieldAlert, FileDown, RotateCcw, AlertTriangle } from 'lucide-react';

interface IQuestion {
  question: string;
  options: string[];
  correct: number; // index of correct option
}

const MOCK_QUESTIONS: IQuestion[] = [
  {
    question: "What does an octagonal red sign on the road indicate?",
    options: ["Speed Limit", "Stop", "Yield/Give Way", "Hospital Ahead"],
    correct: 1
  },
  {
    question: "A triangular road sign pointing downwards indicates:",
    options: ["No Entry", "School Ahead", "Give Way", "One Way Traffic"],
    correct: 2
  },
  {
    question: "When an emergency vehicle (ambulance/fire engine) approaches with sirens on, you must:",
    options: ["Maintain speed", "Accelerate to clear path", "Pull over to the side and give free passage", "Honk to alert other drivers"],
    correct: 2
  },
  {
    question: "Continuous single yellow lines in the center of a two-lane road indicate:",
    options: ["Overtaking allowed anytime", "Overtaking prohibited except with extreme caution", "Parking allowed", "Reversing allowed"],
    correct: 1
  },
  {
    question: "What is the speed limit when passing a school zone in residential sectors?",
    options: ["25 km/h", "50 km/h", "70 km/h", "No limit"],
    correct: 0
  },
  {
    question: "A flashing red traffic signal light means:",
    options: ["Speed up and clear crossing", "Stop completely, look, and proceed only when safe", "Slow down to caution speed", "Signal is out of order"],
    correct: 1
  },
  {
    question: "Zebra crossing white lines on the road are intended for:",
    options: ["Overtaking lane indicators", "Two-wheeler parking spaces", "Pedestrian crossing right of way", "Emergency vehicle lanes"],
    correct: 2
  },
  {
    question: "Who has the right of way at a roundabout?",
    options: ["Vehicles already inside the roundabout", "Vehicles entering from the left", "Larger commercial trucks only", "Vehicles driving fastest"],
    correct: 0
  },
  {
    question: "What is the standard validity period of a Learner's License (LL) in India?",
    options: ["1 Month", "6 Months", "1 Year", "5 Years"],
    correct: 1
  },
  {
    question: "While driving, holding or using a mobile phone is permitted:",
    options: ["If driving slow under 20km/h", "Using hands-free speaker mode only", "Never under any circumstances", "Only during highway cruising"],
    correct: 2
  }
];

const MockTest: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [testStarted, setTestStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  
  // Timer (5 minutes = 300 seconds)
  const [timeLeft, setTimeLeft] = useState(300);
  const [testCompleted, setTestCompleted] = useState(false);
  
  // Results from backend
  const [gradingResult, setGradingResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchApplication = async () => {
    try {
      const res = await api.get(`/applications/${id}`);
      setApp(res.data);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load application details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  // Countdown timer effect
  useEffect(() => {
    if (!testStarted || testCompleted) return;

    if (timeLeft <= 0) {
      handleSubmitTest();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [testStarted, timeLeft, testCompleted]);

  const handleSelectOption = (optIdx: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentIdx]: optIdx
    }));
  };

  const handleNext = () => {
    if (currentIdx < MOCK_QUESTIONS.length - 1) {
      setCurrentIdx(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    }
  };

  const handleSubmitTest = async () => {
    setSubmitting(true);
    setTestCompleted(true);
    setErrorMsg('');
    try {
      // Map answers to flat array based on question index
      const flatAnswers = MOCK_QUESTIONS.map((_, index) => {
        return answers[index] !== undefined ? answers[index] : -1;
      });

      const res = await api.post(`/applications/${id}/submit-mock-test`, {
        answers: flatAnswers
      });
      setGradingResult(res.data);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit test results.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f19]">
        <div className="w-8 h-8 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl min-h-screen space-y-6">
      {/* Intro / Start Screen */}
      {!testStarted && !testCompleted && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-xl space-y-6 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white font-sans">Learner's License Mock Test</h2>
            <p className="text-xs text-slate-500 mt-1">Indian Road Safety & Traffic Regulations Assessment</p>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border dark:border-slate-800/80 text-left space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider text-[10px]">Test Instructions:</h4>
            <p>1. Total Questions: <strong>10 Multiple Choice Questions (MCQ)</strong>.</p>
            <p>2. Time Limit: <strong>5 minutes (300 seconds)</strong>. Unfinished attempts will auto-submit.</p>
            <p>3. Passing Criteria: You must score at least <strong>60% (6/10 correct answers)</strong> to clear.</p>
            <p>4. Upon passing, your Learner's License PDF will be generated immediately on-screen.</p>
          </div>

          <button
            onClick={() => setTestStarted(true)}
            className="w-full py-3.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-md shadow-saffron-500/10 transition-all"
          >
            Start Mock Exam
          </button>
        </div>
      )}

      {/* Active Exam Screen */}
      {testStarted && !testCompleted && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
          {/* Header Info */}
          <div className="flex justify-between items-center border-b dark:border-slate-800 pb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Question {currentIdx + 1} of {MOCK_QUESTIONS.length}
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-red-500 bg-red-500/10 px-3 py-1.5 rounded-lg">
              <Clock size={14} className="animate-spin" />
              <span>Time Left: {formatTime(timeLeft)}</span>
            </div>
          </div>

          {/* Question text */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
              {MOCK_QUESTIONS[currentIdx].question}
            </h3>

            {/* Options */}
            <div className="grid grid-cols-1 gap-3">
              {MOCK_QUESTIONS[currentIdx].options.map((opt, oIdx) => {
                const isSelected = answers[currentIdx] === oIdx;
                return (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectOption(oIdx)}
                    className={`w-full p-4 rounded-xl border text-left text-xs font-semibold transition-all duration-200 ${
                      isSelected
                        ? 'border-saffron-500 bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 ring-2 ring-saffron-500/35'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700/60 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center border-t dark:border-slate-800 pt-4 mt-6">
            <button
              onClick={handlePrev}
              disabled={currentIdx === 0}
              className="px-4 py-2 border dark:border-slate-800 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30"
            >
              Previous
            </button>

            {currentIdx < MOCK_QUESTIONS.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl"
              >
                Next Question
              </button>
            ) : (
              <button
                onClick={handleSubmitTest}
                className="px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white text-xs font-bold rounded-xl shadow-md"
              >
                Submit Exam
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results View */}
      {testCompleted && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
          {submitting ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-8 h-8 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Evaluating Test Results...</p>
            </div>
          ) : gradingResult ? (
            <div className="space-y-6 text-center animate-in zoom-in-95 duration-200">
              {gradingResult.passed ? (
                /* Clear Screen */
                <>
                  <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <CheckCircle2 size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">Congratulations! Passed</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      You cleared the mock test with a score of <strong>{gradingResult.score}%</strong>.
                    </p>
                  </div>
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                    Learner License Number Generated: {gradingResult.licenseNumber}
                  </div>
                  <div className="flex flex-col gap-3">
                    {gradingResult.pdfUrl && (
                      <a
                        href={gradingResult.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-center gap-1.5 py-3 bg-tricolor-green hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md"
                      >
                        <FileDown size={14} />
                        Download Learner's License
                      </a>
                    )}
                    <button
                      onClick={() => navigate('/dashboard')}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all"
                    >
                      Return to Citizen Dashboard
                    </button>
                  </div>
                </>
              ) : (
                /* Failed Screen */
                <>
                  <div className="mx-auto w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
                    <ShieldAlert size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">Assessment Not Cleared</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Your score: <strong>{gradingResult.score}%</strong>. A minimum of 60% is required to qualify.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => navigate(`/book-slot/${id}/LL_test`)}
                      className="w-full flex items-center justify-center gap-1.5 py-3 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-md"
                    >
                      <RotateCcw size={14} />
                      Reschedule Mock Slot
                    </button>
                    <button
                      onClick={() => navigate('/dashboard')}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all"
                    >
                      Return to Citizen Dashboard
                    </button>
                  </div>
                </>
              )}

              {/* Review Question Answers for learning */}
              <div className="border-t dark:border-slate-800 pt-6 text-left space-y-4">
                <h4 className="font-extrabold text-xs text-slate-500 uppercase tracking-wider">Test Review Questionnaire</h4>
                <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                  {MOCK_QUESTIONS.map((q, idx) => {
                    const userAns = answers[idx];
                    const isCorrect = userAns === q.correct;
                    return (
                      <div key={idx} className="p-3 border dark:border-slate-800 rounded-xl text-xs space-y-1.5 bg-slate-50/50 dark:bg-slate-800/10">
                        <div className="font-bold text-slate-900 dark:text-white">{idx+1}. {q.question}</div>
                        <div className="flex justify-between items-center text-[10px]">
                          <span>Your answer: <strong className={isCorrect ? 'text-emerald-500' : 'text-red-500'}>
                            {userAns !== undefined && userAns > -1 ? q.options[userAns] : 'Not Answered'}
                          </strong></span>
                          {!isCorrect && (
                            <span className="text-emerald-500">Correct: <strong>{q.options[q.correct]}</strong></span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold rounded-lg">
              {errorMsg || 'An error occurred while grading. Please check your connectivity.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MockTest;
