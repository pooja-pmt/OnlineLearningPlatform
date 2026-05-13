import { useState, useEffect, createContext, useContext } from "react";

const AuthContext = createContext(null);

const MOCK_USERS = [
  { id: 1, email: "student@demo.com", password: "demo123", name: "Alex Johnson", role: "student" },
  { id: 2, email: "admin@demo.com", password: "admin123", name: "Admin User", role: "admin" },
];

const INITIAL_COURSES = [
  {
    id: 1, title: "React from Zero to Hero", category: "Frontend",
    description: "Master React hooks, state management, and build real-world applications from scratch.",
    instructor: "Sarah Mitchell", duration: "12 hours", level: "Beginner",
    thumbnail: "⚛️", enrolled: 1240, rating: 4.8,
    lessons: [
      { id: 1, title: "Introduction to React", duration: "45 min", videoUrl: "https://www.youtube.com/embed/Tn6-PIqc4UM" },
      { id: 2, title: "Components & Props", duration: "55 min", videoUrl: "https://www.youtube.com/embed/Tn6-PIqc4UM" },
      { id: 3, title: "State & Lifecycle", duration: "60 min", videoUrl: "https://www.youtube.com/embed/Tn6-PIqc4UM" },
      { id: 4, title: "Hooks Deep Dive", duration: "70 min", videoUrl: "https://www.youtube.com/embed/Tn6-PIqc4UM" },
      { id: 5, title: "Building a Project", duration: "90 min", videoUrl: "https://www.youtube.com/embed/Tn6-PIqc4UM" },
    ],
  },
  {
    id: 2, title: "Java Spring Boot Mastery", category: "Backend",
    description: "Build production-ready REST APIs with Spring Boot, JPA, and microservice patterns.",
    instructor: "Dr. Raj Patel", duration: "18 hours", level: "Intermediate",
    thumbnail: "☕", enrolled: 980, rating: 4.7,
    lessons: [
      { id: 1, title: "Spring Boot Basics", duration: "50 min", videoUrl: "" },
      { id: 2, title: "REST API Design", duration: "65 min", videoUrl: "" },
      { id: 3, title: "JPA & Hibernate", duration: "75 min", videoUrl: "" },
      { id: 4, title: "Security & Auth", duration: "80 min", videoUrl: "" },
      { id: 5, title: "Microservices Intro", duration: "60 min", videoUrl: "" },
      { id: 6, title: "Deployment & Docker", duration: "55 min", videoUrl: "" },
    ],
  },
  {
    id: 3, title: "UI/UX Design Fundamentals", category: "Design",
    description: "Learn design thinking, Figma, and craft beautiful interfaces that users love.",
    instructor: "Priya Sharma", duration: "10 hours", level: "Beginner",
    thumbnail: "🎨", enrolled: 1850, rating: 4.9,
    lessons: [
      { id: 1, title: "Design Principles", duration: "40 min", videoUrl: "" },
      { id: 2, title: "Color Theory", duration: "50 min", videoUrl: "" },
      { id: 3, title: "Typography", duration: "45 min", videoUrl: "" },
      { id: 4, title: "Figma Basics", duration: "70 min", videoUrl: "" },
      { id: 5, title: "Prototyping", duration: "65 min", videoUrl: "" },
    ],
  },
  {
    id: 4, title: "Data Structures & Algorithms", category: "Computer Science",
    description: "Crack coding interviews with comprehensive DSA coverage in Java and Python.",
    instructor: "Prof. Liu Wei", duration: "22 hours", level: "Advanced",
    thumbnail: "🧮", enrolled: 2100, rating: 4.6,
    lessons: [
      { id: 1, title: "Arrays & Strings", duration: "55 min", videoUrl: "" },
      { id: 2, title: "Linked Lists", duration: "60 min", videoUrl: "" },
      { id: 3, title: "Trees & Graphs", duration: "80 min", videoUrl: "" },
      { id: 4, title: "Dynamic Programming", duration: "90 min", videoUrl: "" },
      { id: 5, title: "Sorting Algorithms", duration: "70 min", videoUrl: "" },
      { id: 6, title: "Practice Problems", duration: "120 min", videoUrl: "" },
    ],
  },
  {
    id: 5, title: "Python for Data Science", category: "Data Science",
    description: "Analyze data, build ML models, and visualize insights using Python and Pandas.",
    instructor: "Emma Walsh", duration: "15 hours", level: "Beginner",
    thumbnail: "🐍", enrolled: 3200, rating: 4.8,
    lessons: [
      { id: 1, title: "Python Refresher", duration: "45 min", videoUrl: "" },
      { id: 2, title: "NumPy & Pandas", duration: "70 min", videoUrl: "" },
      { id: 3, title: "Data Visualization", duration: "60 min", videoUrl: "" },
      { id: 4, title: "ML with scikit-learn", duration: "80 min", videoUrl: "" },
    ],
  },
  {
    id: 6, title: "DevOps & CI/CD Pipeline", category: "DevOps",
    description: "Master Docker, Kubernetes, Jenkins, and automate your deployment pipeline.",
    instructor: "Marcus Torres", duration: "20 hours", level: "Intermediate",
    thumbnail: "🔧", enrolled: 760, rating: 4.5,
    lessons: [
      { id: 1, title: "Linux Fundamentals", duration: "55 min", videoUrl: "" },
      { id: 2, title: "Docker & Containers", duration: "75 min", videoUrl: "" },
      { id: 3, title: "Kubernetes Basics", duration: "85 min", videoUrl: "" },
      { id: 4, title: "Jenkins CI/CD", duration: "70 min", videoUrl: "" },
      { id: 5, title: "Cloud Deployment", duration: "65 min", videoUrl: "" },
    ],
  },
];

