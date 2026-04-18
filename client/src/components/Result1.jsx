import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import "../components/css/App.css";

function Result1() {
  const [feeds, setFeeds] = useState([]);

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const newFeed = {
      id: Date.now(),
      videoFile: file,
      videoURL: URL.createObjectURL(file),
      threshold: 100,
      crowdCount: 0,
      prevCrowdCount: 0,
      rateOfChange: 1.0,
      lastCheckedTime: Date.now(),
      polling: false,
      alertShown: false,
      open: true,
      heatmap: ""
    };

    setFeeds((prev) => [...prev, newFeed]);
  };

  const handleThresholdChange = (id, value) => {
    setFeeds((prev) =>
      prev.map((feed) =>
        feed.id === id ? { ...feed, threshold: Number(value) } : feed
      )
    );
  };

  const handleSubmit = async (id) => {
    const feed = feeds.find((f) => f.id === id);
    if (!feed.videoFile) return alert("Upload a video first!");

    const formData = new FormData();
    formData.append("video", feed.videoFile);
    formData.append("threshold", feed.threshold);

    try {
      await axios.post("http://localhost:5000/upload", formData);
      setFeeds((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, polling: true } : f
        )
      );
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  useEffect(() => {
    const intervals = feeds.map((feed) => {
      if (!feed.polling) return null;

      return setInterval(async () => {
        try {
          const response = await axios.get("http://localhost:5000/process");
          const count = response.data.count;
          const heatmap = response.data.heatmap;

          setFeeds((prev) => {
            const updatedFeeds = [...prev]
              .sort((a, b) => b.crowdCount - a.crowdCount)
              .map((f) => {
                if (f.id === feed.id) {
                  const currentTime = Date.now();
                  const timeDiff = (currentTime - f.lastCheckedTime) / 1000;
                  const prevCount = f.crowdCount;
          
                  const rawChange = prevCount > 0 ? count / prevCount : 0;
                  const rateOfChange = Math.abs(Number(rawChange.toFixed(2)));
          
                  const shouldAlert = rateOfChange > 0.5 && !f.alertShown;
                  console.log(shouldAlert);
          
                  if (shouldAlert) {
                    alert("⚠️ Crowd limit exceeded or growing too fast!");
          
                    fetch("http://localhost:4000/api/email/send-alert", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({ count }),
                    })
                      .then((res) => res.json())
                      .then((data) => console.log("Alert sent", data))
                      .catch((err) => console.error("Error sending alert", err));
                  }
          
                  return {
                    ...f,
                    crowdCount: count,
                    prevCrowdCount: prevCount,
                    lastCheckedTime: currentTime,
                    rateOfChange,
                    heatmap: `data:image/jpeg;base64,${heatmap}`,
                    alertShown: f.alertShown || shouldAlert,
                  };
                }
                return f;
              });
          
            return updatedFeeds;
          });
          
        } catch (error) {
          console.error("Polling error:", error);
        }
      }, 1000);
    });

    return () => {
      intervals.forEach((interval) => interval && clearInterval(interval));
    };
  }, [feeds]);

  const toggleFeed = (id) => {
    setFeeds((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, open: !f.open } : f
      )
    );
  };

  return (
    <div className="min-h-screen p-8 space-y-6 bg-gradient-to-b from-teal-50 to-orange-50 text-gray-800">
      <h1 className="text-4xl font-bold mb-6">📹 Crowd Monitoring - Multi Feed</h1>

      <input
        type="file"
        accept="video/*"
        onChange={handleVideoChange}
        className="file:mr-4 file:py-2 file:px-4
          file:rounded-full file:border-0 file:text-sm file:font-semibold
          file:bg-black file:text-white hover:file:opacity-90"
      />

      {feeds.map((feed) => (
        <motion.div
          key={feed.id}
          className="border p-4 rounded-lg"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-semibold">🎥 Camera Feed {feed.id}</h2>
            <button
              className="bg-gray-300 hover:bg-gray-400 px-4 py-1 rounded"
              onClick={() => toggleFeed(feed.id)}
            >
              {feed.open ? "Close" : "Open"}
            </button>
          </div>

          {feed.open ? (
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex flex-col gap-3 lg:w-1/2">
                <video src={feed.videoURL} controls className="w-full rounded shadow" />

                <button
                  onClick={() => handleSubmit(feed.id)}
                  className="bg-black text-white px-6 py-2 rounded-full hover:scale-105 transition-transform"
                >
                  Start Monitoring
                </button>
              </div>

              <div className="flex flex-col lg:w-1/2 gap-4 items-center justify-between">
                <div className="mt-4 ml-4 mb-2 border-2 border-dashed border-pink-500 w-[85%] h-[95%] flex items-center justify-center text-pink-500 rounded-lg text-lg">
                  {feed.heatmap !== "" ? (
                    <img
                      src={feed.heatmap}
                      style={{ objectFit: "fill", height: "310px", width: "500px" }}
                      alt="Heatmap"
                    />
                  ) : (
                    <p>Heatmap</p>
                  )}
                </div>

                <div className="flex flex-row gap-2">
                  <div className="w-50 h-13 bg-gray-700 text-white flex flex-row gap-2 items-center justify-center rounded px-4 py-2">
                    <p className="text-lg">Crowd Count:</p>
                    <p className="text-3xl font-bold">{feed.crowdCount}</p>
                  </div>
                  <input
                    type="number"
                    value={feed.threshold}
                    onChange={(e) => handleThresholdChange(feed.id, e.target.value)}
                    className="w-40 p-2 text-lg rounded bg-gray-100 text-gray-800 border border-gray-400"
                    placeholder="Threshold"
                    min="0"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-100 rounded p-4 text-sm flex justify-between items-center">
              <p>📁 {feed.videoFile.name}</p>
              <p className="text-lg font-bold">Count: {feed.crowdCount}</p>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}

export default Result1;
