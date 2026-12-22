import { createRoot } from "react-dom/client";
import App from "./App";
import { load } from "./storage";
import "./style.css";
const root = createRoot(document.getElementById("root")!);
try {
  root.render(<App initial={load()} />);
} catch {
  root.render(
    <p role="alert">
      Cannot read ticket data. Check browser storage access or restore your
      saved data and reload.
    </p>,
  );
}
