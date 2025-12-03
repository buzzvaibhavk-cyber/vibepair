"use client";
import React, { useEffect, useState, useRef } from "react";
/**
 * VibePair Prototype (Extended) — Updated Build
 * - Full matchmaking + VibeCheck chat (demo timers)
 * - Integrated Women Reward System: Queen Levels, Inner Circle Pass, Vibe Files, Red Flag Radar, Date Badges
 * - Simulated unlocks based on actions (complete 24-hour chat, accept match, invite woman)
 * - All rewards are client-side simulated for prototype/demo purposes
 *
 * Notes:
 * - Production must move reward state to backend and secure prestige unlocks
 * - Red Flag Radar uses simple keyword heuristics in messages for demo
 * - THIS FILE WAS SLIGHTLY MODIFIED TO FIX A STRING-LITERAL ISSUE (Vibe Files alert)
 */

const DEMO_WAIT_SECONDS = 5; // demo wait for next match (seconds)
const DEMO_PREMATCH_CHAT_SECONDS = 60; // demo shortened 60s instead of 24h (seconds)

const sampleMatches = [
  {
    id: "m1",
    name: "Aisha",
    age: 24,
    city: "Mumbai",
    photos: [
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80",
    ],
    bio: "Architecture student. Coffee lover. Long walks and honest conversations.",
  },
  {
    id: "m2",
    name: "Rhea",
    age: 26,
    city: "Bangalore",
    photos: [
      "https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?w=800&q=80",
      "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=800&q=80",
    ],
    bio: "Product designer. Weekend hikes and terrible puns.",
  },
];

// Utility: format seconds to mm:ss / h m s
function formatTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

