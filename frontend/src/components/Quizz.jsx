import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from 'react-router-dom';

const Quizz = () => {
  const [quizData, setQuizData] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showScore, setShowScore] = useState(false);
  const [score, setScore] = useState(0);
  const [evaluated, setEvaluated] = useState({});
  const advanceTimeout = useRef(null);
  const navigate = useNavigate();
  

  useEffect(() => {
    let mounted = true;
    const fetchQuiz = async () => {
      try {
        const response = await axios.post("https://qna-and-quizz-from-pdf.onrender.com/loadquiz");
        if (!mounted) return;
        setQuizData(response.data.quiz || []);
      } catch (error) {
        console.error("Error fetching quiz:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchQuiz();
    return () => {
      mounted = false;
    };
  }, [navigate]);


  const optionIsCorrect = (option, question) => {
    if (!question) return false;
    const corr = question.correct_answer;
    if (option === corr) return true;
    const prefix = String(option).split(".")[0].trim();
    if (String(prefix) === String(corr)) return true;

    if (String(option).trim() === String(question.options?.[corr])) return true;
    return false;
  };

  React.useEffect(() => {
    return () => {
      if (advanceTimeout.current) clearTimeout(advanceTimeout.current);
    };
  }, []);

  const handleAnswer = (qIndex, option) => {

    if (evaluated[qIndex]) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: option }));
    const question = quizData[qIndex];
    const correct = optionIsCorrect(option, question);
    setEvaluated((prev) => ({ ...prev, [qIndex]: { selected: option, correct } }));
    if (correct) setScore((s) => s + 1);


    if (advanceTimeout.current) clearTimeout(advanceTimeout.current);
    advanceTimeout.current = setTimeout(() => {
      if (qIndex < quizData.length - 1) {
        setCurrentQuestion((s) => s + 1);
      } else {
        setShowScore(true);
      }
    }, 800);
  };

  

  if (loading)
    return (
      <div className="quiz-loading py-12 text-center">
        <div className="loader" aria-hidden />
        <p className="mt-4 text-gray-600">Loading quiz...</p>
      </div>
    );

  if (quizData.length === 0)
    return (
      <div className="py-12 text-center text-gray-600">
        <p>No quiz available.</p>
      </div>
    );

  const q = quizData[currentQuestion];

  return (
    <div className="quiz-wrapper max-w-3xl mx-auto mt-10 p-6">
      <div className="quiz-card bg-white shadow-lg rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">{q.title || "Quiz"}</h2>
            <p className="text-sm text-gray-500">Question {currentQuestion + 1} of {quizData.length}</p>
          </div>
          <div className="w-48">
            <div className="progress h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="progress-bar bg-gradient-to-r from-green-400 to-blue-500 h-full"
                style={{ width: `${((currentQuestion + 1) / quizData.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="question mb-6">
          <p className="text-gray-700 text-lg" dangerouslySetInnerHTML={{ __html: q.question }} />
        </div>

        <div className="options grid gap-3">
          {q.options.map((opt, j) => {
            const selected = answers[currentQuestion] === opt;
            const evalForQ = evaluated[currentQuestion];
            const isCorrect = optionIsCorrect(opt, q);

            let inlineStyle = {};
            if (evalForQ) {
              if (isCorrect) {
                inlineStyle = { backgroundColor: '#ecfdf5', borderColor: '#10b981' };
              } else if (selected && !isCorrect) {
                inlineStyle = { backgroundColor: '#fff1f2', borderColor: '#ef4444' };
              } else {
                inlineStyle = { opacity: 0.95 };
              }
            }

            return (
              <label
                key={j}
                className={`option-card flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-shadow ${evalForQ ? 'locked' : 'hover:shadow-sm'}`}
                style={inlineStyle}
              >
                <input
                  type="radio"
                  name={`q${currentQuestion}`}
                  value={opt}
                  checked={selected}
                  onChange={() => handleAnswer(currentQuestion, opt)}
                  className="option-radio"
                />
                <span className="text-gray-800 flex-1" dangerouslySetInnerHTML={{ __html: opt }} />
                {evalForQ && isCorrect && (
                  <span className="text-green-600 font-bold ml-2">✓</span>
                )}
                {evalForQ && selected && !isCorrect && (
                  <span className="text-red-600 font-bold ml-2">✕</span>
                )}
              </label>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-500">Answered: {Object.keys(evaluated).length} / {quizData.length}</div>
            <div class="flex flex-col gap-2 mt-7">
              <div className="text-sm text-gray-500">Progress: {currentQuestion + 1} / {quizData.length}</div>
              <button class="p-1 bg-blue-400 rounded  hover:bg-blue-600 transition" onClick={() => window.location.reload()}>New Quiz</button>
            </div>
        </div>
      </div>

      {showScore && (
        <div className="score-modal fixed inset-0 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full text-center">
            <h3 className="text-2xl font-bold mb-2">Your Score</h3>
            <p className="text-lg text-gray-700 mb-4">You scored {score} out of {quizData.length}</p>
            <button class="p-1 bg-blue-400 rounded  hover:bg-blue-600 transition" onClick={() => window.location.reload()}>New Quiz</button>
            <div className="flex justify-center gap-3">
              <button className="btn-primary" onClick={() => { 
                setShowScore(false); 
                setCurrentQuestion(0); 
                setAnswers({}); 
                setEvaluated({});
                setScore(0); 
                if (advanceTimeout.current) clearTimeout(advanceTimeout.current);
              }}>
                Retry
              </button>
              <button className="btn-secondary" onClick={() => setShowScore(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quizz;