const COLORS = {
  Frontend: "#5865F2", Backend: "#ED8936", Design: "#E53E8E",
  "Computer Science": "#38A169", "Data Science": "#3182CE", DevOps: "#DD6B20",
};

const LEVEL_COLORS = {
  Beginner: { bg: "#EAF3DE", text: "#3B6D11" },
  Intermediate: { bg: "#FAEEDA", text: "#854F0B" },
  Advanced: { bg: "#FCEBEB", text: "#A32D2D" },
};

function useLocalStorage(key, def) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : def; }
    catch { return def; }
  });
  const set = (v) => { setVal(v); try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
  return [val, set];
}

function StarRating({ rating }) {
  return (
    <span style={{ color: "#F59E0B", fontSize: 13 }}>
      {"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}
      <span style={{ color: "var(--color-text-secondary)", marginLeft: 4, fontSize: 12 }}>{rating}</span>
    </span>
  );
}

function Badge({ label, style }) {
  return <span style={{ fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 20, ...style }}>{label}</span>;
}

function CourseCard({ course, onEnroll, onView, enrolled, progress }) {
  const cat = COLORS[course.category] || "#888";
  const lvl = LEVEL_COLORS[course.level];
  const pct = progress ? Math.round((progress.completed.length / course.lessons.length) * 100) : 0;
  return (
    <div onClick={() => onView(course)} style={{ cursor: "pointer", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, overflow: "hidden", transition: "transform 0.15s, box-shadow 0.15s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.08)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
      <div style={{ height: 100, background: `${cat}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        {course.thumbnail}
      </div>
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: cat, textTransform: "uppercase", letterSpacing: 0.5 }}>{course.category}</span>
          <Badge label={course.level} style={{ background: lvl.bg, color: lvl.text }} />
        </div>
        <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 500, lineHeight: 1.3 }}>{course.title}</h3>
        <p style={{ margin: "0 0 10px", fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>{course.description.slice(0, 80)}...</p>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, fontSize: 12, color: "var(--color-text-secondary)" }}>
          <span>👤 {course.instructor}</span>
          <span>⏱ {course.duration}</span>
        </div>
        <StarRating rating={course.rating} />
        <div style={{ marginTop: 10 }}>
          {enrolled ? (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 4 }}>
                <span>Progress</span><span>{pct}%</span>
              </div>
              <div style={{ height: 5, background: "var(--color-background-secondary)", borderRadius: 10 }}>
                <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? "#38A169" : "#5865F2", borderRadius: 10, transition: "width 0.3s" }} />
              </div>
              {pct === 100 && <div style={{ fontSize: 11, color: "#38A169", marginTop: 4, fontWeight: 500 }}>✓ Completed!</div>}
            </div>
          ) : (
            <button onClick={e => { e.stopPropagation(); onEnroll(course); }} style={{ width: "100%", padding: "8px", background: "#5865F2", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
              Enroll Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CertificateModal({ course, user, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, padding: 40, maxWidth: 560, width: "90%", textAlign: "center", border: "8px double #5865F2" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎓</div>
        <div style={{ fontSize: 11, letterSpacing: 3, color: "#5865F2", fontWeight: 600, marginBottom: 8 }}>CERTIFICATE OF COMPLETION</div>
        <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>This certifies that</h2>
        <h1 style={{ margin: "0 0 8px", fontSize: 28, color: "#5865F2" }}>{user?.name}</h1>
        <p style={{ margin: "0 0 16px", color: "#555" }}>has successfully completed</p>
        <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>{course.title}</h2>
        <p style={{ margin: "0 0 24px", color: "#888", fontSize: 13 }}>Instructed by {course.instructor} · {course.duration}</p>
        <div style={{ borderTop: "1px solid #eee", paddingTop: 16, fontSize: 12, color: "#aaa" }}>
          LearnFlow Platform · {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
        </div>
        <button onClick={onClose} style={{ marginTop: 20, padding: "10px 28px", background: "#5865F2", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 500 }}>Close</button>
      </div>
    </div>
  );
}

function LessonPlayer({ lesson }) {
  return (
    <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, overflow: "hidden", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {lesson.videoUrl ? (
        <iframe width="100%" height="100%" src={lesson.videoUrl} style={{ border: "none" }} allowFullScreen title={lesson.title} />
      ) : (
        <div style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>▶️</div>
          <p style={{ fontSize: 14 }}>Video lesson: {lesson.title}</p>
          <p style={{ fontSize: 12 }}>(Video content would load from backend)</p>
        </div>
      )}
    </div>
  );
}

function CourseDetailPage({ course, onBack, onEnroll, enrolled, progress, onUpdateProgress }) {
  const [activeLesson, setActiveLesson] = useState(null);
  const [cert, setCert] = useState(false);
  const auth = useContext(AuthContext);
  const completed = progress?.completed || [];
  const pct = Math.round((completed.length / course.lessons.length) * 100);

  const toggleLesson = (lessonId) => {
    if (!enrolled) return;
    const updated = completed.includes(lessonId) ? completed.filter(id => id !== lessonId) : [...completed, lessonId];
    onUpdateProgress(course.id, updated);
  };

  return (
    <div>
      <button onClick={onBack} style={{ background: "none", border: "none", color: "#5865F2", cursor: "pointer", fontSize: 14, marginBottom: 20, padding: 0, display: "flex", alignItems: "center", gap: 4 }}>
        ← Back to courses
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 32 }}>
        <div>
          <div style={{ fontSize: 11, color: COLORS[course.category] || "#888", fontWeight: 600, letterSpacing: 0.5, marginBottom: 6 }}>{course.category}</div>
          <h1 style={{ margin: "0 0 12px", fontSize: 26, fontWeight: 600 }}>{course.title}</h1>
          <p style={{ margin: "0 0 16px", color: "var(--color-text-secondary)", lineHeight: 1.7 }}>{course.description}</p>
          <div style={{ display: "flex", gap: 20, marginBottom: 24, fontSize: 13, color: "var(--color-text-secondary)" }}>
            <span>👤 {course.instructor}</span>
            <span>⏱ {course.duration}</span>
            <span>📚 {course.lessons.length} lessons</span>
            <span>👥 {course.enrolled.toLocaleString()} enrolled</span>
          </div>
          {activeLesson && <div style={{ marginBottom: 24 }}><LessonPlayer lesson={activeLesson} /></div>}
          <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 500 }}>Course Curriculum</h2>
          <div style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, overflow: "hidden" }}>
            {course.lessons.map((lesson, idx) => {
              const done = completed.includes(lesson.id);
              return (
                <div key={lesson.id} style={{ padding: "14px 18px", borderBottom: idx < course.lessons.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none", display: "flex", alignItems: "center", gap: 14, background: activeLesson?.id === lesson.id ? "#5865F208" : "var(--color-background-primary)" }}>
                  {enrolled ? (
                    <input type="checkbox" checked={done} onChange={() => toggleLesson(lesson.id)} style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#5865F2" }} />
                  ) : (
                    <span style={{ fontSize: 13, color: "var(--color-text-tertiary)" }}>{idx + 1}.</span>
                  )}
                  <div style={{ flex: 1, cursor: enrolled ? "pointer" : "default" }} onClick={() => enrolled && setActiveLesson(lesson)}>
                    <div style={{ fontSize: 14, fontWeight: done ? 400 : 400, color: done ? "var(--color-text-secondary)" : "var(--color-text-primary)", textDecoration: done ? "line-through" : "none" }}>{lesson.title}</div>
                    <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>{lesson.duration}</div>
                  </div>
                  {done && <span style={{ fontSize: 12, color: "#38A169" }}>✓ Done</span>}
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: 24, position: "sticky", top: 20 }}>
            <StarRating rating={course.rating} />
            <div style={{ margin: "14px 0", textAlign: "center" }}>
              <div style={{ fontSize: 36 }}>{course.thumbnail}</div>
            </div>
            {enrolled ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ color: "var(--color-text-secondary)" }}>Your progress</span>
                  <span style={{ fontWeight: 500 }}>{pct}%</span>
                </div>
                <div style={{ height: 8, background: "var(--color-background-secondary)", borderRadius: 10, marginBottom: 16 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? "#38A169" : "#5865F2", borderRadius: 10, transition: "width 0.3s" }} />
                </div>
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16 }}>{completed.length} of {course.lessons.length} lessons complete</div>
                {pct === 100 && (
                  <button onClick={() => setCert(true)} style={{ width: "100%", padding: 12, background: "#38A169", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer", marginBottom: 10 }}>
                    🎓 View Certificate
                  </button>
                )}
              </div>
            ) : (
              <button onClick={() => onEnroll(course)} style={{ width: "100%", padding: 14, background: "#5865F2", color: "#fff", border: "none", borderRadius: 8, fontSize: 15, fontWeight: 500, cursor: "pointer", marginBottom: 14 }}>
                Enroll Now — Free
              </button>
            )}
            <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.8 }}>
              <div>📋 Level: {course.level}</div>
              <div>⏱ Duration: {course.duration}</div>
              <div>📚 {course.lessons.length} lessons</div>
              <div>🌐 Access: Lifetime</div>
            </div>
          </div>
        </div>
      </div>
      {cert && <CertificateModal course={course} user={auth.user} onClose={() => setCert(false)} />}
    </div>
  );
}

function Dashboard({ courses, enrolledCourses, progress, onViewCourse }) {
  const auth = useContext(AuthContext);
  const myCourses = courses.filter(c => enrolledCourses.includes(c.id));
  const totalLessons = myCourses.reduce((a, c) => a + c.lessons.length, 0);
  const completedLessons = myCourses.reduce((a, c) => a + (progress[c.id]?.completed?.length || 0), 0);
  const finished = myCourses.filter(c => (progress[c.id]?.completed?.length || 0) === c.lessons.length).length;

  return (
    <div>
      <h1 style={{ margin: "0 0 4px", fontSize: 24 }}>Welcome back, {auth.user?.name?.split(" ")[0]} 👋</h1>
      <p style={{ margin: "0 0 28px", color: "var(--color-text-secondary)" }}>Keep up the momentum with your courses.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Enrolled", value: myCourses.length, icon: "📚" },
          { label: "Completed", value: finished, icon: "🏆" },
          { label: "Lessons Done", value: completedLessons, icon: "✅" },
          { label: "Total Hours", value: myCourses.reduce((a, c) => a + parseInt(c.duration), 0) + "h", icon: "⏱" },
        ].map(s => (
          <div key={s.label} style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: "16px 18px" }}>
            <div style={{ fontSize: 22 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 500, margin: "6px 0 2px" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{s.label}</div>
          </div>
        ))}
      </div>
      {myCourses.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--color-text-secondary)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <p>You haven't enrolled in any courses yet.</p>
        </div>
      ) : (
        <div>
          <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 500 }}>My Courses</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {myCourses.map(course => {
              const done = progress[course.id]?.completed?.length || 0;
              const pct = Math.round((done / course.lessons.length) * 100);
              return (
                <div key={course.id} onClick={() => onViewCourse(course)} style={{ cursor: "pointer", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "16px 20px", display: "flex", gap: 16, alignItems: "center" }}>
                  <div style={{ fontSize: 36 }}>{course.thumbnail}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, marginBottom: 4 }}>{course.title}</div>
                    <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 8 }}>{course.instructor} · {course.lessons.length} lessons</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ flex: 1, height: 6, background: "var(--color-background-secondary)", borderRadius: 10 }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? "#38A169" : "#5865F2", borderRadius: 10 }} />
                      </div>
                      <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 36 }}>{pct}%</span>
                    </div>
                  </div>
                  {pct === 100 && <Badge label="✓ Done" style={{ background: "#EAF3DE", color: "#3B6D11" }} />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminPanel({ courses, setCourses }) {
  const [form, setForm] = useState({ title: "", category: "Frontend", description: "", instructor: "", duration: "", level: "Beginner", thumbnail: "📖" });
  const [editing, setEditing] = useState(null);

  const CATS = ["Frontend", "Backend", "Design", "Computer Science", "Data Science", "DevOps"];
  const LVLS = ["Beginner", "Intermediate", "Advanced"];
  const EMOJIS = ["📖", "⚛️", "☕", "🎨", "🧮", "🐍", "🔧", "🚀", "💡", "🌐"];

  const save = () => {
    if (!form.title || !form.instructor) return;
    if (editing !== null) {
      setCourses(courses.map(c => c.id === editing ? { ...c, ...form } : c));
      setEditing(null);
    } else {
      setCourses([...courses, { ...form, id: Date.now(), enrolled: 0, rating: 4.5, lessons: [{ id: 1, title: "Introduction", duration: "30 min", videoUrl: "" }] }]);
    }
    setForm({ title: "", category: "Frontend", description: "", instructor: "", duration: "", level: "Beginner", thumbnail: "📖" });
  };

  const del = (id) => setCourses(courses.filter(c => c.id !== id));

  const edit = (c) => { setEditing(c.id); setForm({ title: c.title, category: c.category, description: c.description, instructor: c.instructor, duration: c.duration, level: c.level, thumbnail: c.thumbnail }); };

  const inp = { width: "100%", padding: "8px 12px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, fontSize: 13, background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box" };

  return (
    <div>
      <h1 style={{ margin: "0 0 4px", fontSize: 24 }}>Admin Panel</h1>
      <p style={{ margin: "0 0 28px", color: "var(--color-text-secondary)" }}>Manage courses on the platform.</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 32 }}>
        <div>
          <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 500 }}>All Courses ({courses.length})</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {courses.map(c => (
              <div key={c.id} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 28 }}>{c.thumbnail}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{c.category} · {c.instructor} · {c.level}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => edit(c)} style={{ padding: "6px 14px", border: "0.5px solid var(--color-border-secondary)", background: "none", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>Edit</button>
                  <button onClick={() => del(c.id)} style={{ padding: "6px 14px", border: "0.5px solid #FDA2A2", background: "#FFF5F5", borderRadius: 6, cursor: "pointer", fontSize: 12, color: "#C53030" }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: 24, height: "fit-content", position: "sticky", top: 20 }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 500 }}>{editing ? "Edit Course" : "Add New Course"}</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <input style={inp} placeholder="Course title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <input style={inp} placeholder="Instructor name *" value={form.instructor} onChange={e => setForm({ ...form, instructor: e.target.value })} />
            <textarea style={{ ...inp, resize: "vertical", minHeight: 70 }} placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <input style={inp} placeholder="Duration (e.g. 10 hours)" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} />
            <select style={inp} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
            <select style={inp} value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
              {LVLS.map(l => <option key={l}>{l}</option>)}
            </select>
            <div>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6 }}>Thumbnail emoji</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {EMOJIS.map(e => (
                  <button key={e} onClick={() => setForm({ ...form, thumbnail: e })} style={{ width: 36, height: 36, border: form.thumbnail === e ? "2px solid #5865F2" : "0.5px solid var(--color-border-secondary)", borderRadius: 8, cursor: "pointer", background: form.thumbnail === e ? "#5865F210" : "none", fontSize: 18 }}>{e}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={save} style={{ flex: 1, padding: "10px", background: "#5865F2", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
                {editing ? "Update Course" : "Add Course"}
              </button>
              {editing && <button onClick={() => { setEditing(null); setForm({ title: "", category: "Frontend", description: "", instructor: "", duration: "", level: "Beginner", thumbnail: "📖" }); }} style={{ padding: "10px 14px", border: "0.5px solid var(--color-border-secondary)", background: "none", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>Cancel</button>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [users, setUsers] = useLocalStorage("lp_users", MOCK_USERS);

  const submit = () => {
    setErr("");
    if (mode === "login") {
      const u = users.find(u => u.email === form.email && u.password === form.password);
      if (u) onLogin(u);
      else setErr("Invalid email or password.");
    } else {
      if (!form.name || !form.email || !form.password) { setErr("All fields required."); return; }
      if (users.find(u => u.email === form.email)) { setErr("Email already registered."); return; }
      const newUser = { id: Date.now(), email: form.email, password: form.password, name: form.name, role: "student" };
      setUsers([...users, newUser]);
      onLogin(newUser);
    }
  };

  const inp = { width: "100%", padding: "10px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, fontSize: 14, background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box", marginBottom: 12 };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-background-tertiary)" }}>
      <div style={{ background: "var(--color-background-primary)", borderRadius: 16, padding: 40, width: 380, border: "0.5px solid var(--color-border-tertiary)" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🎓</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>LearnFlow</h1>
          <p style={{ margin: "4px 0 0", color: "var(--color-text-secondary)", fontSize: 14 }}>Your gateway to knowledge</p>
        </div>
        <div style={{ display: "flex", background: "var(--color-background-secondary)", borderRadius: 8, padding: 3, marginBottom: 24, gap: 3 }}>
          {["login", "signup"].map(m => (
            <button key={m} onClick={() => { setMode(m); setErr(""); }} style={{ flex: 1, padding: "8px", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: mode === m ? 500 : 400, background: mode === m ? "var(--color-background-primary)" : "transparent", color: mode === m ? "var(--color-text-primary)" : "var(--color-text-secondary)" }}>
              {m === "login" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>
        {mode === "signup" && <input style={inp} placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />}
        <input style={inp} placeholder="Email address" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <input style={inp} placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        {err && <div style={{ fontSize: 13, color: "#C53030", marginBottom: 12, background: "#FFF5F5", padding: "8px 12px", borderRadius: 6 }}>{err}</div>}
        <button onClick={submit} style={{ width: "100%", padding: 12, background: "#5865F2", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
          {mode === "login" ? "Sign In" : "Create Account"}
        </button>
        <div style={{ marginTop: 20, padding: 14, background: "var(--color-background-secondary)", borderRadius: 8, fontSize: 12, color: "var(--color-text-secondary)" }}>
          <div style={{ fontWeight: 500, marginBottom: 6, color: "var(--color-text-primary)" }}>Demo credentials:</div>
          <div>Student: student@demo.com / demo123</div>
          <div>Admin: admin@demo.com / admin123</div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useLocalStorage("lp_user", null);
  const [courses, setCourses] = useLocalStorage("lp_courses", INITIAL_COURSES);
  const [enrolled, setEnrolled] = useLocalStorage("lp_enrolled", {});
  const [progress, setProgress] = useLocalStorage("lp_progress", {});
  const [page, setPage] = useState("home");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ category: "All", level: "All" });
  const [toast, setToast] = useState(null);

  const userEnrolled = user ? (enrolled[user.id] || []) : [];
  const userProgress = user ? (progress[user.id] || {}) : {};

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleEnroll = (course) => {
    if (!user) { showToast("Please sign in to enroll.", "error"); return; }
    const updated = { ...enrolled, [user.id]: [...(enrolled[user.id] || []), course.id] };
    setEnrolled(updated);
    showToast(`Enrolled in "${course.title}"!`);
  };

  const handleUpdateProgress = (courseId, completed) => {
    const updated = { ...progress, [user.id]: { ...(progress[user.id] || {}), [courseId]: { completed } } };
    setProgress(updated);
  };

  const handleViewCourse = (course) => {
    setSelectedCourse(course);
    setPage("courseDetail");
  };

  const handleLogout = () => {
    setUser(null);
    setPage("home");
    setSelectedCourse(null);
  };

  const allCategories = ["All", ...new Set(courses.map(c => c.category))];
  const allLevels = ["All", "Beginner", "Intermediate", "Advanced"];

  const filteredCourses = courses.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) || c.instructor.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = filter.category === "All" || c.category === filter.category;
    const matchLvl = filter.level === "All" || c.level === filter.level;
    return matchSearch && matchCat && matchLvl;
  });

  if (!user) return (
    <AuthContext.Provider value={{ user, setUser }}>
      <AuthPage onLogin={(u) => { setUser(u); showToast(`Welcome, ${u.name}!`); }} />
    </AuthContext.Provider>
  );

  const navItems = [
    { id: "home", label: "Courses", icon: "🏠" },
    { id: "dashboard", label: "My Learning", icon: "📊" },
    ...(user.role === "admin" ? [{ id: "admin", label: "Admin", icon: "⚙️" }] : []),
  ];

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      <div style={{ minHeight: "100vh", background: "var(--color-background-tertiary)", fontFamily: "var(--font-sans)" }}>
        {/* Navbar */}
        <nav style={{ background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", padding: "0 32px", display: "flex", alignItems: "center", height: 60, position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 40, cursor: "pointer" }} onClick={() => setPage("home")}>
            <span style={{ fontSize: 24 }}>🎓</span>
            <span style={{ fontWeight: 600, fontSize: 18 }}>LearnFlow</span>
          </div>
          <div style={{ display: "flex", gap: 4, flex: 1 }}>
            {navItems.map(item => (
              <button key={item.id} onClick={() => { setPage(item.id); setSelectedCourse(null); }} style={{ padding: "8px 16px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: page === item.id ? 500 : 400, background: page === item.id ? "#5865F215" : "transparent", color: page === item.id ? "#5865F2" : "var(--color-text-secondary)" }}>
                {item.icon} {item.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{user.name}</div>
              <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{user.role === "admin" ? "Administrator" : `${userEnrolled.length} courses enrolled`}</div>
            </div>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#5865F220", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: "#5865F2" }}>
              {user.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <button onClick={handleLogout} style={{ padding: "6px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, cursor: "pointer", fontSize: 12, background: "none", color: "var(--color-text-secondary)" }}>Sign out</button>
          </div>
        </nav>

        {/* Main content */}
        <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
          {page === "home" && !selectedCourse && (
            <div>
              {/* Hero */}
              <div style={{ background: "linear-gradient(135deg, #5865F210 0%, #5865F205 100%)", border: "0.5px solid #5865F220", borderRadius: 16, padding: "32px 40px", marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 600 }}>Explore Courses</h1>
                  <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: 15 }}>Grow your skills with {courses.length} expert-led courses</p>
                </div>
                <div style={{ fontSize: 60 }}>🚀</div>
              </div>
              {/* Search & filters */}
              <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search courses, instructors..." style={{ flex: 1, minWidth: 200, padding: "10px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, fontSize: 13, background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
                <select value={filter.category} onChange={e => setFilter({ ...filter, category: e.target.value })} style={{ padding: "10px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, fontSize: 13, background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}>
                  {allCategories.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={filter.level} onChange={e => setFilter({ ...filter, level: e.target.value })} style={{ padding: "10px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, fontSize: 13, background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}>
                  {allLevels.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16 }}>Showing {filteredCourses.length} of {courses.length} courses</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
                {filteredCourses.map(c => (
                  <CourseCard key={c.id} course={c} onEnroll={handleEnroll} onView={handleViewCourse} enrolled={userEnrolled.includes(c.id)} progress={userProgress[c.id]} />
                ))}
              </div>
              {filteredCourses.length === 0 && (
                <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--color-text-secondary)" }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                  <p>No courses found. Try a different search.</p>
                </div>
              )}
            </div>
          )}

          {page === "courseDetail" && selectedCourse && (
            <CourseDetailPage course={selectedCourse} onBack={() => { setPage("home"); setSelectedCourse(null); }} onEnroll={handleEnroll} enrolled={userEnrolled.includes(selectedCourse.id)} progress={userProgress[selectedCourse.id]} onUpdateProgress={handleUpdateProgress} />
          )}

          {page === "dashboard" && (
            <Dashboard courses={courses} enrolledCourses={userEnrolled} progress={userProgress} onViewCourse={(c) => { setSelectedCourse(c); setPage("courseDetail"); }} />
          )}

          {page === "admin" && user.role === "admin" && (
            <AdminPanel courses={courses} setCourses={(c) => { setCourses(c); showToast("Courses updated!"); }} />
          )}
        </main>

        {/* Toast */}
        {toast && (
          <div style={{ position: "fixed", bottom: 24, right: 24, background: toast.type === "error" ? "#C53030" : "#38A169", color: "#fff", padding: "12px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500, zIndex: 9999, boxShadow: "0 4px 16px rgba(0,0,0,0.2)", animation: "slideIn 0.2s ease" }}>
            {toast.msg}
          </div>
        )}
        <style>{`@keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      </div>
    </AuthContext.Provider>
  );
}
