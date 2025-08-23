import React, { useState, useEffect } from "react";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

export default function MockthiestDashboard() {
    const [page, setPage] = useState("dashboard");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [testHistory, setTestHistory] = useState([]);
    const [analytics, setAnalytics] = useState({ totalCorrect: 0, totalWrong: 0, topicBreakdown: {} });
    const [currentTest, setCurrentTest] = useState(null);
    const [mode, setMode] = useState("practice");
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [timeLeft, setTimeLeft] = useState(3 * 3600);

    const API_BASE = import.meta.env.VITE_API_BASE_URL; // Ensure this points to your Render backend

    // Fetch tests and analytics from backend
    useEffect(() => {
        const fetchData = async () => {
            try {
                const testsRes = await fetch(`${API_BASE}/api/tests`);
                if (!testsRes.ok) throw new Error("Failed to fetch tests");
                const testsData = await testsRes.json();
                setTestHistory(testsData);

                const analyticsRes = await fetch(`${API_BASE}/api/analytics`);
                if (!analyticsRes.ok) throw new Error("Failed to fetch analytics");
                const analyticsData = await analyticsRes.json();
                setAnalytics(analyticsData);
            } catch (err) {
                setError(err.message);
            }
        };
        fetchData();
    }, []);

    // Exam timer
    useEffect(() => {
        if (currentTest && mode === "exam" && timeLeft > 0) {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        submitTest();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [currentTest, mode, timeLeft]);

    // Upload PDF test
    const handleUpload = async (e) => {
        setIsLoading(true);
        setError(null);
        try {
            const file = e.target.files[0];
            if (!file) throw new Error("No file selected");
            if (file.type !== "application/pdf") throw new Error("Only PDF allowed");
            if (file.size > 10 * 1024 * 1024) throw new Error("File too large. Max 10MB");

            const formData = new FormData();
            formData.append("pdf", file);

            const res = await fetch(`${API_BASE}/api/upload`, {
                method: "POST",
                body: formData,
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Upload failed");
            }

            const newTest = await res.json();
            setTestHistory(prev => [...prev, newTest]);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
            e.target.value = null;
        }
    };

    // Start a test
    const startTest = (test) => {
        if (!test.questions?.length) {
            setError("No questions in this test");
            return;
        }
        setCurrentTest(test);
        setCurrentQuestion(0);
        setAnswers([]);
        setTimeLeft(3 * 3600);
        setPage("exam");
    };

    // Select answer
    const selectAnswer = (option) => {
        if (mode === "practice") {
            const isCorrect = currentTest.questions[currentQuestion].answer === option;
            setError(isCorrect ? "Correct!" : "Incorrect. Try again.");
        }
        setAnswers(prev => {
            const newAnswers = [...prev];
            newAnswers[currentQuestion] = option;
            return newAnswers;
        });
    };

    // Submit test
    const submitTest = async () => {
        if (!currentTest) return;
        try {
            const res = await fetch(`${API_BASE}/api/submit-test`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: currentTest.id,
                    answers,
                    timeTaken: 3 * 3600 - timeLeft,
                }),
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Submit failed");
            }

            const result = await res.json();
            setTestHistory(prev => prev.map(t =>
                t.id === currentTest.id ? { ...t, score: result.score, accuracy: result.accuracy } : t
            ));
            setCurrentTest(null);
            setPage("history");
        } catch (err) {
            setError(err.message);
        }
    };

    const dismissError = () => setError(null);

    const analyticsData = Object.entries(analytics.topicBreakdown).map(([subject, count]) => ({
        subject,
        wrong: count,
    }));

    return (
        <div className="flex h-screen bg-gray-100">
            <div className="w-64 bg-white shadow-lg p-4 flex flex-col justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-blue-600 mb-6">Mockthiest</h1>
                    <nav className="space-y-2">
                        <Button className="w-full" onClick={() => setPage("dashboard")}>Dashboard</Button>
                        <Button className="w-full" onClick={() => setPage("history")}>Test History</Button>
                        <Button className="w-full" onClick={() => setPage("exam")}>Take Test</Button>
                    </nav>
                </div>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
                {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 p-4 bg-red-100 text-red-700 rounded-xl flex justify-between">
                        <span>{error}</span>
                        <Button onClick={dismissError} className="bg-red-500 text-white">Dismiss</Button>
                    </motion.div>
                )}

                {page === "dashboard" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h2 className="text-xl font-semibold mb-4">Performance Analytics</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={analyticsData}>
                                <XAxis dataKey="subject" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="wrong" fill="#ef4444" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="mt-4">Total Correct: {analytics.totalCorrect} | Total Wrong: {analytics.totalWrong}</p>
                    </motion.div>
                )}

                {page === "history" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h2 className="text-xl font-semibold mb-4">Test History</h2>
                        <div className="grid gap-4">
                            {testHistory.map((t) => (
                                <Card key={t.id}>
                                    <CardContent className="p-4 flex justify-between">
                                        <div>
                                            <h3 className="font-semibold">{t.name}</h3>
                                            <p>Score: {t.score} | Accuracy: {t.accuracy}%</p>
                                            <p className="text-sm text-gray-500">Tags: {t.tags.join(", ")}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">⏱ {t.time}</p>
                                            <Button onClick={() => startTest(t)}>Take Test</Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </motion.div>
                )}

                {page === "exam" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {currentTest ? (
                            <div className="bg-white p-6 rounded-xl shadow">
                                <div className="flex justify-between mb-4">
                                    <h2 className="text-xl font-semibold">{currentTest.name}</h2>
                                    <div>
                                        <select value={mode} onChange={(e) => setMode(e.target.value)} className="p-2 border rounded-md">
                                            <option value="practice">Practice Mode</option>
                                            <option value="exam">Exam Mode</option>
                                        </select>
                                    </div>
                                </div>
                                {mode === "exam" && (
                                    <p className="text-gray-600 mb-4">
                                        Time Remaining: {Math.floor(timeLeft / 3600)}h {Math.floor((timeLeft % 3600) / 60)}m {timeLeft % 60}s
                                    </p>
                                )}
                                <div className="mb-4">
                                    <p className="font-semibold">Question {currentQuestion + 1} of {currentTest.questions.length}</p>
                                    <p>{currentTest.questions[currentQuestion].text}</p>
                                    <p className="text-sm text-gray-500">Tags: {currentTest.questions[currentQuestion].tags.join(", ")}</p>
                                    <div className="mt-2 space-y-2">
                                        {currentTest.questions[currentQuestion].options.map((opt, i) => (
                                            <Button
                                                key={i}
                                                onClick={() => selectAnswer(opt)}
                                                className={`w-full text-left ${answers[currentQuestion] === opt ? "bg-blue-100" : ""}`}
                                                disabled={isLoading}
                                            >
                                                {opt}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex justify-between">
                                    <Button
                                        onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                                        disabled={currentQuestion === 0 || isLoading}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        onClick={() => setCurrentQuestion(prev => Math.min(currentTest.questions.length - 1, prev + 1))}
                                        disabled={currentQuestion === currentTest.questions.length - 1 || isLoading}
                                    >
                                        Next
                                    </Button>
                                    {mode === "exam" && (
                                        <Button onClick={submitTest} disabled={isLoading}>Submit Test</Button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white p-6 rounded-xl shadow">
                                <h2 className="text-xl font-semibold mb-4">Mock Exam Environment</h2>
                                <p className="text-gray-600 mb-4">Upload a PDF test to start in JEE Main/Advanced mode.</p>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={handleUpload}
                                    disabled={isLoading}
                                    className="mb-4 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                {isLoading && <p className="text-gray-600 mb-4">Uploading...</p>}
                            </div>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    );
}
