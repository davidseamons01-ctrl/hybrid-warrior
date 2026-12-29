// Community: your card, leaderboards and the message wall. Numbers arrive ready
// to show, and JSX escapes everything other people typed.
import { render } from "preact";
import { useState } from "preact/hooks";

export interface LeaderRow { uid: string; handle: string; level: number; me: boolean; rank: number; display: string }
export interface FeedPost { id: string; uid: string; handle: string; text: string; ago: string; liked: boolean; own: boolean; hearts: number }
export interface SocialStats { level: number; weeks: number; bench: string; squat: string; deadlift: string; distance: string }
export interface SocialActions {
  join: (handle: string) => void; editHandle: () => void; pushStats: () => void; leave: () => void;
  setLeaderTab: (id: string) => void; post: (text: string) => void; heart: (id: string) => void; del: (id: string) => void;
}
export interface SocialProps {
  mode: "signed-out" | "offline" | "active";
  totalAthletes: number; optedIn: boolean; handle: string; myStats: SocialStats;
  leaderTab: string; leaderRows: LeaderRow[]; posts: FeedPost[]; actions: SocialActions;
}

const BOARDS: ReadonlyArray<readonly [string, string]> = [
  ["weeks", "Weeks in a row"], ["miles", "Distance this month"], ["volume", "Weight lifted this month"], ["hybrid", "Three-lift total"],
  ["bench", "Bench press max"], ["squat", "Squat max"], ["deadlift", "Deadlift max"], ["level", "Level"],
];
export const weeksText = (n: number): string => (n > 0 ? `${n} week${n === 1 ? "" : "s"} in a row` : "No weeks in a row yet");

function MeCard({ handle, stats, actions }: { handle: string; stats: SocialStats; actions: SocialActions }) {
  return (
    <section class="pg-card cm-me">
      <h2>{handle}</h2>
      <p class="k-sub">Level {stats.level} · {weeksText(stats.weeks)}</p>
      <dl class="cm-stats">{([["Bench", stats.bench], ["Squat", stats.squat], ["Deadlift", stats.deadlift], ["This month", stats.distance]] as const).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
      <div class="cm-actions">
        <button type="button" class="k-btn k-btn-sm" data-act="edit" onClick={actions.editHandle}>Change name</button>
        <button type="button" class="k-btn k-btn-sm" data-act="push" onClick={actions.pushStats}>Update my numbers</button>
        <button type="button" class="k-btn k-btn-sm" data-act="leave" onClick={actions.leave}>Leave</button>
      </div>
    </section>
  );
}
function JoinCard({ actions }: { actions: SocialActions }) {
  const [val, setVal] = useState("");
  return (
    <section class="pg-card">
      <h2>Join the community</h2>
      <p class="k-sub">Pick a public name to appear on the leaderboards and post. People see that name, your level, lifts and distance. They never see your email, real name, body weight or notes.</p>
      <label class="k-field">Public name<input type="text" maxLength={24} autocomplete="off" value={val} onInput={(e) => setVal((e.target as HTMLInputElement).value)} /></label>
      <button type="button" class="k-btn k-btn-main" onClick={() => actions.join(val)}>Join</button>
    </section>
  );
}
function Leaderboards({ tab, rows, actions }: { tab: string; rows: LeaderRow[]; actions: SocialActions }) {
  return (
    <section class="pg-sec">
      <h2>Leaderboard</h2>
      <label class="k-field">Rank by<select value={tab} onChange={(e) => actions.setLeaderTab((e.target as HTMLSelectElement).value)}>{BOARDS.map(([id, label]) => <option key={id} value={id} selected={id === tab}>{label}</option>)}</select></label>
      {rows.length ? <ol class="cm-board">{rows.map((r) => (
        <li key={r.uid || r.rank} class={r.me ? "me" : ""}><span class="cm-rank">{r.rank}</span><span class="pg-row-name">{r.handle}{r.me ? " (you)" : ""}<small>Level {r.level}</small></span><b>{r.display}</b></li>
      ))}</ol> : <p class="k-sub">Nobody is on this board yet.</p>}
    </section>
  );
}
function Wall({ optedIn, posts, actions }: { optedIn: boolean; posts: FeedPost[]; actions: SocialActions }) {
  const [text, setText] = useState("");
  return (
    <section class="pg-sec">
      <h2>Messages</h2>
      {optedIn ? <>
        <label class="k-field">Say something<textarea maxLength={280} rows={2} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} /></label>
        <div class="cm-post-row"><span>{text.length}/280</span><button type="button" class="k-btn k-btn-sm" disabled={!text.trim()} onClick={() => { actions.post(text); setText(""); }}>Post</button></div>
      </> : <p class="k-sub">Join to post and react.</p>}
      {posts.length ? posts.map((p) => (
        <article class="cm-msg" key={p.id}>
          <p class="cm-msg-by"><b>{p.handle}</b> · {p.ago}</p>
          <p class="cm-msg-text">{p.text}</p>
          <div class="cm-actions">
            <button type="button" class="k-btn k-btn-sm" data-act="heart" aria-pressed={p.liked} aria-label={`${p.liked ? "Unlike" : "Like"} this message, ${p.hearts} like${p.hearts === 1 ? "" : "s"}`} onClick={() => actions.heart(p.id)}>{p.liked ? "Liked" : "Like"} · {p.hearts}</button>
            {p.own ? <button type="button" class="k-btn k-btn-sm k-btn-danger" data-act="delete" onClick={() => actions.del(p.id)}>Delete</button> : null}
          </div>
        </article>
      )) : <p class="k-sub">No messages yet.</p>}
    </section>
  );
}

export function SocialView(p: SocialProps) {
  if (p.mode !== "active") return <div class="cm"><section class="pg-card"><h2>Community</h2><p class="k-sub">{p.mode === "offline" ? "Community needs an internet connection and an account." : "Sign in to see leaderboards and messages."}</p></section></div>;
  return (
    <div class="cm">
      {p.optedIn ? <MeCard handle={p.handle} stats={p.myStats} actions={p.actions} /> : <JoinCard actions={p.actions} />}
      <Leaderboards tab={p.leaderTab} rows={p.leaderRows} actions={p.actions} />
      <Wall optedIn={p.optedIn} posts={p.posts} actions={p.actions} />
      <p class="k-sub">{p.totalAthletes > 0 ? `${p.totalAthletes} ${p.totalAthletes === 1 ? "person has" : "people have"} joined. ` : ""}Your numbers update when you save a workout.</p>
    </div>
  );
}
/** Mount/refresh Community into a container (called from ui.js). */
export function mountSocial(container: Element, props: SocialProps): void { render(<SocialView {...props} />, container as unknown as import("preact").ContainerNode); }
