export const statuses = ["Open", "In Progress", "Resolved"] as const;
export const priorities = ["Low", "Medium", "High"] as const;
export const categories = [
  "Account",
  "Technical",
  "Billing",
  "Feature Request",
  "General",
] as const;
export type Ticket = {
  id: number;
  title: string;
  description: string;
  category: (typeof categories)[number];
  priority: (typeof priorities)[number];
  status: (typeof statuses)[number];
  created: number;
};
export type Fields = Omit<Ticket, "id" | "created">;
const samples: [string, string, number, number, number][] = [
  [
    "Unable to reset password",
    "The reset email never arrives in my inbox.",
    0,
    2,
    0,
  ],
  [
    "Dashboard loading slowly",
    "The dashboard takes 20 seconds to load after sign-in.",
    1,
    1,
    1,
  ],
  [
    "Duplicate charge on invoice",
    "My November invoice lists the same subscription twice.",
    2,
    2,
    0,
  ],
  [
    "Add dark mode support",
    "Please add a dark theme for night shifts.",
    3,
    0,
    2,
  ],
  [
    "Email notifications delayed",
    "Ticket updates arrive an hour late.",
    1,
    1,
    1,
  ],
  [
    "Update billing address",
    "Change the address shown on future invoices.",
    2,
    0,
    2,
  ],
  [
    "Profile picture upload fails",
    "Uploading a PNG returns an error.",
    0,
    1,
    0,
  ],
  [
    "Export reports as CSV",
    "Add a download option to the reports page.",
    3,
    0,
    1,
  ],
  ["Team invitation expired", "Please resend the invitation link.", 0, 1, 2],
  ["Mobile menu freezes", "Menu stays open after navigating.", 1, 2, 0],
  ["Change workspace name", "Help me rename the support workspace.", 4, 0, 2],
  ["Missing payment receipt", "Send a copy of the last receipt.", 2, 1, 0],
];
export function demo(): Ticket[] {
  return samples.map(([title, description, c, p, s], i) => ({
    id: 1048 - i,
    title,
    description,
    category: categories[c],
    priority: priorities[p],
    status: statuses[s],
    created: Date.now() - i * 43200000,
  }));
}
const key = "qa-desk.v1";
export function save(items: Ticket[]) {
  localStorage.setItem(key, JSON.stringify(items));
}
export function load(): Ticket[] {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    const items = demo();
    save(items);
    return items;
  }
  const items = JSON.parse(raw);
  if (
    !Array.isArray(items) ||
    !items.every(
      (t) =>
        t &&
        typeof t.title === "string" &&
        typeof t.description === "string" &&
        Number.isSafeInteger(t.id) &&
        Number.isFinite(t.created) &&
        categories.includes(t.category) &&
        priorities.includes(t.priority) &&
        statuses.includes(t.status),
    )
  )
    throw Error("Invalid ticket data");
  return items;
}
