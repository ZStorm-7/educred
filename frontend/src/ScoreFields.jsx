import { useState } from "react";
import { wordsFor } from "./insightText.js";

// The test and score inputs, used in the questions and on the plan. Only a valid score is saved.
export default function ScoreFields({ profile, change }) {
  const text = wordsFor(profile).match;
  const [draft, setDraft] = useState(profile.testScore == null ? "" : String(profile.testScore));
  const bounds = profile.testType === "sat" ? [400, 1600] : profile.testType === "act" ? [1, 36] : [1, 0];
  const setTestType = (testType) => {
    setDraft("");
    change({ testType, testScore: null });
  };
  const setTestScore = (value) => {
    setDraft(value);
    const score = /^\d+$/.test(value) ? Number(value) : null;
    change({ testScore: score >= bounds[0] && score <= bounds[1] ? score : null });
  };
  return (
    <>
      <label htmlFor="test-type">{text.testType}</label>
      <select id="test-type" value={profile.testType} onChange={(e) => setTestType(e.target.value)}>
        <option value="">{text.noTest}</option><option value="sat">SAT</option><option value="act">ACT</option>
      </select>
      <label htmlFor="test-score">{text.testScore}</label>
      <input id="test-score" type="number" min={bounds[0]} max={bounds[1]} step="1" value={draft}
        disabled={!profile.testType} onChange={(e) => setTestScore(e.target.value)} />
    </>
  );
}
