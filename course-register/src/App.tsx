import React, { useMemo, useRef, useState } from "react";
import "./styles.css";
import { AGE, COURSES, Course, EDUCATION_LEVELS, ORG, OTHER_COURSE, SCRIPT_URL, TIME_PREFERENCES } from "./config";

type Values = {
  name: string;
  age: string;
  phone: string;
  email: string;
  courseId: string;
  otherCourse: string;
  time: string;
  education: string;
  school: string;
  guardianName: string;
  guardianPhone: string;
  message: string;
  website: string; // honeypot: real people never see or fill this
};

type Errors = Partial<Record<keyof Values, string>>;

const params = new URLSearchParams(window.location.search);

function initialCourseId(): string {
  const wanted = params.get("course");
  if (wanted && (COURSES.some((c) => c.id === wanted) || wanted === OTHER_COURSE.id)) return wanted;
  return COURSES.length === 1 ? COURSES[0].id : "";
}

const EMPTY: Values = {
  name: "", age: "", phone: "", email: "", courseId: initialCourseId(), otherCourse: "", time: "", education: "",
  school: "", guardianName: "", guardianPhone: "", message: "", website: "",
};

const digits = (s: string) => s.replace(/\D/g, "");
const validPhone = (s: string) => /^\+?[\d\s-]+$/.test(s.trim()) && digits(s).length >= 7 && digits(s).length <= 15;

function validate(v: Values, course: Course | undefined): Errors {
  const e: Errors = {};
  const age = Number(v.age);
  const minAge = course?.minAge ?? AGE.min;
  if (v.name.trim().length < 3) e.name = "Enter your full name.";
  if (!v.age.trim()) e.age = "Enter your age.";
  else if (!Number.isInteger(age) || age < minAge || age > AGE.max) e.age = `Age must be between ${minAge} and ${AGE.max}.`;
  if (!v.phone.trim()) e.phone = "Enter a phone number we can reach you on.";
  else if (!validPhone(v.phone)) e.phone = "Enter a valid phone number, for example 98XXXXXXXX.";
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "This email address does not look right.";
  if (!v.courseId) e.courseId = "Choose a course.";
  if (v.courseId === OTHER_COURSE.id && v.otherCourse.trim().length < 2) e.otherCourse = "Tell us which course you want.";
  if (v.age.trim() && !e.age && age < AGE.guardianBelow) {
    if (v.guardianName.trim().length < 3) e.guardianName = "Enter a parent or guardian's name.";
    if (!v.guardianPhone.trim()) e.guardianPhone = "Enter a parent or guardian's phone number.";
    else if (!validPhone(v.guardianPhone)) e.guardianPhone = "Enter a valid phone number.";
  }
  return e;
}

const ORDER: (keyof Values)[] = ["name", "age", "phone", "email", "courseId", "otherCourse", "guardianName", "guardianPhone"];

