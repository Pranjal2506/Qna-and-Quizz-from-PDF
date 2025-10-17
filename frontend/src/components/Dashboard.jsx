import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [user, setUser] = useState('');
  const [fileName, setFileName] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/');

      try {
        const res = await axios.get('https://qna-and-quizz-from-pdf.onrender.com/protected', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (mounted) setUser(res.data.username || '');
      } catch (err) {
        console.error(err);
        alert('Session expired. Please login again.');
        navigate('/');
      }
    };
    fetchUser();
    return () => {
      mounted = false;
    };
  }, [navigate]);

const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    setFileName(file.name);

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      const res = await axios.post("https://qna-and-quizz-from-pdf.onrender.com/upload_pdf", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setResponse(res.data.message || "Uploaded successfully!");
    } catch (err) {
      console.error(err);
      setResponse("Error uploading file!");
    } finally {
      setUploading(false);
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-sky-50 via-white to-slate-100 p-6">
      <div className="w-full max-w-3xl bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">Welcome{user ? `, ${user}` : ''} 👋</h1>
            <p className="text-sm text-slate-500">Upload a PDF to power the Q&A bot or start a quiz.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-gradient-to-br from-white to-slate-50 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-medium text-slate-700 mb-2">Upload PDF</h3>
            <p className="text-sm text-slate-500 mb-4">Choose a PDF containing questions or course material.</p>

            <label className={`flex items-center gap-3 cursor-pointer ${uploading ? 'opacity-70 pointer-events-none' : ''}`}>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploading}
              />
              <div className={`px-4 py-2 ${uploading ? 'bg-sky-400' : 'bg-sky-600'} text-white rounded shadow ${uploading ? '' : 'hover:bg-sky-700'} transition`}>{uploading ? 'Uploading...' : 'Choose file'}</div>
              <div className="text-sm text-slate-600">{fileName || 'No file selected'}</div>
            </label>
          </div>

          <div className="p-6 bg-gradient-to-br from-white to-slate-50 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-medium text-slate-700 mb-2">Start Learning</h3>
              <p className="text-sm text-slate-500 mb-4">Quickly navigate to the quiz or the Q&A bot.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => { if (fileName) { navigate('/quizz') } else { alert('Please upload a PDF first!'); } }}
                className="w-full sm:w-auto px-4 py-2 bg-emerald-500 text-white rounded-lg shadow hover:bg-emerald-600 transition"
                disabled={uploading}
                aria-disabled={uploading}
              >
                Start Quiz
              </button>

              <button
                onClick={() => { if (fileName) { navigate('/qnabot') } else { alert('Please upload a PDF first!'); } }}
                className="w-full sm:w-auto px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition"
                disabled={uploading}
                aria-disabled={uploading}
              >
                QnA Chat Bot
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-sm text-slate-500">Tip: Uploading a PDF lets the bot answer questions from that document.</div>
      </div>
    </div>
  );
};

export default Dashboard;