export default function VibePairPrototypeExtended() {
  const [screen, setScreen] = useState("welcome");

  // user profile
  const [user, setUser] = useState({
    name: "",
    age: "",
    city: "",
    gender: "male",
    photos: [],
    vibeAnswers: {},
  });

  // matches
  const [matchesPool, setMatchesPool] = useState(sampleMatches);
  const [currentMatch, setCurrentMatch] = useState(null);
  const [isFetchingMatch, setIsFetchingMatch] = useState(false);
  const [screenMsg, setScreenMsg] = useState("");

  // chat
  const [chatTimer, setChatTimer] = useState(0);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const chatIntervalRef = useRef(null);
  const [decisionReady, setDecisionReady] = useState(false);

  // rewards & badges (female-targeted features simulated for all users)
  const [loveCoins, setLoveCoins] = useState(0); // currency if needed
  const [queenLevel, setQueenLevel] = useState(0); // 0 = none, increases to 1..5
  const [innerCirclePass, setInnerCirclePass] = useState(false);
  const [vibeFilesUnlocked, setVibeFilesUnlocked] = useState(false);
  const [redFlagStrength, setRedFlagStrength] = useState(0); // higher = better radar
  const [dateBadges, setDateBadges] = useState([]);

  // demo toggles
  const PREMATCH_SECONDS = DEMO_PREMATCH_CHAT_SECONDS;

  // simulate fetching match
  function fetchNextMatch() {
    if (matchesPool.length === 0) {
      setCurrentMatch(null);
      setScreenMsg("No matches available right now.");
      setIsFetchingMatch(false);
      setScreen("matchView");
      return;
    }
    setIsFetchingMatch(true);
    setScreen("matchFlow");
    setScreenMsg("Searching the best vibes for you...");
    setTimeout(() => {
      const next = matchesPool[0];
      setCurrentMatch(next);
      setMatchesPool((p) => p.slice(1));
      setIsFetchingMatch(false);
      setScreen("matchView");
      setScreenMsg("");
    }, DEMO_WAIT_SECONDS * 1000);
  }

  // onboarding handlers
  function handleOnboardChange(field, value) {
    setUser((u) => ({ ...u, [field]: value }));
  }

  function submitOnboarding(e) {
    e.preventDefault();
    if (!user.name || !user.age || !user.city) return alert("Fill name, age, city");
    setScreen("matchFlow");
    fetchNextMatch();
  }

  // start prematch chat
  function startPrematchChat() {
    setMessages([]);
    setInputMessage("");
    setDecisionReady(false);
    setChatTimer(PREMATCH_SECONDS);
    setScreen("chat");
  }

  useEffect(() => {
    if (screen === "chat" && chatTimer > 0) {
      chatIntervalRef.current = setInterval(() => {
        setChatTimer((t) => {
          if (t <= 1) {
            clearInterval(chatIntervalRef.current);
            setDecisionReady(true);
            // reward: completing a prematch chat grants coins & progression for women (or simulated here)
            handlePrematchCompletionRewards();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(chatIntervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, chatTimer]);

  function sendMessage() {
    if (!inputMessage.trim()) return;
    const text = inputMessage.trim();
    setMessages((m) => [...m, { from: "you", text, time: Date.now() }]);
    setInputMessage("");
    // check red flags on your outgoing messages too (demo)
    setTimeout(() => {
      const reply = generateAutoReply(text);
      setMessages((m) => [...m, { from: "them", text: reply, time: Date.now() }]);
      // analyze reply for red flags
      analyzeRedFlags(reply);
    }, 700 + Math.random() * 1000);
  }

  function generateAutoReply(msg) {
    const lowered = msg.toLowerCase();
    if (lowered.includes("hi") || lowered.includes("hey")) return "Hey! Nice to meet you — tell me something fun about your week.";
    if (lowered.includes("coffee")) return "I love coffee. Which cafe in the city do you like?";
    if (lowered.includes("movie")) return "Comedies for me — what about you?";
    if (lowered.includes("sxy") || lowered.includes("pic")) return "I prefer to keep things respectful. Tell me about your favourite trip instead.";
    return "Haha that's cool. Tell me more.";
  }

  // very simple keyword-based red flags analyzer for demo purposes
  function analyzeRedFlags(text) {
    const flags = ["pic", "send", "sex", "slut", "hot", "alone", "baby", "come over"];
    const lowered = text.toLowerCase();
    let found = 0;
    for (const f of flags) if (lowered.includes(f)) found++;
    if (found > 0) {
      // increase red-flag strength for the user who sees this (women benefit)
      setRedFlagStrength((s) => Math.min(5, s + found));
    }
  }

  function handlePrematchCompletionRewards() {
    // demo reward rules when a prematch chat completes (in production, only women earn / but we simulate)
    setLoveCoins((c) => c + 20);
    // level up queenLevel every 100 coins
    setQueenLevel((ql) => {
      const next = Math.min(5, ql + 1);
      if (next >= 3 && !innerCirclePass) setInnerCirclePass(true); // unlock inner circle at level 3
      if (next >= 2) setVibeFilesUnlocked(true);
      return next;
    });
    // award a date badge occasionally
    setDateBadges((b) => {
      const newBadges = [...b];
      if (!newBadges.includes("Master Conversationalist")) newBadges.push("Master Conversationalist");
      return newBadges;
    });
  }

  function acceptMatch() {
    // accept flow: give bigger reward
    setLoveCoins((c) => c + 100);
    setDateBadges((b) => {
      const nb = [...b];
      if (!nb.includes("First Date Champion")) nb.push("First Date Champion");
      return nb;
    });
    setScreen("accepted");
  }

  function passMatch() {
    setScreen("rejected");
  }

  function extendChat() {
    setChatTimer((t) => t + 30);
    setDecisionReady(false);
    // restart interval
    chatIntervalRef.current = setInterval(() => {
      setChatTimer((t) => {
        if (t <= 1) {
          clearInterval(chatIntervalRef.current);
          setDecisionReady(true);
          handlePrematchCompletionRewards();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }

  // UI: show Vibe Files insights (simulated)
  function getVibeFilesForCurrentMatch() {
    if (!currentMatch) return null;
    return {
      "Communication Style": "Calm, thoughtful replies",
      "Long-term Compatibility": "High (values align)",
      "Stress Response": "Polite, slightly reserved",
      "Commitment Index": "Medium-High",
    };
  }

  // invite friend simulation (increases rewards)
  function inviteFriend() {
    setLoveCoins((c) => c + 50);
    setQueenLevel((ql) => Math.min(5, ql + 1));
    setScreenMsg("Invite sent — when friend joins you get extra perks (demo)");
  }

  // ----- Render -----
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        {screen === "welcome" && (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <h1 className="text-3xl font-bold">VibePair</h1>
            <p className="mt-2 text-gray-600">Talk first. Match later.</p>
            <div className="mt-6 flex gap-4">
              <button className="flex-1 bg-black text-white py-3 rounded-xl" onClick={() => setScreen("onboard")}>Get Started</button>
            </div>
          </div>
        )}

        {screen === "onboard" && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Quick Profile</h2>
            <form onSubmit={submitOnboarding} className="space-y-3">
              <div>
                <label className="block text-sm text-gray-700">Full name</label>
                <input value={user.name} onChange={(e) => handleOnboardChange("name", e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-700">Age</label>
                  <input value={user.age} onChange={(e) => handleOnboardChange("age", e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-gray-700">City</label>
                  <input value={user.city} onChange={(e) => handleOnboardChange("city", e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700">Gender</label>
                <select value={user.gender} onChange={(e) => handleOnboardChange("gender", e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700">(Demo) Upload photos — paste image URLs separated by commas</label>
                <input value={user.photos.join(",")} onChange={(e) => handleOnboardChange("photos", e.target.value.split(",").map(s => s.trim()))} className="mt-1 w-full border rounded-lg px-3 py-2" />
                <p className="text-xs text-gray-400 mt-1">(Entering photos is optional for the prototype.)</p>
              </div>

              <div>
                <label className="block text-sm text-gray-700">Quick vibe question — how do you spend weekends?</label>
                <input value={user.vibeAnswers.weekend || ""} onChange={(e) => setUser(u => ({ ...u, vibeAnswers: { ...u.vibeAnswers, weekend: e.target.value } }))} className="mt-1 w-full border rounded-lg px-3 py-2" />
              </div>

              <div className="flex gap-3 mt-4">
                <button type="submit" className="flex-1 bg-black text-white py-3 rounded-xl">Create profile</button>
                <button type="button" onClick={() => setScreen("welcome")} className="flex-1 border rounded-xl py-3">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {screen === "matchFlow" && (
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <h3 className="text-lg font-semibold">{screenMsg || "Finding matches for you"}</h3>
            <p className="text-gray-500 mt-2">We prioritize safety and vibe — fetching your best matches now.</p>
            <div className="mt-6">
              <div className="inline-flex items-center gap-3 bg-black text-white px-4 py-2 rounded-full">Searching...</div>
            </div>
            <div className="mt-4 text-sm text-gray-400">(Demo uses fast fetching — in production timing will be tuned)</div>
          </div>
        )}

        {screen === "matchView" && currentMatch && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-start gap-4">
              <div className="w-2/5">
                <div className="rounded-lg overflow-hidden shadow-sm">
                  <img src={currentMatch.photos[0]} alt="photo" className="w-full h-48 object-cover" />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {currentMatch.photos.map((p, i) => (
                    <img key={i} src={p} className="h-20 w-full object-cover rounded-lg border" alt="thumb" />
                  ))}
                </div>
              </div>

              <div className="flex-1">
                <h2 className="text-2xl font-semibold">{currentMatch.name}, {currentMatch.age}</h2>
                <p className="text-gray-500">{currentMatch.city}</p>
                <p className="mt-3 text-gray-700">{currentMatch.bio}</p>

                <div className="mt-6 flex gap-3">
                  <button className="flex-1 bg-green-600 text-white py-3 rounded-xl" onClick={startPrematchChat}>Talk now</button>
                  <button className="flex-1 border py-3 rounded-xl" onClick={() => {
                    setScreen("matchFlow");
                    fetchNextMatch();
                  }}>Wait 5 min for another match</button>
                </div>

                <p className="text-xs text-gray-400 mt-3">Tip: if you choose to talk now, you won't have to wait for the next match.</p>

                <div className="mt-6 bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <div>Queen Level: <span className="font-medium">{queenLevel}</span></div>
                    <div>Inner Circle: <span className="font-medium">{innerCirclePass ? 'Yes' : 'No'}</span></div>
                    <div>Coins: <span className="font-medium">{loveCoins}</span></div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button onClick={() => inviteFriend()} className="px-3 py-2 border rounded-md text-sm">Invite a friend</button>
                    <button onClick={() => { setScreen('rewards'); }} className="px-3 py-2 border rounded-md text-sm">Open Rewards</button>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

        {screen === "chat" && currentMatch && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">VibeCheck Chat — {currentMatch.name}</h3>
                <p className="text-sm text-gray-500">Time remaining: <span className="font-medium">{formatTime(chatTimer)}</span></p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setScreen("matchView")} className="text-sm text-gray-500">Back</button>
                <div className="text-xs text-gray-400">{decisionReady ? "Decision ready" : "In conversation"}</div>
              </div>
            </div>

            <div className="border rounded-xl mt-4 p-4 h-64 overflow-auto bg-gray-50">
              {messages.length === 0 && <div className="text-gray-400">No messages yet. Say hi!</div>}
              {messages.map((m, i) => (
                <div key={i} className={`mb-3 max-w-[80%] ${m.from === 'you' ? 'ml-auto text-right' : ''}`}>
                  <div className={`inline-block p-3 rounded-xl ${m.from === 'you' ? 'bg-black text-white' : 'bg-white shadow-sm'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-3 items-center">
              <input value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} placeholder="Type a message..." className="flex-1 border rounded-xl px-4 py-2" />
              <button onClick={sendMessage} className="bg-black text-white px-4 py-2 rounded-xl">Send</button>
            </div>

            <div className="mt-4 flex gap-3">
              <button onClick={() => { setMessages(m => [...m, { from: 'you', text: 'Would you like to meet for coffee?', time: Date.now() }]); }} className="border rounded-xl px-4 py-2">Use AI opener</button>
              <button onClick={() => { extendChat(); }} className="border rounded-xl px-4 py-2">Extend (Premium)</button>
              <button onClick={() => { /* toggle red flag check */ alert('Red Flag Radar strength: ' + redFlagStrength); }} className="border rounded-xl px-4 py-2">Red Flag Radar</button>
            </div>

            {decisionReady && (
              <div className="mt-6 bg-gray-50 p-4 rounded-xl">
                <div className="text-sm text-gray-700">Chat window ended. Choose:</div>
                <div className="mt-3 flex gap-3">
                  <button onClick={acceptMatch} className="flex-1 bg-green-600 text-white py-2 rounded-xl">Accept</button>
                  <button onClick={passMatch} className="flex-1 bg-red-500 text-white py-2 rounded-xl">Pass</button>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === "accepted" && (
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <h2 className="text-2xl font-bold">Match Accepted!</h2>
            <p className="mt-2 text-gray-600">You and {currentMatch?.name} are matched. Keep chatting and plan your first date.</p>
            <div className="mt-4">
              <button className="bg-black text-white px-6 py-2 rounded-xl" onClick={() => { setScreen('matchFlow'); fetchNextMatch(); }}>Find more matches</button>
            </div>
          </div>
        )}

        {screen === "rejected" && (
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <h2 className="text-2xl font-bold">Passed</h2>
            <p className="mt-2 text-gray-600">You passed this match. We'll find another one.</p>
            <div className="mt-4">
              <button className="bg-black text-white px-6 py-2 rounded-xl" onClick={() => { setScreen('matchFlow'); fetchNextMatch(); }}>Next match</button>
            </div>
          </div>
        )}

        {screen === 'rewards' && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold">Rewards & Power-Ups</h2>
            <p className="text-gray-500 mt-1">Queen Level, Inner Circle, Vibe Files, Red Flag Radar, Date Badges</p>

            <div className="mt-4 grid grid-cols-1 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-600">Queen Level</div>
                    <div className="text-lg font-medium">Level {queenLevel}</div>
                    <div className="text-xs text-gray-400 mt-1">Earn by completing chats & inviting women. Unlock status & powers.</div>
                  </div>
                  <div>
                    <button onClick={() => alert('Queen Aura active (demo)')} className="px-3 py-2 bg-purple-100 rounded-md">Activate</button>
                  </div>
                </div>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-600">Inner Circle Pass</div>
                    <div className="text-lg font-medium">{innerCirclePass ? 'Unlocked' : 'Locked'}</div>
                    <div className="text-xs text-gray-400 mt-1">Unlocks priority access to top men and freeze matches.</div>
                  </div>
                  <div>
                    {!innerCirclePass ? <button onClick={() => { setInnerCirclePass(true); setScreenMsg('Inner Circle unlocked (demo)'); }} className="px-3 py-2 bg-green-100 rounded-md">Unlock</button> : <button onClick={() => alert('Inner Circle active (demo)')} className="px-3 py-2 bg-green-200 rounded-md">Use</button>}
                  </div>
                </div>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-600">Vibe Files</div>
                    <div className="text-lg font-medium">{vibeFilesUnlocked ? 'Available' : 'Locked'}</div>
                    <div className="text-xs text-gray-400 mt-1">Deep AI insights about a match's communication & compatibility.</div>
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        if (vibeFilesUnlocked) {
                          const v = getVibeFilesForCurrentMatch();
                          alert(`Vibe Files:
${JSON.stringify(v, null, 2)}`);
                        } else {
                          alert('Locked. Earn by completing chats.');
                        }
                      }}
                      className="px-3 py-2 bg-indigo-100 rounded-md"
                    >
                      Open
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-600">Red Flag Radar</div>
                    <div className="text-lg font-medium">Strength {redFlagStrength}</div>
                    <div className="text-xs text-gray-400 mt-1">AI warns you about risky behaviour in chats. Strengthen by interacting.</div>
                  </div>
                  <div>
                    <button onClick={() => alert('Red Flag Radar – demo check: ' + redFlagStrength)} className="px-3 py-2 bg-red-100 rounded-md">Check</button>
                  </div>
                </div>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-600">Date Badges</div>
                    <div className="text-lg font-medium">{dateBadges.length} badges</div>
                    <div className="text-xs text-gray-400 mt-1">Collect badges for real-world dates and quality conversations.</div>
                  </div>
                  <div>
                    <button onClick={() => alert('Badges: ' + dateBadges.join(', '))} className="px-3 py-2 bg-yellow-100 rounded-md">View</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <button onClick={() => setScreen('matchView')} className="px-4 py-2 bg-black text-white rounded-xl">Back</button>
            </div>
          </div>
        )}

        {!currentMatch && screen === 'matchView' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <h3 className="text-lg font-semibold">No matches found</h3>
            <p className="text-gray-500 mt-2">Try updating your preferences or check back later.</p>
            <div className="mt-4">
              <button onClick={() => { setMatchesPool(sampleMatches); fetchNextMatch(); }} className="bg-black text-white px-6 py-2 rounded-xl">Refill pool (Demo)</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
