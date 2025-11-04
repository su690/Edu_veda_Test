import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../../../shared/context/AppContext";

const API_BASE = "/api/v1";

const TakeAssessment = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useContext(AppContext);

  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "Student") {
      toast.error("Only students can take assessments");
      navigate("/");
      return;
    }

    // Fetch assessment details
    axios
      .get(`${API_BASE}/assessments/${assessmentId}`)
      .then((res) => {
        setAssessment(res.data);
        // Initialize time remaining if assessment has a time limit
        if (res.data.timeLimit) {
          setTimeRemaining(res.data.timeLimit * 60); // Convert minutes to seconds
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching assessment:", err);
        toast.error("Failed to load assessment");
        setLoading(false);
      });

    // Check if already submitted
    axios
      .get(`${API_BASE}/submissions?studentId=${currentUser.id}&assessmentId=${assessmentId}`)
      .then((res) => {
        const submissions = Array.isArray(res.data) ? res.data : res.data.submissions || [];
        if (submissions.length > 0) {
          setHasSubmitted(true);
          toast.info("You have already submitted this assessment");
        }
      })
      .catch((err) => {
        console.error("Error checking submission status:", err);
      });
  }, [assessmentId, currentUser, navigate]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0 || hasSubmitted) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.warning("Time's up! Auto-submitting your assessment...");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, hasSubmitted]);

  const handleAnswerChange = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer,
    });
  };

  const handleSubmit = async (e, isAutoSubmit = false) => {
    if (e) e.preventDefault();

    if (!isAutoSubmit) {
      const confirmed = window.confirm(
        "Are you sure you want to submit? You cannot change your answers after submission."
      );
      if (!confirmed) return;
    }

    setSubmitting(true);

    try {
      const submission = {
        student_id: currentUser.id,
        assessment_id: parseInt(assessmentId),
        course_id: assessment.courseId,
        answers: answers,
        submitted_at: new Date().toISOString(),
        status: "Submitted",
      };

      await axios.post(`${API_BASE}/submissions`, submission);
      toast.success("Assessment submitted successfully!");
      setHasSubmitted(true);
      
      // Navigate to grades page after 2 seconds
      setTimeout(() => {
        navigate("/my-grades");
      }, 2000);
    } catch (err) {
      console.error("Error submitting assessment:", err);
      toast.error("Failed to submit assessment. Please try again.");
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).length;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 text-lg">Assessment not found</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (hasSubmitted) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <svg
            className="mx-auto h-16 w-16 text-green-600 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h2 className="text-2xl font-bold text-green-800 mb-2">
            Already Submitted
          </h2>
          <p className="text-green-600 mb-6">
            You have already submitted this assessment. Please wait for your instructor to grade it.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate("/my-grades")}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              View My Grades
            </button>
            <button
              onClick={() => navigate("/learning-dashboard")}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-purple-700 mb-2">
              {assessment.title}
            </h1>
            <p className="text-gray-600">{assessment.description}</p>
          </div>
          {timeRemaining !== null && (
            <div
              className={`text-right ${
                timeRemaining < 300 ? "text-red-600" : "text-purple-600"
              }`}
            >
              <p className="text-sm font-semibold">Time Remaining</p>
              <p className="text-3xl font-bold">{formatTime(timeRemaining)}</p>
            </div>
          )}
        </div>

        <div className="flex gap-6 text-sm text-gray-600 border-t pt-4">
          <div>
            <span className="font-semibold">Type:</span> {assessment.type}
          </div>
          <div>
            <span className="font-semibold">Total Marks:</span> {assessment.totalMarks}
          </div>
          {assessment.timeLimit && (
            <div>
              <span className="font-semibold">Time Limit:</span> {assessment.timeLimit} minutes
            </div>
          )}
          <div>
            <span className="font-semibold">Due Date:</span>{" "}
            {new Date(assessment.dueDate).toLocaleDateString()}
          </div>
        </div>

        <div className="mt-4 bg-purple-50 border border-purple-200 rounded p-4">
          <p className="text-sm text-purple-800">
            <strong>Progress:</strong> {getAnsweredCount()} of {assessment.questions?.length || 0} questions answered
          </p>
        </div>
      </div>

      {/* Questions */}
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {assessment.questions && assessment.questions.length > 0 ? (
            assessment.questions.map((question, index) => (
              <div
                key={question.id || index}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <div className="flex items-start mb-4">
                  <span className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-semibold mr-3">
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-lg font-semibold mb-2">{question.question}</p>
                    {question.marks && (
                      <p className="text-sm text-gray-500">({question.marks} marks)</p>
                    )}
                  </div>
                </div>

                {/* Multiple Choice */}
                {question.type === "multiple-choice" && question.options && (
                  <div className="ml-11 space-y-2">
                    {question.options.map((option, optIndex) => (
                      <label
                        key={optIndex}
                        className="flex items-center p-3 border rounded-lg hover:bg-purple-50 cursor-pointer transition"
                      >
                        <input
                          type="radio"
                          name={`question-${question.id || index}`}
                          value={option}
                          checked={answers[question.id || index] === option}
                          onChange={(e) =>
                            handleAnswerChange(question.id || index, e.target.value)
                          }
                          className="mr-3 h-4 w-4 text-purple-600"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* True/False */}
                {question.type === "true-false" && (
                  <div className="ml-11 space-y-2">
                    {["True", "False"].map((option) => (
                      <label
                        key={option}
                        className="flex items-center p-3 border rounded-lg hover:bg-purple-50 cursor-pointer transition"
                      >
                        <input
                          type="radio"
                          name={`question-${question.id || index}`}
                          value={option}
                          checked={answers[question.id || index] === option}
                          onChange={(e) =>
                            handleAnswerChange(question.id || index, e.target.value)
                          }
                          className="mr-3 h-4 w-4 text-purple-600"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* Short Answer */}
                {question.type === "short-answer" && (
                  <div className="ml-11">
                    <input
                      type="text"
                      placeholder="Type your answer here..."
                      value={answers[question.id || index] || ""}
                      onChange={(e) =>
                        handleAnswerChange(question.id || index, e.target.value)
                      }
                      className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                )}

                {/* Essay */}
                {question.type === "essay" && (
                  <div className="ml-11">
                    <textarea
                      placeholder="Write your detailed answer here..."
                      value={answers[question.id || index] || ""}
                      onChange={(e) =>
                        handleAnswerChange(question.id || index, e.target.value)
                      }
                      rows="6"
                      className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
              <p className="text-yellow-800">No questions available for this assessment.</p>
            </div>
          )}
        </div>

        {/* Submit Button */}
        {assessment.questions && assessment.questions.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">
                  {getAnsweredCount()} of {assessment.questions.length} questions answered
                </p>
                {getAnsweredCount() < assessment.questions.length && (
                  <p className="text-sm text-yellow-600 mt-1">
                    ⚠️ Some questions are unanswered
                  </p>
                )}
              </div>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
                >
                  {submitting ? "Submitting..." : "Submit Assessment"}
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default TakeAssessment;
