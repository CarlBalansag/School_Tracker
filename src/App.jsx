import { useEffect, useMemo, useState } from "react";
import {
  COURSE_DEFAULTS,
  EDGES,
  EDITABLE_DEFAULTS,
  EDITABLE_GROUPS,
  ELECTIVES,
  MPOS,
  OTHER_REQS,
  SEMESTERS,
  SEMINARS,
  STATUSES,
} from "./data/roadmap";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

const ASSIST_AGREEMENT_URL = "https://assist.org/transfer/results?year=76&institution=142&agreement=60&agreementType=to&viewAgreementsOptions=true&view=agreement&viewBy=major&viewSendingAgreements=false&viewByKey=76%2F142%2Fto%2F60%2FMajor%2Fb689aa3c-c0b2-4ea6-ad2b-08ddbf3f4ee7";
const BS_CS_CATALOG_URL = "https://catalog.csus.edu/colleges/engineering-computer-science/computer-science/bs-in-computer-science/";
const CSC_CATALOG_URL = "https://catalog.csus.edu/courses-a-z/csc/";
const SCHEDULE_URL = "https://www.csus.edu/class-schedule";
const NODE_W = 156;
const NODE_H = 64;
const SMALL_W = 130;
const SMALL_H = 42;
const BOT_Y = 840;
const elecY = BOT_Y + 24;
const semY2 = elecY + 4 * (SMALL_H + 8) + 36;
const othY = semY2 + SMALL_H + 44;
const CATALOG_BASE_URL = "https://catalog.csus.edu/courses-a-z";

function findCourseCode(text) {
  const match = String(text || "").match(/\b([A-Z]{2,5})\s*(\d{1,3}[A-Z]?)\b/);
  if (!match) return null;
  return { subject: match[1], number: match[2] };
}

function getCourseInfoUrl(item) {
  const courseCode = findCourseCode(item.label) || findCourseCode(item.name);
  if (!courseCode) return "https://catalog.csus.edu/";

  const subject = courseCode.subject.toUpperCase();
  const number = courseCode.number.toUpperCase();
  return CATALOG_BASE_URL + "/" + subject.toLowerCase() + "/#:~:text=" + encodeURIComponent(subject + " " + number);
}

