import React, { useRef, useState } from "react";

export default function TurkishCartoonDubbingTrainer() {

  const [videoUrl, setVideoUrl] = useState(null);
  const [mode, setMode] = useState("arabic");
  const [playbackRate, setPlaybackRate] = useState(1);
  const [muted, setMuted] = useState(false);
  const [videoSize, setVideoSize] = useState(100);
  const [turkishSubtitle, setTurkishSubtitle] = useState("");

  const [chat, setChat] = useState([]);
  const [userMsg, setUserMsg] = useState("");

  const videoRef = useRef(null);

  // رفع الفيديو
  const handleVideoUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
    }
  };

  // تسجيل الصوت
  const startRecording = async () => {

    try {

      const video = videoRef.current;

      if (!video) return;

      video.currentTime = 0;
      video.playbackRate = playbackRate;

      await video.play();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      const recorder = new MediaRecorder(stream);

      const chunks = [];

      recorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };

      recorder.onstop = () => {

        const blob = new Blob(chunks, {
          type: "audio/webm"
        });

        const url = URL.createObjectURL(blob);

        const audio = document.getElementById("dub-audio");

        if (audio) {
          audio.src = url;
        }
      };

      recorder.start();

      video.onended = () => {
        recorder.stop();
      };

    } catch (err) {

      alert("اسمحي باستخدام الميكروفون");
    }
  };

  // AI Assistant
  const sendMessage = async () => {

    if (!userMsg.trim()) return;

    const updatedChat = [
      ...chat,
      {
        role: "user",
        text: userMsg
      }
    ];

    setChat(updatedChat);

    // رد تجريبي
    const aiReply = `
الترجمة التركية:
Merhaba! Bu bir profesyonel dublaj çevirisi.

النطق:
ميرهابا! بو بير بروفيشونيل دوبلاج تشيفيريسي
`;

    setTimeout(() => {

      setChat([
        ...updatedChat,
        {
          role: "ai",
          text: aiReply
        }
      ]);

    }, 700);

    setUserMsg("");
  };

  return (

    <div className="min-h-screen bg-gray-100 p-4">

      <h1 className="text-3xl font-bold mb-4">
        🎬 تطبيق الدبلجة التركية
      </h1>

      {/* رفع الفيديو */}
      <input
        type="file"
        accept="video/*"
        onChange={handleVideoUpload}
      />

      {/* الأوضاع */}
      <div className="flex gap-2 my-4">

        <button
          onClick={() => setMode("arabic")}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          عربي
        </button>

        <button
          onClick={() => setMode("turkish")}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          تركي
        </button>

        <button
          onClick={() => setMode("practice")}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          تدريب
        </button>

      </div>

      {/* السرعة */}
      <div className="my-3">

        <label>سرعة الفيديو: {playbackRate}x</label>

        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={playbackRate}
          onChange={(e) =>
            setPlaybackRate(Number(e.target.value))
          }
          className="w-full"
        />

      </div>

      {/* الحجم */}
      <div className="my-3">

        <label>حجم الفيديو</label>

        <input
          type="range"
          min="50"
          max="100"
          value={videoSize}
          onChange={(e) =>
            setVideoSize(Number(e.target.value))
          }
          className="w-full"
        />

      </div>

      {/* كتم */}
      <button
        onClick={() => setMuted(!muted)}
        className="bg-black text-white px-4 py-2 rounded"
      >
        {muted ? "تشغيل الصوت" : "كتم الصوت"}
      </button>

      {/* الفيديو */}
      {videoUrl && (

        <video
          ref={videoRef}
          src={videoUrl}
          controls
          muted={muted}
          style={{
            width: `${videoSize}%`
          }}
          className="mt-4 rounded shadow"
        />

      )}

      {/* الترجمة */}
      {(mode === "turkish" || mode === "practice") && (

        <textarea
          className="w-full mt-4 border p-3 rounded"
          placeholder="اكتبي الترجمة التركية..."
          value={turkishSubtitle}
          onChange={(e) =>
            setTurkishSubtitle(e.target.value)
          }
        />

      )}

      {/* التدريب */}
      {mode === "practice" && (

        <div className="mt-4">

          <button
            onClick={startRecording}
            className="bg-purple-700 text-white px-5 py-2 rounded"
          >
            🎤 تسجيل الدبلجة
          </button>

          <audio
            id="dub-audio"
            controls
            className="w-full mt-3"
          />

        </div>

      )}

      {/* AI */}
      <div className="mt-6 bg-white p-4 rounded shadow">

        <h2 className="text-xl font-bold mb-3">
          🤖 مساعد الدبلجة الذكي
        </h2>

        <div className="h-48 overflow-auto border p-2 mb-3 rounded">

          {chat.map((c, i) => (

            <div
              key={i}
              className={
                c.role === "ai"
                  ? "text-green-700"
                  : "text-blue-700"
              }
            >
              <b>{c.role === "ai" ? "AI" : "أنت"}:</b>

              <pre className="whitespace-pre-wrap">
                {c.text}
              </pre>

            </div>

          ))}

        </div>

        <div className="flex gap-2">

          <input
            className="flex-1 border p-2 rounded"
            value={userMsg}
            onChange={(e) =>
              setUserMsg(e.target.value)
            }
            placeholder="اسألي عن الترجمة أو النطق..."
          />

          <button
            onClick={sendMessage}
            className="bg-green-600 text-white px-4 rounded"
          >
            إرسال
          </button>

        </div>

      </div>

    </div>
  );
}import React from "react";
import "./style.css";

export default function App() {
  return (
    <div>
      <h1>Hello StackBlitz!</h1>
      <p>Start editing to see some magic happen :)</p>
    </div>
  );
}

