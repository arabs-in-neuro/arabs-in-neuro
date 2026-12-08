import assert from "node:assert/strict";
import test from "node:test";
import { buildMemberMap } from "./member-directory-map.mjs";
import { projectMembers } from "./sync-member-directory.mjs";

const columns = [
  "Email Address",
  "Full Name",
  "Would you like your email to appear publicly on your profile?",
  "Pronouns (optional)",
  "Position / Career Level",
  "Institution / Organizational Affiliation",
  "Field(s) of Neuroscience",
  "Research Interests / Topic Keywords (up to 5)",
  "Current Location of Residence",
  "Profile Bio: Please write a short bio (up to 100 words) for your AiN Member Profile.",
  "Profile Headshot / Picture",
  "Website (optional)",
  "Can others contact you for the following?",
  "Options",
];

function response(name, email, location, options = "") {
  return [email, name, "Yes", "", "Postdoc", "", "", "", location, "", "", "", "", options];
}

test("both keyword column titles preserve comma-separated research interests", () => {
  const oldTitle = "Research Interests / Topic Keywords (up to 5)";
  const newTitle = 'Research Interests / Topic Keywords (up to 5, separated by commas ",")';
  const renamed = columns.map((title) => title === oldTitle ? newTitle : title);
  const row = response("Listed", "listed@example.org", "");
  row[columns.indexOf(oldTitle)] = "Memory, Learning";
  for (const header of [columns, renamed]) {
    const [{ member }] = projectMembers([header, row]);
    assert.deepEqual(member.keywords, ["Memory", "Learning"]);
  }
  assert.throws(() => projectMembers([[...columns, newTitle], row]), /Missing or duplicate directory column: Research Interests/);
});

test("either opt-out excludes the profile, photos and location, including duplicate responses", () => {
  const rows = [
    response("Listed", "listed@example.org", "Cairo, Egypt"),
    response("Older duplicate", "HIDDEN@example.org", "Paris"),
    response("Opted out", "hidden@example.org", "London", "Do not show me in the public member database"),
    response("Removal requested", "remove@example.org", "Riyadh", "I would like to be removed from the database completely (for those editing the form)"),
    response("Both choices", "both@example.org", "Boston", "Do not show me in the public member database, I would like to be removed from the database completely (for those editing the form)"),
  ];
  rows.slice(1).forEach((row) => { row[10] = "https://drive.google.com/open?id=withheld"; });
  const entries = projectMembers([columns, ...rows]);
  assert.deepEqual(entries.map(({ member }) => member.name), ["Listed"]);
  assert.equal(entries[0].member.location, undefined);
  assert.equal(entries[0].headshot, "");
  assert.deepEqual(buildMemberMap(entries.map(({ location }) => location)), {
    total: 1, pins: [{ name: "Cairo, Egypt", lat: 30.06, lon: 31.25, count: 1 }],
  });
});

test("missing Options fails the sync before a public snapshot can be created", () => {
  assert.throws(() => projectMembers([columns.slice(0, -1)]), /Missing or duplicate directory column: Options/);
});

test("only the three public contact choices appear in a profile", () => {
  const row = response("Listed", "listed@example.org", "");
  row[12] = "Yes, for speaking engagements; Mentorship, Yes - FOR recruitment opportunities, For career advice, Career advice, Other";
  const [{ member }] = projectMembers([columns, row]);
  assert.deepEqual(member.availableTo, ["speaking engagements", "recruitment opportunities", "career advice"]);
});

test("residence counts include unmatchable entries and aggregate matching cities", () => {
  const map = buildMemberMap(["Cairo Egypt", "القاهرة، مصر", "London, Ontario", "Unrecognized street address", ""]);
  assert.equal(map.total, 5);
  assert.deepEqual(map.pins.map(({ name, count }) => [name, count]), [["Cairo, Egypt", 2], ["London, Canada", 1]]);
  assert(!JSON.stringify(map).includes("Unrecognized street address"));
});