function unitValue(units) {
  const parsed = Number.parseFloat(String(units).replace(/[^\d.].*$/, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function mergeCourses(progress) {
  return Object.fromEntries(
    Object.entries(COURSE_DEFAULTS).map(([id, course]) => [
      id,
      {
        ...course,
        id,
        status: progress[id]?.status || course.status,
        adminNote: progress[id]?.note || "",
        updatedAt: progress[id]?.updated_at || "",
      },
    ]),
  );
}

function mergeEditableItems(progress) {
  return Object.fromEntries(
    Object.entries(EDITABLE_DEFAULTS).map(([id, item]) => [
      id,
      {
        ...item,
        id,
        status: progress[id]?.status || item.status,
        adminNote: progress[id]?.note || "",
        updatedAt: progress[id]?.updated_at || "",
      },
    ]),
  );
}

function normalizeProgressRow(row) {
  return {
    status: row.status,
    note: row.note || "",
    updated_at: row.updated_at || "",
  };
}

function getLastUpdated(progress) {
  const latest = Object.values(progress)
    .map((item) => item.updated_at)
    .filter(Boolean)
    .sort()
    .at(-1);

  if (!latest) return "Not synced yet";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(latest));
}

function semesterStatus(courses) {
  if (courses.some((course) => course.status === "retake")) return "retake";
  if (courses.some((course) => course.status === "ip")) return "ip";
  if (courses.some((course) => course.status === "signup")) return "signup";
  if (courses.some((course) => course.status === "next")) return "next";
  if (courses.every((course) => course.status === "done")) return "done";
  return "todo";
}

function elecPos(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return [16 + col * (SMALL_W + 10), elecY + row * (SMALL_H + 8)];
}

function semPos(index) {
  return [16 + index * (SMALL_W - 18 + 6), semY2];
}

function othPos(index) {
  return [16 + index * (NODE_W + 30), othY];
}

function AdminPanel({ session, authMessage, saveMessage, onLogin, onLogout }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function submit(event) {
    event.preventDefault();
    onLogin(email, password);
  }

  return (
    <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: 12, marginBottom: 14 }}>
      {!isSupabaseConfigured && (
        <div style={{ color: "#fbbf24", fontSize: 11, lineHeight: 1.5 }}>
          Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your local .env file.
        </div>
      )}

      {isSupabaseConfigured && session && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between", flexWrap: "wrap" }}>
          <span style={{ color: "#94a3b8", fontSize: 11 }}>
            Admin mode: <strong style={{ color: "#e2e8f0" }}>{session.user.email}</strong>
          </span>
          <button onClick={onLogout} style={buttonStyle(false)}>
            Log out
          </button>
        </div>
      )}

      {isSupabaseConfigured && !session && (
        <form onSubmit={submit} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", justifyContent: "center" }}>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Admin email"
            type="email"
            style={inputStyle}
          />
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            type="password"
            style={inputStyle}
          />
          <button type="submit" style={buttonStyle(true)}>
            Log in
          </button>
        </form>
      )}

      {(authMessage || saveMessage) && (
        <div style={{ color: saveMessage?.includes("failed") || saveMessage?.includes("Could not") ? "#fca5a5" : saveMessage?.startsWith("Saved") || saveMessage?.startsWith("Reset") ? "#86efac" : "#94a3b8", fontSize: 10, marginTop: 8, textAlign: "center" }}>
          {saveMessage || authMessage}
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  background: "#020617",
  color: "#e2e8f0",
  border: "1px solid #334155",
  borderRadius: 6,
  padding: "8px 10px",
  fontSize: 12,
};

function buttonStyle(active) {
  return {
    background: active ? "#2563eb" : "#1e293b",
    color: "#e2e8f0",
    border: active ? "1px solid #60a5fa" : "1px solid #334155",
    borderRadius: 6,
    padding: "8px 12px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  };
}

function ProgressSummary({ courses, lastUpdated }) {
  const allCourses = Object.values(courses);
  const totalUnits = allCourses.reduce((sum, course) => sum + unitValue(course.units), 0);
  const doneUnits = allCourses
    .filter((course) => course.status === "done")
    .reduce((sum, course) => sum + unitValue(course.units), 0);
  const percent = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

  return (
    <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "12px 14px", marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline", marginBottom: 8, flexWrap: "wrap" }}>
        <span style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 800 }}>Roadmap Progress</span>
        <span style={{ color: "#94a3b8", fontSize: 11, fontFamily: "monospace" }}>{doneUnits}/{totalUnits} tracked units complete ({percent}%)</span>
      </div>
      <div style={{ height: 8, background: "#020617", borderRadius: 999, overflow: "hidden", border: "1px solid #1e293b" }}>
        <div style={{ width: percent + "%", height: "100%", background: "#22c55e", transition: "width 0.25s" }} />
      </div>
      <div style={{ color: "#64748b", fontSize: 10, marginTop: 8 }}>Last updated: {lastUpdated}</div>
    </div>
  );
}

function RoadmapTab({ courses }) {
  const [expanded, setExpanded] = useState(new Set(["f1", "s1", "su", "f2", "s2"]));
  const remainingUnits = Object.values(courses)
    .filter((course) => course.status !== "done")
    .reduce((sum, course) => sum + unitValue(course.units), 0);

  function toggle(id) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 8px" }}>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <p style={{ color: "#94a3b8", fontSize: 12, margin: 0 }}>
          Recommended sequence based on prerequisites - approx {remainingUnits} units remaining
        </p>
      </div>

      {SEMESTERS.map((semester, index) => {
        const semesterCourses = semester.courses.map((id) => courses[id]).filter(Boolean);
        const statusKey = semesterStatus(semesterCourses);
        const status = STATUSES[statusKey];
        const totalUnits = semesterCourses.reduce((sum, course) => sum + unitValue(course.units), 0);
        const open = expanded.has(semester.id);

        return (
          <div key={semester.id} style={{ marginBottom: 12 }}>
            {index > 0 && <div style={{ width: 2, height: 12, background: "#1e293b", margin: "0 auto" }} />}
            <div style={{ background: "#0b1525", border: "1px solid " + status.border + "55", borderRadius: 8, overflow: "hidden" }}>
              <div
                onClick={() => toggle(semester.id)}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", cursor: "pointer", background: status.border + "0a" }}
              >
                <div style={{ width: 12, height: 12, borderRadius: 6, background: status.badge, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#e2e8f0", fontSize: 14, fontWeight: 700, fontFamily: "monospace" }}>{semester.title}</div>
                  {semester.note && <div style={{ color: "#64748b", fontSize: 10, marginTop: 2 }}>{semester.note}</div>}
                </div>
                {semester.tag && <span style={{ color: status.badge, fontSize: 11, fontWeight: 700, fontFamily: "monospace" }}>{semester.tag}</span>}
                <span style={{ color: "#475569", fontSize: 10 }}>{totalUnits}u</span>
                <span style={{ color: "#475569", fontSize: 16, transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
                  &#9662;
                </span>
              </div>

              {open && (
                <div style={{ padding: "0 16px 12px" }}>
                  {semesterCourses.map((course, courseIndex) => {
                    const courseStatus = STATUSES[course.status];
                    return (
                      <div
                        key={course.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "8px 10px",
                          borderTop: courseIndex === 0 ? "none" : "1px solid #1e293b55",
                        }}
                      >
                        <div style={{ width: 8, height: 8, borderRadius: 4, background: courseStatus.badge, flexShrink: 0, opacity: 0.8 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
                            <span style={{ color: courseStatus.border, fontWeight: 700, fontSize: 12, fontFamily: "monospace" }}>{course.label}</span>
                            <span style={{ color: "#cbd5e1", fontSize: 11 }}>{course.name}</span>
                          </div>
                          {course.via && <div style={{ color: courseStatus.badge, fontSize: 9, fontStyle: "italic", marginTop: 1 }}>via {course.via}</div>}
                        </div>
                        <span style={{ color: "#475569", fontSize: 10, flexShrink: 0, fontFamily: "monospace" }}>{course.units}u</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}

      <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "12px 16px", marginTop: 16 }}>
        <div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Key Notes</div>
        <div style={{ color: "#94a3b8", fontSize: 10, lineHeight: 1.7 }}>
          <div>PHYS 11A retake is in Fall 1 - do not delay, it is a degree requirement</div>
          <div>GWAR - submit WPJ portfolio or take ENGL 109M/109W before CSC 190</div>
          <div>CS Electives - pick based on interests: AI (180), Data Mining (177), Blockchain (146), Game Dev (165)</div>
          <div>Math Elective - MATH 100 recommended; may double as UD GE</div>
          <div>CSC 130 is not shown as articulated from CRC in the visible ASSIST major agreement</div>
        </div>
      </div>
    </div>
  );
}

function NoteEditor({ item, disabled, onSave }) {
  const [value, setValue] = useState(item.adminNote || "");

  useEffect(() => {
    setValue(item.adminNote || "");
  }, [item.adminNote]);

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <textarea
        value={value}
        disabled={disabled}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Admin note"
        rows={2}
        style={{
          ...inputStyle,
          resize: "vertical",
          width: "100%",
          boxSizing: "border-box",
          fontSize: 11,
          lineHeight: 1.35,
        }}
        aria-label={"Edit note for " + item.label}
      />
      <button
        type="button"
        disabled={disabled || value === (item.adminNote || "")}
        onClick={() => onSave(item.id, value)}
        style={{ ...buttonStyle(false), opacity: disabled || value === (item.adminNote || "") ? 0.45 : 1, padding: "6px 10px", justifySelf: "end" }}
      >
        Save note
      </button>
    </div>
  );
}

const MAP_IDS = new Set([
  ...Object.keys(MPOS),
  ...ELECTIVES.map((item) => item.id),
  ...SEMINARS.map((item) => item.id),
  ...OTHER_REQS.map((item) => item.id),
]);
const OFF_MAP_IDS = EDITABLE_GROUPS.flatMap((group) => group.ids).filter((id, index, all) => !MAP_IDS.has(id) && all.indexOf(id) === index);

function EditTile({ item, selected, onSelect }) {
  const status = STATUSES[item.status];
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      style={{
        position: "relative",
        textAlign: "center",
        background: status.bg,
        border: (selected ? "2px dashed #f8fafc" : "1px solid " + status.border + "88"),
        borderRadius: 7,
        padding: "8px 10px",
        cursor: "pointer",
        minWidth: 140,
      }}
    >
      <span style={{ position: "absolute", top: 6, right: 6, width: 8, height: 8, borderRadius: 4, background: status.badge }} />
      <div style={{ color: status.text, fontSize: 12, fontWeight: 700, fontFamily: "monospace" }}>{item.label}</div>
      <div style={{ color: status.text + "99", fontSize: 9, marginTop: 2 }}>{item.name}</div>
    </button>
  );
}

function EditPanel({ item, saving, saveMessage, onStatusChange, onNoteChange, onResetCourse, onClose }) {
  const failed = /failed/i.test(saveMessage || "");
  const ok = /^(Saved|Reset)/.test(saveMessage || "");
  const status = STATUSES[item.status];
  return (
    <div className="edit-panel" role="dialog" aria-label={"Edit " + item.label}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: status.border, fontSize: 15, fontWeight: 800, fontFamily: "monospace" }}>{item.label}</div>
          <div style={{ color: "#cbd5e1", fontSize: 12 }}>{item.name}</div>
          <div style={{ color: "#64748b", fontSize: 10, marginTop: 2 }}>
            {item.units} units{item.via ? " - via " + item.via : ""}
          </div>
          {item.note && <div style={{ color: "#64748b", fontSize: 10, marginTop: 2 }}>{item.note}</div>}
        </div>
        <button type="button" onClick={onClose} aria-label="Close editor" style={{ ...buttonStyle(false), padding: "2px 9px", fontSize: 14 }}>
          x
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 12 }}>
        {Object.entries(STATUSES).map(([key, option]) => {
          const active = item.status === key;
          return (
            <button
              key={key}
              type="button"
              disabled={saving}
              onClick={() => !active && onStatusChange(item.id, key)}
              aria-pressed={active}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: active ? option.bg : "#020617",
                color: active ? option.text : "#94a3b8",
                border: "1px solid " + (active ? option.border : "#334155"),
                borderRadius: 6,
                padding: "7px 8px",
                fontSize: 11,
                fontWeight: active ? 800 : 500,
                cursor: saving ? "wait" : "pointer",
                opacity: saving && !active ? 0.6 : 1,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 4, background: option.badge, flexShrink: 0 }} />
              {option.label}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 12 }}>
        <NoteEditor item={item} disabled={saving} onSave={onNoteChange} />
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={() => onResetCourse(item.id)}
        style={{ ...buttonStyle(false), padding: "6px 10px", fontSize: 11, marginTop: 8, width: "100%" }}
      >
        Reset to default
      </button>

      {saveMessage && (
        <div
          role="status"
          style={{
            marginTop: 10,
            padding: "7px 9px",
            borderRadius: 6,
            fontSize: 11,
            lineHeight: 1.4,
            background: failed ? "#450a0a" : ok ? "#052e16" : "#020617",
            border: "1px solid " + (failed ? "#f87171" : ok ? "#22c55e" : "#334155"),
            color: failed ? "#fecaca" : ok ? "#bbf7d0" : "#94a3b8",
          }}
        >
          {saveMessage}
        </div>
      )}
    </div>
  );
}

function EditProgressTab({ courses, items, savingId, saveMessage, onStatusChange, onNoteChange, onResetCourse, onResetAll }) {
  const [selectedId, setSelectedId] = useState(null);
  const selected = selectedId ? items[selectedId] : null;

  useEffect(() => {
    if (!selectedId) return undefined;
    function onKey(event) {
      if (event.key === "Escape") setSelectedId(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  return (
    <div style={{ paddingBottom: selected ? 280 : 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
        <span style={{ color: "#94a3b8", fontSize: 11, flex: 1 }}>Click any course on the map to change its status or note.</span>
        <button type="button" onClick={onResetAll} style={buttonStyle(false)}>
          Reset all to defaults
        </button>
      </div>

      <PrereqTab courses={courses} items={items} editMode selectedId={selectedId} onSelect={setSelectedId} />

      {OFF_MAP_IDS.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ color: "#475569", fontSize: 11, fontWeight: 700, letterSpacing: 1, fontFamily: "monospace", marginBottom: 8 }}>
            ROADMAP PLACEHOLDERS
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {OFF_MAP_IDS.map((id) => items[id] && (
              <EditTile key={id} item={items[id]} selected={selectedId === id} onSelect={setSelectedId} />
            ))}
          </div>
        </div>
      )}

      {selected && (
        <EditPanel
          key={selected.id}
          item={selected}
          saving={savingId === selected.id}
          saveMessage={saveMessage}
          onStatusChange={onStatusChange}
          onNoteChange={onNoteChange}
          onResetCourse={onResetCourse}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

function NodeWrap({ item, editMode, onSelect, children }) {
  if (editMode) {
    return (
      <g
        role="button"
        tabIndex={0}
        aria-label={"Edit " + item.label}
        onClick={() => onSelect(item.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect(item.id);
          }
        }}
      >
        {children}
      </g>
    );
  }
  return (
    <a href={getCourseInfoUrl(item)} target="_blank" rel="noopener noreferrer" aria-label={"Open catalog information for " + item.label}>
      {children}
    </a>
  );
}

function SelectRing({ x, y, w, h, on }) {
  if (!on) return null;
  return <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={10} fill="none" stroke="#f8fafc" strokeWidth={2} strokeDasharray="5 3" />;
}

function EdgeLine({ from, to, hi }) {
  const x1 = MPOS[from][0] + NODE_W / 2;
  const y1 = MPOS[from][1] + NODE_H;
  const x2 = MPOS[to][0] + NODE_W / 2;
  const y2 = MPOS[to][1];
  const midY = y1 + (y2 - y1) / 2;
  const d = Math.abs(x1 - x2) < 8
    ? "M" + x1 + " " + y1 + "L" + x2 + " " + y2
    : "M" + x1 + " " + y1 + "L" + x1 + " " + midY + "L" + x2 + " " + midY + "L" + x2 + " " + y2;

  return (
    <path
      d={d}
      fill="none"
      stroke={hi ? "#34d399" : "#1e293b"}
      strokeWidth={hi ? 1.8 : 1}
      opacity={hi ? 0.88 : 0.38}
      strokeLinejoin="round"
      markerEnd={hi ? "url(#arrowHi)" : "url(#arrowNorm)"}
    />
  );
}

function MainNode({ id, course, hovered, setHovered, connected, editMode, selectedId, onSelect }) {
  const [x, y] = MPOS[id];
  const status = STATUSES[course.status];
  const isOn = hovered === id;
  const isLinked = connected.has(id);
  const isDim = hovered && !isOn && !isLinked && !hovered.startsWith("E") && !hovered.startsWith("S") && hovered !== "PHIL103" && hovered !== "UDGE1";
  const nameShort = course.name.length > 26 ? course.name.slice(0, 25) + "..." : course.name;

  return (
    <NodeWrap item={course} editMode={editMode} onSelect={onSelect}>
      <g
        onMouseEnter={() => setHovered(id)}
        onMouseLeave={() => setHovered(null)}
        style={{ cursor: "pointer" }}
        opacity={isDim ? 0.15 : 1}
      >
      <SelectRing x={x} y={y} w={NODE_W} h={NODE_H} on={selectedId === id} />
      <rect x={x - 1} y={y - 1} width={NODE_W + 2} height={NODE_H + 2} rx={8} fill="#060d18" />
      <rect
        x={x}
        y={y}
        width={NODE_W}
        height={NODE_H}
        rx={7}
        fill={status.bg}
        stroke={isOn || isLinked ? status.border : status.border + "55"}
        strokeWidth={isOn ? 2.5 : isLinked ? 2 : 1}
      />
      <circle cx={x + NODE_W - 8} cy={y + 8} r={5} fill={status.badge} opacity={0.85} />
      <text x={x + NODE_W / 2} y={y + 18} textAnchor="middle" fill={status.text} fontSize={12} fontWeight={700} fontFamily="monospace">
        {course.label}
      </text>
      <text x={x + NODE_W / 2} y={y + 32} textAnchor="middle" fill={status.text + "99"} fontSize={8.5} fontFamily="system-ui, sans-serif">
        {nameShort}
      </text>
      {course.via ? (
        <text x={x + NODE_W / 2} y={y + 45} textAnchor="middle" fill={status.badge + "cc"} fontSize={8} fontFamily="monospace" fontStyle="italic">
          {"via " + course.via}
        </text>
      ) : (
        <text x={x + NODE_W / 2} y={y + 45} textAnchor="middle" fill={status.border + "66"} fontSize={8} fontFamily="system-ui, sans-serif">
          {course.units + " units"}
        </text>
      )}
      <text x={x + NODE_W / 2} y={y + 57} textAnchor="middle" fill={status.border + "44"} fontSize={7.5} fontFamily="system-ui, sans-serif">
        {course.units + " units"}
      </text>
      </g>
    </NodeWrap>
  );
}

function ElecBox({ item, index, hovered, groupHi, setHovered, editMode, selectedId, onSelect, status }) {
  const [x, y] = elecPos(index);
  const isOn = hovered === item.id;
  const isDim = !editMode && hovered && !isOn && !groupHi;
  const bColor = status ? (isOn ? status.border : status.border + "88") : groupHi ? (isOn ? "#f59e0b" : "#f59e0b88") : "#1e293b";
  const fill = status ? status.bg : isOn ? "#f59e0b18" : "#141a26";
  const nameShort = item.name.length > 20 ? item.name.slice(0, 19) + "..." : item.name;

  return (
    <NodeWrap item={item} editMode={editMode} onSelect={onSelect}>
      <g
        onMouseEnter={() => setHovered(item.id)}
        onMouseLeave={() => setHovered(null)}
        style={{ cursor: "pointer" }}
        opacity={isDim ? 0.15 : 1}
      >
      <SelectRing x={x} y={y} w={SMALL_W} h={SMALL_H} on={selectedId === item.id} />
      <rect x={x - 1} y={y - 1} width={SMALL_W + 2} height={SMALL_H + 2} rx={6} fill="#060d18" />
      <rect x={x} y={y} width={SMALL_W} height={SMALL_H} rx={5} fill={fill} stroke={bColor} strokeWidth={isOn ? 2 : 1} />
      {status && <circle cx={x + SMALL_W - 7} cy={y + 7} r={4} fill={status.badge} opacity={0.85} />}
      <text x={x + SMALL_W / 2} y={y + 16} textAnchor="middle" fill={status ? status.text : isOn ? "#fbbf24" : "#e2e8f0"} fontSize={10.5} fontWeight={700} fontFamily="monospace">
        {item.label}
      </text>
      <text x={x + SMALL_W / 2} y={y + 30} textAnchor="middle" fill={status ? status.text + "99" : "#94a3b8"} fontSize={7.5} fontFamily="system-ui, sans-serif">
        {nameShort}
      </text>
      </g>
    </NodeWrap>
  );
}

function SemBox({ item, index, hovered, groupHi, setHovered, editMode, selectedId, onSelect, status }) {
  const [x, y] = semPos(index);
  const width = SMALL_W - 18;
  const isOn = hovered === item.id;
  const isDim = !editMode && hovered && !isOn && !groupHi;
  const bColor = status ? (isOn ? status.border : status.border + "88") : groupHi ? (isOn ? "#a78bfa" : "#a78bfa88") : "#1e293b";
  const fill = status ? status.bg : isOn ? "#a78bfa18" : "#141a26";

  return (
    <NodeWrap item={item} editMode={editMode} onSelect={onSelect}>
      <g
        onMouseEnter={() => setHovered(item.id)}
        onMouseLeave={() => setHovered(null)}
        style={{ cursor: "pointer" }}
        opacity={isDim ? 0.15 : 1}
      >
      <SelectRing x={x} y={y} w={width} h={SMALL_H} on={selectedId === item.id} />
      <rect x={x - 1} y={y - 1} width={width + 2} height={SMALL_H + 2} rx={6} fill="#060d18" />
      <rect x={x} y={y} width={width} height={SMALL_H} rx={5} fill={fill} stroke={bColor} strokeWidth={isOn ? 2 : 1} />
      {status && <circle cx={x + width - 7} cy={y + 7} r={4} fill={status.badge} opacity={0.85} />}
      <text x={x + width / 2} y={y + 16} textAnchor="middle" fill={status ? status.text : isOn ? "#c4b5fd" : "#e2e8f0"} fontSize={10} fontWeight={700} fontFamily="monospace">
        {item.label}
      </text>
      <text x={x + width / 2} y={y + 30} textAnchor="middle" fill={status ? status.text + "99" : "#94a3b8"} fontSize={7.5} fontFamily="system-ui, sans-serif">
        {item.name}
      </text>
      </g>
    </NodeWrap>
  );
}

function PrereqTab({ courses, items, editMode = false, selectedId = null, onSelect = () => {} }) {
  const statusOf = (id) => (editMode && items?.[id] ? STATUSES[items[id].status] : null);
  const editProps = { editMode, selectedId, onSelect };
  const [hovered, setHovered] = useState(null);
  const mainIds = Object.keys(MPOS);

  const connected = useMemo(() => {
    if (!hovered || !courses[hovered]) return new Set();
    const set = new Set();
    function walkUp(id) {
      EDGES.forEach(([from, to]) => {
        if (to === id) {
          set.add(from);
          walkUp(from);
        }
      });
    }
    function walkDown(id) {
      EDGES.forEach(([from, to]) => {
        if (from === id) {
          set.add(to);
          walkDown(to);
        }
      });
    }
    walkUp(hovered);
    walkDown(hovered);
    return set;
  }, [courses, hovered]);

  function isEdgeHi(from, to) {
    if (!hovered || !courses[hovered]) return false;
    return from === hovered || to === hovered || (connected.has(from) && connected.has(to));
  }

  const info = useMemo(() => {
    if (!hovered) return null;
    if (courses[hovered]) {
      const course = courses[hovered];
      const pre = EDGES.filter((edge) => edge[1] === hovered).map((edge) => courses[edge[0]].label);
      const unl = EDGES.filter((edge) => edge[0] === hovered).map((edge) => courses[edge[1]].label);
      return { ...course, pre, unl, type: "main" };
    }
    const elective = ELECTIVES.find((item) => item.id === hovered);
    if (elective) return { ...elective, type: "elective" };
    const seminar = SEMINARS.find((item) => item.id === hovered);
    if (seminar) return { ...seminar, type: "seminar" };
    const other = OTHER_REQS.find((item) => item.id === hovered);
    if (other) return { ...other, type: "other" };
    return null;
  }, [courses, hovered]);

  const isElec = hovered?.startsWith("E");
  const isSem = hovered?.startsWith("S");
  const isOther = hovered === "PHIL103" || hovered === "UDGE1";
  const svgH = othY + NODE_H + 30;

  return (
    <div>
      <div style={{ overflowX: "auto", border: "1px solid #1e293b", borderRadius: 8 }}>
        <svg className="prereq-map-svg" viewBox={"0 0 920 " + svgH} width="100%" style={{ display: "block", minWidth: 700, background: "#060d18" }}>
          <defs>
            <marker id="arrowNorm" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth={6} markerHeight={5} orient="auto">
              <polygon points="0 0,10 3.5,0 7" fill="#1e293b" />
            </marker>
            <marker id="arrowHi" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth={6} markerHeight={5} orient="auto">
              <polygon points="0 0,10 3.5,0 7" fill="#34d399" />
            </marker>
          </defs>

          <text x={8} y={30} fill="#1e293b" fontSize={9} fontWeight={700} letterSpacing={1.5}>LOWER-DIVISION CS (15 UNITS)</text>
          <text x={530} y={30} fill="#1e293b" fontSize={9} fontWeight={700} letterSpacing={1.5}>MATH AND SCIENCE (21-24 UNITS)</text>
          <text x={8} y={330} fill="#1e293b" fontSize={9} fontWeight={700} letterSpacing={1.5}>UPPER-DIVISION CS (33 UNITS)</text>

          {EDGES.map(([from, to], index) => <EdgeLine key={index} from={from} to={to} hi={isEdgeHi(from, to)} />)}
          {mainIds.map((id) => <MainNode key={id} id={id} course={courses[id]} hovered={hovered} setHovered={setHovered} connected={connected} {...editProps} />)}

          <line x1={20} y1={BOT_Y - 16} x2={900} y2={BOT_Y - 16} stroke="#1e293b" strokeWidth={1} strokeDasharray="6 4" />
          <text x={16} y={BOT_Y} fill={isElec ? "#f59e0b" : "#475569"} fontSize={11} fontWeight={700} letterSpacing={1} fontFamily="monospace">
            CS ELECTIVES - Choose 3 / 9 units
          </text>
          {ELECTIVES.map((item, index) => <ElecBox key={item.id} item={item} index={index} hovered={hovered} groupHi={isElec} setHovered={setHovered} status={statusOf(item.id)} {...editProps} />)}

          <text x={16} y={semY2 - 12} fill={isSem ? "#a78bfa" : "#475569"} fontSize={11} fontWeight={700} letterSpacing={1} fontFamily="monospace">
            SEMINAR / CAREER - 2 units
          </text>
          {SEMINARS.map((item, index) => <SemBox key={item.id} item={item} index={index} hovered={hovered} groupHi={isSem} setHovered={setHovered} status={statusOf(item.id)} {...editProps} />)}

          <text x={16} y={othY - 12} fill={isOther ? "#f472b6" : "#475569"} fontSize={11} fontWeight={700} letterSpacing={1} fontFamily="monospace">
            OTHER REQUIREMENTS
          </text>
          {OTHER_REQS.map((item, index) => {
            const pos = othPos(index);
            const isOn = hovered === item.id;
            const isDim = !editMode && hovered && !isOn && !isOther;
            const st = statusOf(item.id);
            return (
              <NodeWrap key={item.id} item={item} {...editProps}>
                <g
                  onMouseEnter={() => setHovered(item.id)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ cursor: "pointer" }}
                  opacity={isDim ? 0.15 : 1}
                >
                  <SelectRing x={pos[0]} y={pos[1]} w={NODE_W} h={NODE_H} on={selectedId === item.id} />
                  <rect x={pos[0] - 1} y={pos[1] - 1} width={NODE_W + 2} height={NODE_H + 2} rx={8} fill="#060d18" />
                  <rect x={pos[0]} y={pos[1]} width={NODE_W} height={NODE_H} rx={7} fill={st ? st.bg : isOn ? "#f472b622" : "#141a26"} stroke={st ? (isOn ? st.border : st.border + "88") : isOn ? "#f472b6" : isOther ? "#f472b688" : "#1e293b"} strokeWidth={isOn ? 2 : 1} />
                  {st && <circle cx={pos[0] + NODE_W - 8} cy={pos[1] + 8} r={5} fill={st.badge} opacity={0.85} />}
                  <text x={pos[0] + NODE_W / 2} y={pos[1] + 20} textAnchor="middle" fill={st ? st.text : isOn ? "#f9a8d4" : "#e2e8f0"} fontSize={12} fontWeight={700} fontFamily="monospace">{item.label}</text>
                  <text x={pos[0] + NODE_W / 2} y={pos[1] + 35} textAnchor="middle" fill={st ? st.text + "99" : "#94a3b8"} fontSize={8} fontFamily="system-ui, sans-serif">{item.name}</text>
                  <text x={pos[0] + NODE_W / 2} y={pos[1] + 49} textAnchor="middle" fill="#64748b" fontSize={7.5} fontFamily="system-ui, sans-serif">{item.units + " units"}</text>
                </g>
              </NodeWrap>
            );
          })}
        </svg>
      </div>

      {!editMode && (
        <div style={{ minHeight: 80, marginTop: 8 }}>
          {info && <InfoPanel info={info} />}
        </div>
      )}
    </div>
  );
}

function InfoPanel({ info }) {
  if (info.type === "main") {
    const status = STATUSES[info.status];
    return (
      <div style={infoPanelStyle}>
        <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
          <span style={{ background: status.badge, color: "#fff", fontSize: 8, fontWeight: 700, padding: "2px 6px", borderRadius: 4, textTransform: "uppercase" }}>{status.label}</span>
          <span style={{ color: status.border, fontWeight: 700, fontSize: 15, fontFamily: "monospace" }}>{info.label}</span>
          <span style={{ color: "#e2e8f0", fontSize: 12 }}>{info.name}</span>
          <span style={{ color: "#64748b", fontSize: 10, marginLeft: "auto" }}>{info.units} units</span>
        </div>
        {info.via && <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 3 }}>CRC Transfer: {info.via}</div>}
        {info.pre.length > 0 && <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>Prereqs: {info.pre.join(", ")}</div>}
        {info.unl.length > 0 && <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>Unlocks: {info.unl.join(", ")}</div>}
      </div>
    );
  }

  if (info.type === "elective") {
    return (
      <div style={infoPanelStyle}>
        <span style={{ background: "#f59e0b", color: "#000", fontSize: 8, fontWeight: 700, padding: "2px 6px", borderRadius: 4 }}>ELECTIVE</span>
        <span style={{ color: "#fbbf24", fontWeight: 700, fontSize: 15, fontFamily: "monospace", marginLeft: 8 }}>{info.label}</span>
        <span style={{ color: "#e2e8f0", fontSize: 12, marginLeft: 8 }}>{info.name}</span>
        {info.prereq && <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 3 }}>Prereqs: {info.prereq}</div>}
      </div>
    );
  }

  return (
    <div style={infoPanelStyle}>
      <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 14, fontFamily: "monospace" }}>{info.label}</span>
      <span style={{ color: "#94a3b8", fontSize: 12, marginLeft: 8 }}>{info.name}</span>
      {info.note && <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 3 }}>{info.note}</div>}
    </div>
  );
}

const infoPanelStyle = {
  background: "#0f172a",
  border: "1px solid #1e293b",
  borderRadius: 8,
  padding: "10px 16px",
  maxWidth: 620,
  margin: "0 auto",
};

function SourcesPanel() {
  const sources = [
    { label: "BS Computer Science catalog", href: BS_CS_CATALOG_URL },
    { label: "CSC course catalog", href: CSC_CATALOG_URL },
    { label: "ASSIST CRC to Sac State agreement", href: ASSIST_AGREEMENT_URL },
    { label: "Sac State class schedule", href: SCHEDULE_URL },
  ];

  return (
    <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "12px 14px", marginTop: 14 }}>
      <div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Sources</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {sources.map((source) => (
          <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer" style={{ color: "#93c5fd", fontSize: 11 }}>
            {source.label}
          </a>
        ))}
      </div>
    </div>
  );
}

function ResponsiveStyles() {
  return (
    <style>
      {`
        .edit-panel {
          position: fixed;
          right: 20px;
          bottom: 20px;
          width: 320px;
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          box-sizing: border-box;
          background: #0f172a;
          border: 1px solid #334155;
          border-radius: 10px;
          padding: 14px;
          box-shadow: 0 12px 40px #000a;
          z-index: 50;
        }

        @media (max-width: 700px) {
          .edit-panel {
            left: 8px !important;
            right: 8px !important;
            bottom: 8px !important;
            width: auto !important;
            max-height: 60vh !important;
          }

          .prereq-map-svg {
            min-width: 640px !important;
          }
        }

        @media (max-width: 480px) {
          .app-shell {
            padding-left: 4px !important;
            padding-right: 4px !important;
          }

          .tab-strip {
            justify-content: flex-start !important;
            overflow-x: auto;
            padding-bottom: 4px;
          }

          .tab-strip button {
            white-space: nowrap;
          }
        }
      `}
    </style>
  );
}

export default function App() {
  const [tab, setTab] = useState("map");
  const [session, setSession] = useState(null);
  const [progress, setProgress] = useState({});
  const [authMessage, setAuthMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [savingId, setSavingId] = useState(null);
  const courses = useMemo(() => mergeCourses(progress), [progress]);
  const editableItems = useMemo(() => mergeEditableItems(progress), [progress]);
  const lastUpdated = useMemo(() => getLastUpdated(progress), [progress]);

  useEffect(() => {
    if (!supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session && tab === "edit") setTab("map");
  }, [session, tab]);

  useEffect(() => {
    if (!supabase) return;

    supabase
      .from("course_progress")
      .select("course_id,status,note,updated_at")
      .then(({ data, error }) => {
        if (error) {
          setSaveMessage("Could not load saved progress. Run the latest supabase-schema.sql, then reload. " + error.message);
          return;
        }
        setProgress(Object.fromEntries((data || []).map((row) => [row.course_id, normalizeProgressRow(row)])));
      });
  }, []);

  async function login(email, password) {
    setAuthMessage("Signing in...");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthMessage(error ? error.message : "Signed in. Edit controls are enabled.");
  }

  async function logout() {
    await supabase.auth.signOut();
    setAuthMessage("Signed out.");
  }

  function restoreRow(courseId, previous) {
    setProgress((current) => {
      const next = { ...current };
      if (previous) next[courseId] = previous;
      else delete next[courseId];
      return next;
    });
  }

  function describeSaveError(error) {
    if (error.code === "23514") {
      return "the database doesn't accept this status yet. Run the status-constraint SQL from supabase-schema.sql in the Supabase SQL Editor, then try again.";
    }
    return error.message;
  }

  async function updateStatus(courseId, status) {
    const itemLabel = EDITABLE_DEFAULTS[courseId]?.label || courseId;
    const previous = progress[courseId];
    const updatedAt = new Date().toISOString();
    setProgress((current) => ({
      ...current,
      [courseId]: {
        status,
        note: current[courseId]?.note || "",
        updated_at: updatedAt,
      },
    }));
    setSavingId(courseId);
    setSaveMessage("Saving " + itemLabel + "...");

    if (!supabase || !session) {
      setSavingId(null);
      setSaveMessage("Local preview updated. Log in with Supabase to save changes.");
      return;
    }

    const { error } = await supabase
      .from("course_progress")
      .upsert({
        course_id: courseId,
        status,
        note: progress[courseId]?.note || "",
        updated_at: updatedAt,
      });

    setSavingId(null);
    if (error) restoreRow(courseId, previous);
    setSaveMessage(error ? "Save failed for " + itemLabel + ": " + describeSaveError(error) : "Saved " + itemLabel + ".");
  }

  async function updateNote(courseId, note) {
    const itemLabel = EDITABLE_DEFAULTS[courseId]?.label || courseId;
    const currentStatus = progress[courseId]?.status || EDITABLE_DEFAULTS[courseId]?.status || "todo";
    const updatedAt = new Date().toISOString();
    const previous = progress[courseId];

    setProgress((current) => ({
      ...current,
      [courseId]: {
        status: current[courseId]?.status || currentStatus,
        note,
        updated_at: updatedAt,
      },
    }));
    setSavingId(courseId);
    setSaveMessage("Saving note for " + itemLabel + "...");

    if (!supabase || !session) {
      setSavingId(null);
      setSaveMessage("Local preview updated. Log in with Supabase to save changes.");
      return;
    }

    const { error } = await supabase
      .from("course_progress")
      .upsert({
        course_id: courseId,
        status: currentStatus,
        note,
        updated_at: updatedAt,
      });

    setSavingId(null);
    if (error) restoreRow(courseId, previous);
    setSaveMessage(error ? "Save failed for " + itemLabel + ": " + describeSaveError(error) : "Saved note for " + itemLabel + ".");
  }

  async function resetCourse(courseId) {
    const itemLabel = EDITABLE_DEFAULTS[courseId]?.label || courseId;
    const previous = progress[courseId];
    setSavingId(courseId);
    setProgress((current) => {
      const next = { ...current };
      delete next[courseId];
      return next;
    });
    setSaveMessage("Resetting " + itemLabel + "...");

    if (!supabase || !session) {
      setSavingId(null);
      setSaveMessage("Local preview reset. Log in with Supabase to save changes.");
      return;
    }

    const { error } = await supabase.from("course_progress").delete().eq("course_id", courseId);
    setSavingId(null);
    if (error) restoreRow(courseId, previous);
    setSaveMessage(error ? "Reset failed for " + itemLabel + ": " + describeSaveError(error) : "Reset " + itemLabel + " to defaults.");
  }

  async function resetAll() {
    const confirmed = window.confirm("Reset all saved progress and notes back to the default roadmap?");
    if (!confirmed) return;

    const previousAll = progress;
    setSavingId("all");
    setProgress({});
    setSaveMessage("Resetting all progress...");

    if (!supabase || !session) {
      setSavingId(null);
      setSaveMessage("Local preview reset. Log in with Supabase to save changes.");
      return;
    }

    const { error } = await supabase.from("course_progress").delete().neq("course_id", "__never__");
    setSavingId(null);
    if (error) setProgress(previousAll);
    setSaveMessage(error ? "Reset failed: " + describeSaveError(error) : "Reset all progress to defaults.");
  }

  return (
    <div className="app-shell" style={{ background: "#060d18", minHeight: "100vh", padding: "16px 8px", fontFamily: "system-ui, sans-serif" }}>
      <ResponsiveStyles />
      <div style={{ maxWidth: 940, margin: "0 auto" }}>
        <h1 style={{ color: "#e2e8f0", fontSize: 17, fontWeight: 800, textAlign: "center", margin: "0 0 4px", fontFamily: "monospace", letterSpacing: 0.5 }}>
          SAC STATE - BS COMPUTER SCIENCE
        </h1>
        <p style={{ color: "#475569", fontSize: 10, textAlign: "center", margin: "0 0 12px" }}>
          2026-2027 Catalog - Transfer from CRC - 120 total units for degree
        </p>

        <AdminPanel session={session} authMessage={authMessage} saveMessage={saveMessage} onLogin={login} onLogout={logout} />
        <ProgressSummary courses={courses} lastUpdated={lastUpdated} />

        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 12, flexWrap: "wrap" }}>
          {Object.entries(STATUSES).map(([key, status]) => (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: status.badge }} />
              <span style={{ color: "#94a3b8", fontSize: 10 }}>{status.label}</span>
            </div>
          ))}
        </div>

        <div className="tab-strip" style={{ display: "flex", gap: 4, marginBottom: 14, justifyContent: "center" }}>
          <button onClick={() => setTab("map")} style={tabButtonStyle(tab === "map")}>Prerequisite Map</button>
          <button onClick={() => setTab("roadmap")} style={tabButtonStyle(tab === "roadmap")}>Semester Roadmap</button>
          {session && <button onClick={() => setTab("edit")} style={tabButtonStyle(tab === "edit")}>Edit Progress</button>}
        </div>

        {tab === "map" && <PrereqTab courses={courses} />}
        {tab === "roadmap" && <RoadmapTab courses={courses} />}
        {tab === "edit" && session && (
          <EditProgressTab
            courses={courses}
            items={editableItems}
            saveMessage={saveMessage}
            savingId={savingId}
            onStatusChange={updateStatus}
            onNoteChange={updateNote}
            onResetCourse={resetCourse}
            onResetAll={resetAll}
          />
        )}

        <SourcesPanel />
        <p style={{ color: "#64748b", fontSize: 10, textAlign: "center", marginTop: 12, lineHeight: 1.6 }}>
          Unofficial planning tool. Verify requirements with the Sac State catalog, ASSIST, and an academic advisor.
        </p>
      </div>
    </div>
  );
}

function tabButtonStyle(active) {
  return {
    background: active ? "#1e293b" : "transparent",
    color: active ? "#e2e8f0" : "#64748b",
    border: active ? "1px solid #334155" : "1px solid transparent",
    borderRadius: 6,
    padding: "8px 20px",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "monospace",
    transition: "all 0.2s",
  };
}
