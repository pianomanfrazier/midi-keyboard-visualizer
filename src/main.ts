import "./styles/main.css";

const app = document.querySelector<HTMLElement>("#app");

if (!app) {
  throw new Error("Application root was not found");
}

app.innerHTML = `
  <header class="app-header">
    <div>
      <p class="eyebrow">Native MIDI display</p>
      <h1>MIDI Keyboard Visualizer</h1>
    </div>
  </header>
  <section class="empty-state" aria-live="polite">
    <p>The application foundation is ready.</p>
  </section>
`;
