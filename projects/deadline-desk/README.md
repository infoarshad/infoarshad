# Deadline Desk

A private, dependency-free study workload planner for students juggling multiple assignments. It catches cases where each individual task seems feasible but the combined workload exceeds available study time.

## Use
1. Download this directory and open `index.html` in a modern browser.
2. Set available study hours per day.
3. Add a task with deadline, remaining effort and importance.
4. Work through the ordered list, mark tasks complete, filter, or export the plan as plain text.

Load the example to see a combined workload conflict. It requires no account, backend, APIs or installation.

## How it works
- Overdue work is first, then earlier due dates; importance and workload pressure break ties.
- Capacity check accumulates remaining effort in deadline order and compares it with available hours through each deadline.
- Overdue work consumes remaining capacity; completed work is excluded. Dates are compared by whole calendar days to avoid timezone/DST arithmetic bugs.
- LocalStorage persistence is optional depending on browser settings; no network calls.
- Capacity is an estimate assuming equal daily hours, including weekends, and due dates at end of day. No calendar integration, notifications, task editing (remove and re-add), or exact scheduling.
- Up to 200 tasks; estimates 0.25–500 hours, capacity 0.5–24 hours/day.

## Test
`node test.js` uses Node built-in assertions; covers date validity, priority ordering, cumulative conflicts, task completion and invalid input.

## Files
`core.js`: pure planner; `app.js`: form handling, persistence and export; `index.html` and `styles.css`: responsive local UI; `test.js`: assertions.

AI-assisted development by Arshad (@infoarshad). Original educational portfolio prototype, MIT license.
