// Everything that changes from course to course lives in this file.
// To open registration for a new course, add one entry to COURSES. Nothing else needs editing.
// A link like https://your-site/?course=3d-printing opens the form with that course already chosen.

export const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbygxWfpbJ4FlnvlYrH5CK7q_ZiQE5c5Uz-nbUX21aV7i1YU5j7dS5jvpLRcfBrEeod5-g/exec";

export const ORG = {
  name: "G.Robotics",
  tagline: "Engineering the Future",
  website: "https://gnepal.org",
  instagram: "https://www.instagram.com/grobotics071/",
  email: "info@gnepal.org",
};

export type Course = {
  id: string; // used in links: ?course=<id>
  title: string;
  summary: string;
  duration?: string;
  fee?: string; // shown only when set, e.g. "Rs. 4,000"
  starts?: string; // shown only when set, e.g. "Starts 5 January"
  learn?: string[];
  takeHome?: string[];
  minAge?: number; // overrides AGE.min for this course
  open: boolean; // false = "notify me when it opens"
};

export const COURSES: Course[] = [
  {
    id: "3d-printing",
    title: "3D Printing Training",
    summary: "Design your own part, print it yourself and take it home.",
    duration: "6 days",
    learn: ["Designing in Tinkercad", "Slicing and running the printer", "Introduction to AutoCAD"],
    takeHome: ["Your printed name keychain", "One printed project you designed", "G.Robotics certificate"],
    open: true,
  },
  // Example of a course that is not open yet. Remove the comment marks and edit to use it.
  // {
  //   id: "drone-basics",
  //   title: "Drone Basics",
  //   summary: "How drones fly, and how to build and tune one.",
  //   open: false,
  // },
];

// Shown as the last choice, for people who want a course that is not listed yet.
export const OTHER_COURSE = { id: "other", title: "Another course (tell us which)" };

export const AGE = { min: 8, max: 70, guardianBelow: 18 };

export const TIME_PREFERENCES = ["Morning", "Daytime", "Evening", "Any time"];

export const EDUCATION_LEVELS = ["School (up to class 10)", "+2 or A-levels", "Bachelor", "Master or above", "Working or other"];