function Tick() {
  return (
    <svg className="tick" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function RegistrationForm() {
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "failed">("idle");
  const formRef = useRef<HTMLFormElement>(null);

  const course = useMemo(() => COURSES.find((c) => c.id === v.courseId), [v.courseId]);
  const isOther = v.courseId === OTHER_COURSE.id;
  const ageNum = Number(v.age);
  const needsGuardian = v.age.trim() !== "" && Number.isInteger(ageNum) && ageNum > 0 && ageNum < AGE.guardianBelow;
  const sending = state === "sending";
  const courseTitle = isOther ? `Other: ${v.otherCourse.trim()}` : course?.title ?? "";

  function set<K extends keyof Values>(key: K, value: string) {
    const next = { ...v, [key]: value };
    setV(next);
    if (touched) setErrors(validate(next, COURSES.find((c) => c.id === next.courseId)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    const found = validate(v, course);
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (v.website) { setState("done"); return; } // a bot filled the hidden field: show success, send nothing

    setState("sending");
    try {
      const body = new URLSearchParams({
        name: v.name.trim(),
        age: v.age.trim(),
        phone: v.phone.trim(),
        email: v.email.trim(),
        course: courseTitle,
        courseId: v.courseId,
        status: isOther || (course && !course.open) ? "Notify me" : "Registration",
        time: v.time,
        education: v.education,
        school: v.school.trim(),
        guardianName: needsGuardian ? v.guardianName.trim() : "",
        guardianPhone: needsGuardian ? v.guardianPhone.trim() : "",
        message: v.message.trim(),
        source: params.get("src") || params.get("utm_source") || "",
      });
      // The sheet script sends no CORS headers, so its reply cannot be read here; a network failure still throws.
      await fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      setState("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Registration failed to send:", err);
      setState("failed");
    }
  }

  function registerAnother() {
    setV({ ...EMPTY, courseId: v.courseId });
    setErrors({});
    setTouched(false);
    setState("idle");
  }

  const field = (key: keyof Values) => ({
    id: key,
    name: key,
    value: v[key],
    disabled: sending,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(key, e.target.value),
  });
  const err = (key: keyof Values) => (errors[key] ? <p className="error" id={`${key}-error`}>{errors[key]}</p> : null);

  return (
    <div className="page">
      <aside className="panel">
        <div className="brand">
          <img src={`${process.env.PUBLIC_URL}/logo.png`} alt="" width="52" height="52" />
          <div>
            <div className="brand-name">{ORG.name}</div>
            <div className="brand-tag">{ORG.tagline}</div>
          </div>
        </div>

        <h1>Register for a course</h1>

        <div className="course-facts" aria-live="polite">
          {course ? (
            <>
              <h2>{course.title}</h2>
              <p className="summary">{course.summary}</p>
              {(course.duration || course.starts || course.fee) && (
                <dl className="facts">
                  {course.duration && (<div><dt>Duration</dt><dd>{course.duration}</dd></div>)}
                  {course.starts && (<div><dt>Starts</dt><dd>{course.starts}</dd></div>)}
                  {course.fee && (<div><dt>Fee</dt><dd>{course.fee}</dd></div>)}
                </dl>
              )}
              {course.learn && (<><h3>You will learn</h3><ul>{course.learn.map((x) => (<li key={x}><Tick />{x}</li>))}</ul></>)}
              {course.takeHome && (<><h3>You take home</h3><ul>{course.takeHome.map((x) => (<li key={x}><Tick />{x}</li>))}</ul></>)}
              {!course.open && <p className="note">Registration is not open yet. Leave your details and we will tell you when it opens.</p>}
            </>
          ) : (
            <p className="summary">
              {isOther
                ? "Tell us which course you want. We use these requests to decide what to run next."
                : "Choose a course in the form to see what it covers."}
            </p>
          )}
        </div>

        <div className="contact">
          <a href={`mailto:${ORG.email}`}>{ORG.email}</a>
          <a href={ORG.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={ORG.website} target="_blank" rel="noopener noreferrer">Website</a>
        </div>
      </aside>

      <main className="main">
        {state === "done" ? (
          <section className="done" role="status">
            <div className="done-mark"><Tick /></div>
            <h2>Registration sent</h2>
            <p>
              Thank you, {v.name.trim().split(" ")[0]}. We will contact you on <strong>{v.phone.trim()}</strong> about{" "}
              <strong>{isOther ? v.otherCourse.trim() : course?.title}</strong>.
            </p>
            <button type="button" className="btn btn-quiet" onClick={registerAnother}>Register another person</button>
          </section>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <fieldset>
              <legend>About you</legend>
              <div className="row keep">
                <div className="f grow">
                  <label htmlFor="name">Full name</label>
                  <input type="text" autoComplete="name" {...field("name")} />
                  {err("name")}
                </div>
                <div className="f age">
                  <label htmlFor="age">Age</label>
                  <input type="number" inputMode="numeric" min={AGE.min} max={AGE.max} {...field("age")} />
                  {err("age")}
                </div>
              </div>
              <div className="row">
                <div className="f grow">
                  <label htmlFor="phone">Phone number</label>
                  <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" {...field("phone")} />
                  {err("phone")}
                </div>
                <div className="f grow">
                  <label htmlFor="email">Email <span className="opt">optional</span></label>
                  <input type="email" autoComplete="email" {...field("email")} />
                  {err("email")}
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend>Course</legend>
              <div className="row">
                <div className="f grow">
                  <label htmlFor="courseId">Which course?</label>
                  <select {...field("courseId")}>
                    <option value="" disabled>Choose a course</option>
                    {COURSES.map((c) => (<option key={c.id} value={c.id}>{c.title}{c.open ? "" : " (opening soon)"}</option>))}
                    <option value={OTHER_COURSE.id}>{OTHER_COURSE.title}</option>
                  </select>
                  {err("courseId")}
                </div>
                <div className="f grow">
                  <label htmlFor="time">Preferred time <span className="opt">optional</span></label>
                  <select {...field("time")}>
                    <option value="">No preference</option>
                    {TIME_PREFERENCES.map((t) => (<option key={t} value={t}>{t}</option>))}
                  </select>
                </div>
              </div>
              {isOther && (
                <div className="f">
                  <label htmlFor="otherCourse">Course you are looking for</label>
                  <input type="text" placeholder="For example: drone building, Arduino, AI basics" {...field("otherCourse")} />
                  {err("otherCourse")}
                </div>
              )}
              <div className="row">
                <div className="f grow">
                  <label htmlFor="education">Education <span className="opt">optional</span></label>
                  <select {...field("education")}>
                    <option value="">Choose one</option>
                    {EDUCATION_LEVELS.map((t) => (<option key={t} value={t}>{t}</option>))}
                  </select>
                </div>
                <div className="f grow">
                  <label htmlFor="school">School or college <span className="opt">optional</span></label>
                  <input type="text" autoComplete="organization" {...field("school")} />
                </div>
              </div>
            </fieldset>

            {needsGuardian && (
              <fieldset>
                <legend>Parent or guardian</legend>
                <p className="hint">Needed because the student is under {AGE.guardianBelow}.</p>
                <div className="row">
                  <div className="f grow">
                    <label htmlFor="guardianName">Guardian's name</label>
                    <input type="text" {...field("guardianName")} />
                    {err("guardianName")}
                  </div>
                  <div className="f grow">
                    <label htmlFor="guardianPhone">Guardian's phone number</label>
                    <input type="tel" inputMode="tel" placeholder="98XXXXXXXX" {...field("guardianPhone")} />
                    {err("guardianPhone")}
                  </div>
                </div>
              </fieldset>
            )}

            <div className="f">
              <label htmlFor="message">Anything we should know? <span className="opt">optional</span></label>
              <textarea rows={3} {...field("message")} />
            </div>

            <div className="hp" aria-hidden="true">
              <label htmlFor="website">Leave this empty</label>
              <input type="text" tabIndex={-1} autoComplete="off" id="website" name="website" value={v.website} onChange={(e) => set("website", e.target.value)} />
            </div>

            {state === "failed" && (
              <p className="alert" role="alert">
                We could not send your registration. Check your internet connection and try again, or email {ORG.email}.
              </p>
            )}

            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? (<><span className="spinner" />Sending</>) : isOther || (course && !course.open) ? "Send request" : "Register"}
            </button>
            <p className="privacy">We use these details only to contact you about {ORG.name} courses.</p>
          </form>
        )}
      </main>
    </div>
  );
}
