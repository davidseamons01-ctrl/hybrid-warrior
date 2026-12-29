// "All weeks": every week of the plan as one list. Open a week to see its
// sessions and put a session's exercises in a different order.
import { render } from "preact";

export interface PlanExercise { eid: string; name: string; rx: string }
export interface PlanDay { dateIso: string; label: string; focus: string; estMin: number; isToday: boolean; exercises: PlanExercise[] }
export interface PlanWeek { week: number; phase: string; dates: string; light: boolean; done: boolean; isCurrent: boolean; isOpen: boolean; days: PlanDay[] | null }
export interface PlanProps {
  weeks: PlanWeek[];
  actions: { toggleWeek: (w: number) => void; reorder: (dateIso: string, eid: string, beforeEid: string) => void };
}

function Day({ d, reorder }: { d: PlanDay; reorder: PlanProps["actions"]["reorder"] }) {
  return (
    <section class="aw-day">
      <h3>{d.focus}</h3>
      <p>{d.label}{d.isToday ? " · Today" : ""}{d.estMin > 0 ? ` · ${d.estMin} min` : ""}</p>
      <ul>
        {d.exercises.map((x, i) => (
          <li key={x.eid}>
            <span class="aw-name">{x.name}<small>{x.rx}</small></span>
            {i ? <button type="button" aria-label={`Move ${x.name} up`} onClick={() => reorder(d.dateIso, x.eid, d.exercises[i - 1].eid)}>↑</button> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PlanView(p: PlanProps) {
  return (
    <div class="set-group section aw">
      {p.weeks.map((w) => (
        <div key={w.week} class={w.isOpen ? "aw-open" : ""}>
          <button type="button" class="set-row aw-week" data-w={w.week} aria-expanded={w.isOpen} onClick={() => p.actions.toggleWeek(w.week)}>
            <span class={`aw-num ${w.isCurrent ? "now" : ""}`} aria-hidden="true">{w.done && !w.isCurrent ? "✓" : w.week}</span>
            <span class="aw-main"><span class="k-sr">Week {w.week}: </span>{w.phase}<small>{w.dates}{w.isCurrent ? " · This week" : ""}{w.light ? " · Lighter" : ""}</small></span>
            <span class="pg-chev" aria-hidden="true">›</span>
          </button>
          {w.isOpen ? <div class="aw-days">{w.days && w.days.length ? w.days.map((d) => <Day key={d.dateIso} d={d} reorder={p.actions.reorder} />) : <p class="k-sub">No sessions this week.</p>}</div> : null}
        </div>
      ))}
    </div>
  );
}

export function mountPlan(container: Element, props: PlanProps): void {
  render(<PlanView {...props} />, container as unknown as import("preact").ContainerNode);
}
