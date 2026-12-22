import { useState, useRef } from "react";
import {
  Layers,
  LayoutDashboard,
  Tickets,
  RotateCcw,
  Plus,
  Ticket as Icon,
  CircleDot,
  Clock3,
  CircleCheck,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronRight,
  PanelLeft,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import {
  save,
  demo,
  statuses,
  priorities,
  type Ticket,
  type Fields,
} from "./storage";
import { Dialog, type Action } from "./Dialog";
function Summary({ items }: { items: Ticket[] }) {
  return (
    <section className="cards" aria-label="Ticket status summary">
      {["Total tickets", ...statuses].map((s, i) => {
        const Symbol = [Icon, CircleDot, Clock3, CircleCheck][i];
        return (
          <article key={s}>
            <span className={"tile c" + i}>
              <Symbol size={23} />
            </span>
            <div>
              {s}
              <strong
                data-testid={
                  [
                    "total-tickets",
                    "open-tickets",
                    "in-progress-tickets",
                    "resolved-tickets",
                  ][i]
                }
              >
                {i ? items.filter((t) => t.status === s).length : items.length}
              </strong>
            </div>
          </article>
        );
      })}
    </section>
  );
}
export default function App({ initial }: { initial: Ticket[] }) {
  const [items, set] = useState(initial),
    [all, navigate] = useState(false),
    [collapsed, toggle] = useState(false);
  const [q, search] = useState(""),
    [status, filter] = useState(""),
    [priority, rank] = useState("");
  const [action, open] = useState<Action | null>(null),
    [notice, tell] = useState(""),
    [error, warn] = useState("");
  const timer = useRef<number>(0);
  function clear() {
    search("");
    filter("");
    rank("");
  }
  function close() {
    open(null);
    warn("");
  }
  function submit(fields?: Fields) {
    if (!action) return;
    let next = items;
    if (action.mode === "Reset") next = demo();
    else if (action.mode === "Delete")
      next = items.filter((t) => t.id !== action.ticket.id);
    else if (fields && action.mode === "Edit")
      next = items.map((t) =>
        t.id === action.ticket.id ? { ...t, ...fields } : t,
      );
    else if (fields)
      next = [
        {
          ...fields,
          id: items.reduce((n, t) => Math.max(n, t.id), 1000) + 1,
          created: Date.now(),
        },
        ...items,
      ];
    try {
      save(next);
    } catch {
      warn("Could not save. Check browser storage space and permissions.");
      return;
    }
    set(next);
    close();
    if (action.mode !== "Delete") clear();
    tell(
      action.mode === "Reset"
        ? "Demo data restored"
        : action.mode === "Delete"
          ? "Ticket deleted"
          : action.mode === "Create"
            ? "Ticket created"
            : "Ticket updated",
    );
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => tell(""), 4000);
  }
  const visible = items.filter(
    (t) =>
      t.title.toLowerCase().includes(q.trim().toLowerCase()) &&
      (!status || t.status === status) &&
      (!priority || t.priority === priority),
  );
  const title = all ? "All tickets" : "Dashboard";
  return (
    <div className={collapsed ? "shell compact" : "shell"}>
      <aside>
        <div className="brand">
          <span>
            <Layers />
          </span>
          QA Desk
        </div>
        <nav>
          {["Dashboard", "All tickets"].map((name, i) => (
            <button
              key={name}
              aria-current={name === title ? "page" : undefined}
              onClick={() => {
                navigate(!!i);
                clear();
              }}
            >
              {i ? <Tickets /> : <LayoutDashboard />}
              {name}
            </button>
          ))}
        </nav>
        <button className="reset" onClick={() => open({ mode: "Reset" })}>
          <RotateCcw />
          Reset demo data
        </button>
      </aside>
      <div className="work">
        <header className="top">
          <button
            aria-label="Toggle sidebar"
            onClick={() => toggle(!collapsed)}
          >
            <PanelLeft />
          </button>
          <span>Workspace</span>
          <ChevronRight size={15} />
          {title}
          <b>JD</b>
        </header>
        <main data-testid={all ? undefined : "dashboard"}>
          <header>
            <h1>{title}</h1>
            <button
              className="primary"
              data-testid="create-ticket-button"
              onClick={() => open({ mode: "Create" })}
            >
              <Plus />
              Create ticket
            </button>
          </header>
          {!all && <Summary items={items} />}
          <section className="panel" data-testid="ticket-list">
            <header>
              <h2>
                {all ? "Tickets" : "Recent tickets"}{" "}
                <small>{visible.length}</small>
              </h2>
            </header>
            <div className="tools">
              <div>
                <Search />
                <input
                  type="search"
                  aria-label="Search tickets"
                  placeholder="Search tickets..."
                  data-testid="ticket-search"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
              </div>
              <select
                aria-label="Filter by status"
                data-testid="status-filter"
                value={status}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All statuses</option>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select
                aria-label="Filter by priority"
                data-testid="priority-filter"
                value={priority}
                onChange={(e) => rank(e.target.value)}
              >
                <option value="">All priorities</option>
                {priorities.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <button
                data-testid="clear-filters-button"
                onClick={clear}
                disabled={!q && !status && !priority}
              >
                Clear filters
              </button>
            </div>
            <table>
              <thead>
                <tr>
                  {[
                    "ID",
                    "Ticket title",
                    "Status",
                    "Priority",
                    "Created",
                    "Actions",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((t) => {
                  const i = priorities.indexOf(t.priority),
                    Arrow = [ArrowDown, Minus, ArrowUp][i];
                  return (
                    <tr key={t.id} data-testid="ticket-row">
                      <td>#{t.id}</td>
                      <td>
                        <strong>{t.title}</strong>
                        {t.category}
                      </td>
                      <td>
                        <span
                          className={
                            "badge c" + (statuses.indexOf(t.status) + 1)
                          }
                        >
                          {t.status}
                        </span>
                      </td>
                      <td>
                        <span className={"priority p" + i}>
                          <Arrow size={16} />
                          {t.priority}
                        </span>
                      </td>
                      <td>
                        {new Date(t.created).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td>
                        <div className="actions">
                          {(["View", "Edit", "Delete"] as const).map(
                            (mode, j) => {
                              const Glyph = [Eye, Pencil, Trash2][j];
                              return (
                                <button
                                  key={mode}
                                  title={mode + " ticket"}
                                  aria-label={mode + " ticket"}
                                  data-testid={
                                    mode.toLowerCase() + "-ticket-button"
                                  }
                                  onClick={() => open({ mode, ticket: t })}
                                >
                                  <Glyph />
                                </button>
                              );
                            },
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!visible.length && <p className="empty">No tickets found</p>}
          </section>
        </main>
      </div>
      {action && <Dialog {...{ action, close, submit, error }} />}
      {notice && !action && (
        <div role="status" data-testid="success-notification">
          <CheckCircle2 />
          {notice}
        </div>
      )}
    </div>
  );
}
