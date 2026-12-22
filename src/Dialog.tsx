import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  categories,
  statuses,
  priorities,
  type Ticket,
  type Fields,
} from "./storage";
export type Action =
  | { mode: "Create" | "Reset" }
  | { mode: "Edit" | "Delete" | "View"; ticket: Ticket };
export function Dialog({
  action,
  close,
  submit,
  error,
}: {
  action: Action;
  close: () => void;
  submit: (fields?: Fields) => void;
  error: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const t = "ticket" in action ? action.ticket : undefined;
  const mode = action.mode;
  return (
    <dialog ref={ref} aria-labelledby="heading" onCancel={close}>
      <header>
        <h2 id="heading">
          {mode === "Reset" ? "Reset demo data" : mode + " ticket"}
        </h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </header>
      {mode === "View" ? (
        <>
          <h3>
            #{t?.id} · {t?.title}
          </h3>
          <p className="description">{t?.description}</p>
          <p>
            {t?.category} · {t?.priority} priority · {t?.status}
          </p>
        </>
      ) : mode === "Reset" || mode === "Delete" ? (
        <>
          <p>
            {mode === "Reset"
              ? "Replace all tickets with the original demo data?"
              : "Delete “" + t?.title + "”?"}{" "}
            This cannot be undone.
          </p>
          <footer>
            <button onClick={close}>Cancel</button>
            <button className="primary danger" onClick={() => submit()}>
              {mode}
            </button>
          </footer>
        </>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const title = String(data.get("title")).trim(),
              description = String(data.get("description")).trim();
            if (!title || !description) {
              setInvalid(true);
              return;
            }
            setInvalid(false);
            submit({
              title,
              description,
              category: data.get("category") as Fields["category"],
              priority: data.get("priority") as Fields["priority"],
              status: data.get("status") as Fields["status"],
            });
          }}
        >
          <label>
            Title
            <input
              autoFocus
              required
              name="title"
              data-testid="ticket-title"
              defaultValue={t?.title}
            />
          </label>
          <label>
            Description
            <textarea
              rows={4}
              required
              name="description"
              data-testid="ticket-description"
              defaultValue={t?.description}
            />
          </label>
          {(["category", "priority", "status"] as const).map((k) => (
            <label key={k}>
              {k}
              <select
                required
                name={k}
                data-testid={"ticket-" + k}
                defaultValue={
                  t?.[k] ?? (k === "priority" ? "Medium" : undefined)
                }
              >
                {{
                  category: categories,
                  priority: priorities,
                  status: statuses,
                }[k].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
          {invalid && (
            <p role="alert" data-testid="ticket-form-validation">
              Title and description are required.
            </p>
          )}
          <footer>
            <button type="button" onClick={close}>
              Cancel
            </button>
            <button className="primary" data-testid="save-ticket-button">
              Save ticket
            </button>
          </footer>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
