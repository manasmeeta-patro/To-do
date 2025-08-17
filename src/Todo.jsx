import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";

/** Preset theme tokens (background gradients, button gradients, ring color) */
const THEMES = {
  purple: {
    name: "Purple",
    lightBG: "from-violet-100 via-fuchsia-100 to-pink-100",
    darkBG: "from-violet-900 via-fuchsia-900 to-slate-900",
    btn: "from-violet-500 to-fuchsia-500",
    ring: "focus:ring-fuchsia-400",
  },
  blue: {
    name: "Blue",
    lightBG: "from-blue-100 via-sky-100 to-indigo-100",
    darkBG: "from-blue-900 via-indigo-900 to-slate-900",
    btn: "from-sky-500 to-indigo-500",
    ring: "focus:ring-sky-400",
  },
  green: {
    name: "Green",
    lightBG: "from-emerald-100 via-lime-100 to-teal-100",
    darkBG: "from-emerald-900 via-teal-900 to-slate-900",
    btn: "from-emerald-500 to-teal-500",
    ring: "focus:ring-emerald-400",
  },
  sunset: {
    name: "Sunset",
    lightBG: "from-orange-100 via-rose-100 to-amber-100",
    darkBG: "from-orange-900 via-rose-900 to-slate-900",
    btn: "from-orange-500 to-rose-500",
    ring: "focus:ring-orange-400",
  },
};

