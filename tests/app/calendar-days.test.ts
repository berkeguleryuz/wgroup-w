import assert from "node:assert/strict";
import test from "node:test";

import {
  addDays,
  addMonths,
  localDay,
  monthGrid,
} from "../../lib/calendar-days";

test("moves days across months, years, leap days and clock changes", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-03-01", -1), "2028-02-29");
  assert.equal(addDays("2027-03-28", 1), "2027-03-29");
});

test("keeps the day when changing month, up to that month's last day", () => {
  assert.equal(addMonths("2027-07-02", 1), "2027-08-02");
  assert.equal(addMonths("2027-01-31", 1), "2027-02-28");
  assert.equal(addMonths("2027-01-15", -1), "2026-12-15");
  assert.equal(addMonths("2028-02-29", 12), "2029-02-28");
});

test("lays a month out in six weeks starting on Monday", () => {
  const july = monthGrid("2027-07-02");
  assert.equal(july.length, 42);
  assert.equal(july[0], "2027-06-28");
  assert.equal(july[3], "2027-07-01");
  // A month that starts on a Monday has no days before it.
  assert.equal(monthGrid("2027-02-14")[0], "2027-02-01");
  // A month that starts on a Sunday has six.
  assert.equal(monthGrid("2027-08-10")[6], "2027-08-01");
});

test("takes today from the local calendar, not from UTC", () => {
  assert.equal(localDay(new Date(2026, 11, 22, 0, 30)), "2026-12-22");
  assert.equal(localDay(new Date(2026, 11, 22, 23, 30)), "2026-12-22");
});
