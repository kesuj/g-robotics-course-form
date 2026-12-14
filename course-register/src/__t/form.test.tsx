import { expect, jest, test } from "@jest/globals";
import React from "react";
import { createRoot } from "react-dom/client";
import { act, Simulate } from "react-dom/test-utils";
import App from "../App";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const q = (c: HTMLElement, n: string) => c.querySelector(`[name="${n}"]`) as HTMLInputElement;
const type = (c: HTMLElement, n: string, value: string) => act(() => { const el = q(c, n); el.value = value; Simulate.change(el); });
const submit = async (c: HTMLElement) => { await act(async () => { Simulate.submit(c.querySelector("form")!); }); };

test("validates, asks for a guardian under 18, and sends every field", async () => {
  const calls: any[] = [];
  (globalThis as any).fetch = (url: string, init: any) => { calls.push({ url, init }); return Promise.resolve({}); };
  window.scrollTo = () => {};
  const c = document.createElement("div"); document.body.appendChild(c);
  act(() => { createRoot(c).render(<App />); });

  expect(q(c, "courseId").value).toBe("3d-printing");       // single course is preselected
  await submit(c);
  expect(calls.length).toBe(0);
  expect(c.textContent).toContain("Enter your full name.");
  expect(c.textContent).toContain("Enter your age.");
  expect(c.textContent).toContain("Enter a phone number");

  type(c, "name", "Asha Tamang"); type(c, "phone", "9812345678"); type(c, "age", "5");
  expect(c.textContent).toContain("Age must be between 8 and 70.");
  type(c, "age", "15");
  expect(q(c, "guardianName")).not.toBeNull();
  await submit(c);
  expect(calls.length).toBe(0);
  expect(c.textContent).toContain("Enter a parent or guardian's name.");
  type(c, "guardianName", "Mina Tamang"); type(c, "guardianPhone", "abc");
  expect(c.textContent).toContain("Enter a valid phone number.");
  type(c, "guardianPhone", "9800000000"); type(c, "email", "bad@");
  expect(c.textContent).toContain("does not look right");
  type(c, "email", "");
  await submit(c);

  expect(calls.length).toBe(1);
  const sent = new URLSearchParams(calls[0].init.body);
  expect(sent.get("name")).toBe("Asha Tamang");
  expect(sent.get("age")).toBe("15");
  expect(sent.get("phone")).toBe("9812345678");
  expect(sent.get("course")).toBe("3D Printing Training");
  expect(sent.get("status")).toBe("Registration");
  expect(sent.get("guardianName")).toBe("Mina Tamang");
  expect(c.textContent).toContain("Registration sent");
  expect(c.textContent).toContain("9812345678");
});

test("adult needs no guardian; other course asks which; honeypot sends nothing; failure shows an alert", async () => {
  const calls: any[] = []; let fail = true;
  (globalThis as any).fetch = (url: string, init: any) => { calls.push(init); return fail ? Promise.reject(new Error("offline")) : Promise.resolve({}); };
  jest.spyOn(console, "error").mockImplementation(() => {});
  const c = document.createElement("div"); document.body.appendChild(c);
  act(() => { createRoot(c).render(<App />); });
  type(c, "name", "Ram Shrestha"); type(c, "age", "22"); type(c, "phone", "+977 98-1234 5678");
  expect(q(c, "guardianName")).toBeNull();
  type(c, "courseId", "other");
  await submit(c);
  expect(c.textContent).toContain("Tell us which course you want.");
  type(c, "otherCourse", "Drone building");
  await submit(c);
  expect(calls.length).toBe(1);
  expect(c.textContent).toContain("We could not send your registration.");
  fail = false;
  await submit(c);
  const sent = new URLSearchParams(calls[1].body);
  expect(sent.get("course")).toBe("Other: Drone building");
  expect(sent.get("status")).toBe("Notify me");
  expect(sent.get("guardianName")).toBe("");
  expect(c.textContent).toContain("Registration sent");

  const d = document.createElement("div"); document.body.appendChild(d);
  act(() => { createRoot(d).render(<App />); });
  type(d, "name", "Bot Bot"); type(d, "age", "30"); type(d, "phone", "9811111111"); type(d, "website", "http://spam");
  await submit(d);
  expect(calls.length).toBe(2);
});