export default function UltraProTodo() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [filter, setFilter] = useState("all");
  const [themeKey, setThemeKey] = useState("purple");

  // Load persisted state
  useEffect(() => {
    setTasks(JSON.parse(localStorage.getItem("tasks") || "[]"));
    setDarkMode(JSON.parse(localStorage.getItem("darkMode") || "false"));
    setFilter(localStorage.getItem("filter") || "all");
    setThemeKey(localStorage.getItem("themeKey") || "purple");
  }, []);

  // Persist changes
  useEffect(() => localStorage.setItem("tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("darkMode", JSON.stringify(darkMode)), [darkMode]);
  useEffect(() => localStorage.setItem("filter", filter), [filter]);
  useEffect(() => localStorage.setItem("themeKey", themeKey), [themeKey]);

  const theme = THEMES[themeKey] ?? THEMES.purple;

  // Derived lists & counts
  const { filtered, total, active, completed } = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.done).length;
    const active = total - completed;
    const filtered =
      filter === "completed" ? tasks.filter(t => t.done)
      : filter === "active" ? tasks.filter(t => !t.done)
      : tasks;
    return { filtered, total, active, completed };
  }, [tasks, filter]);

  // Actions
  const handleAddOrEdit = () => {
    if (!task.trim()) return;
    if (editingIndex !== null) {
      const next = [...tasks];
      next[editingIndex].text = task.trim();
      setTasks(next);
      setEditingIndex(null);
    } else {
      setTasks(prev => [...prev, { text: task.trim(), done: false, id: crypto.randomUUID?.() || Date.now() }]);
    }
    setTask("");
  };

  const toggleTask = (i) => {
    const next = [...tasks];
    next[i].done = !next[i].done;
    setTasks(next);
  };

  const deleteTask = (i) => setTasks(tasks.filter((_, idx) => idx !== i));

  const startEdit = (i) => {
    setTask(tasks[i].text);
    setEditingIndex(i);
  };

  const clearCompleted = () => setTasks(tasks.filter(t => !t.done));

  return (
    <div className={`${darkMode ? "dark" : ""}`}>
      <div
        className={`min-h-screen transition-colors duration-700 
        bg-gradient-to-br ${darkMode ? theme.darkBG : theme.lightBG} 
        ${darkMode ? "text-white" : "text-slate-900"}`}
      >
        <div className="max-w-3xl mx-auto p-6">
          {/* Top Bar */}
          <div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-8"
          >
            <h1 className="text-4xl font-extrabold tracking-tight drop-shadow">
              ✅  To-Do
            </h1>

            <div className="flex items-center gap-2">
              {/* Theme Picker */}
              <div className="flex items-center gap-1 bg-white/20 dark:bg-slate-800/40 backdrop-blur-md border border-white/30 rounded-2xl px-3 py-2 shadow">
                {Object.entries(THEMES).map(([key, t]) => (
                  <button
                    key={key}
                    title={t.name}
                    onClick={() => setThemeKey(key)}
                    className={`h-6 w-6 rounded-full border border-white/50 shadow 
                      ${key === themeKey ? "ring-2 ring-white" : ""}
                      ${key === "purple" ? "bg-gradient-to-br from-violet-500 to-fuchsia-500"
                        : key === "blue" ? "bg-gradient-to-br from-sky-500 to-indigo-500"
                        : key === "green" ? "bg-gradient-to-br from-emerald-500 to-teal-500"
                        : "bg-gradient-to-br from-orange-500 to-rose-500"}`}
                  />
                ))}
              </div>

              {/* Dark / Light */}
              <button
                onClick={() => setDarkMode(v => !v)}
                className="px-4 py-2 rounded-2xl bg-white/20 dark:bg-slate-800/40 backdrop-blur-md border border-white/30 shadow hover:scale-105 transition"
              >
                {darkMode ? "☀️ Light" : "🌙 Dark"}
              </button>
            </div>
          </div>

          {/* Input Row */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddOrEdit()}
              placeholder="Add a task... (Press Enter)"
              className={`flex-1 px-4 py-3 rounded-2xl bg-white/40 dark:bg-slate-800/50 backdrop-blur-md 
                border border-white/30 shadow outline-none focus:ring-2 ${theme.ring}`}
            />
            <button
              onClick={handleAddOrEdit}
              className={`px-5 py-3 rounded-2xl text-white font-semibold shadow-lg hover:scale-105 transition 
                bg-gradient-to-r ${theme.btn}`}
            >
              {editingIndex !== null ? "Update" : "Add"}
            </button>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
            {/* Filters */}
            <div className="flex gap-2">
              {["all", "active", "completed"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-full font-medium transition
                    ${filter === f
                      ? `text-white shadow bg-gradient-to-r ${theme.btn}`
                      : "bg-white/30 dark:bg-slate-800/40 backdrop-blur-md border border-white/30"}`}
                >
                  {f[0].toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            {/* Stats + Clear */}
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white/30 dark:bg-slate-800/40 border border-white/30 text-sm">
                Total: {total}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/30 dark:bg-slate-800/40 border border-white/30 text-sm">
                Active: {active}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/30 dark:bg-slate-800/40 border border-white/30 text-sm">
                Completed: {completed}
              </span>
              <button
                onClick={clearCompleted}
                className="px-3 py-1 rounded-full text-sm bg-white/20 dark:bg-slate-800/40 border border-white/30 hover:scale-105 transition"
              >
                Clear Completed
              </button>
            </div>
          </div>

          {/* Task List */}
          <ul className="space-y-3">
            <AnimatePresence>
              {filtered.map((t, index) => (
                <li
                  key={t.id ?? index}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.22 }}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-800/60 backdrop-blur-lg border border-white/30 shadow"
                >
                  <button
                    onClick={() => toggleTask(tasks.indexOf(t))}
                    className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0
                      ${t.done ? "border-transparent bg-green-500 text-white" : "border-white/60 bg-transparent"}`}
                    title="Toggle complete"
                  >
                    {t.done ? "✓" : ""}
                  </button>

                  <span
                    onClick={() => toggleTask(tasks.indexOf(t))}
                    className={`flex-1 cursor-pointer select-none font-medium 
                      ${t.done ? "line-through text-slate-500 dark:text-slate-400" : ""}`}
                  >
                    {t.text}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEdit(tasks.indexOf(t))}
                      className="px-3 py-1 rounded-xl text-yellow-600 hover:scale-110 transition"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteTask(tasks.indexOf(t))}
                      className="px-3 py-1 rounded-xl text-red-500 hover:scale-110 transition"
                      title="Delete"
                    >
                      ❌
                    </button>
                  </div>
                </li>
              ))}
            </AnimatePresence>

            {filtered.length === 0 && (
              <li
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="px-4 py-6 rounded-2xl bg-white/40 dark:bg-slate-800/50 border border-white/30 text-center"
              >
                No tasks here — add one above ✨
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
