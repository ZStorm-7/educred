import { useEffect, useState } from "react";

async function read(reply) {
  if (!reply.ok) throw new Error(`Error ${reply.status}`);
  return reply.json();
}

export const get = (url, options) => fetch(url, options).then(read);

export const useCost = (profile) => {
  const query = [`cip=${encodeURIComponent(profile.major?.cip ?? "")}`, ...profile.colleges.map((c) => `college=${c.id}`)].join("&");
  return useLoad((o) => get(`/api/cost?${query}`, o), query);
};

const send = (url, body, options) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    ...options,
  }).then(read);

// Keeps the last few plans in this browser, so they still open without internet
const PLANS = "educred-offline";
const kept = () => { try { return JSON.parse(localStorage.getItem(PLANS)) ?? []; } catch { return []; } };
export const forgetPlans = () => { try { localStorage.removeItem(PLANS); } catch { /* nothing saved */ } };

export function post(url, body, options) {
  if (url !== "/api/plan") return send(url, body, options);
  const key = JSON.stringify(body);
  return send(url, body, options).then((data) => {
    try { localStorage.setItem(PLANS, JSON.stringify([[key, data], ...kept().filter(([k]) => k !== key)].slice(0, 4))); } catch { /* full or private */ }
    return data;
  }).catch((error) => {
    const old = error.name !== "AbortError" && kept().find(([k]) => k === key);
    if (old) return old[1];
    throw error;
  });
}

// Loads something and tells the screen if it is waiting, ready or broken.
// "key" is text that changes when we need to load again.
export function useLoad(load, key) {
  const [state, setState] = useState({ data: null, error: false, busy: true });
  const [again, setAgain] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    setState((old) => ({ ...old, busy: true, error: false }));
    load({ signal: stop.signal })
      .then((data) => setState({ data, error: false, busy: false }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ data: null, error: true, busy: false });
      });
    return () => stop.abort();
  }, [key, again]);
  return { ...state, retry: () => setAgain(again + 1) };
}
