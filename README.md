# Library Management System (Prototype)

A responsive web prototype for a college library. The librarian manages the book catalogue and issues or returns books. Students can search the catalogue and view their own loans and fines.

> **Prototype notice:** front-end only. There is no backend or database. All data is stored in the browser's `localStorage` on one device.

## Features
- Role-based access: **Librarian** and **Student**
- Catalogue search by title, author or ID
- Librarian can add new books with the number of copies
- Issue a book to a student for 14 days (copies update automatically)
- Return a book; the fine is calculated and stored
- Automatic overdue detection and fine: Rs. 5 per day after the due date
- Dashboard with statistics and overdue alerts
- Responsive layout for phone, tablet and desktop

## Tech
HTML, CSS, JavaScript, **React 18** (via CDN) with `htm` templates. No build step.

## Run locally
1. Open the folder in VS Code and start **Live Server** on `index.html`, or double-click `index.html`.
2. An internet connection is needed to load React from the CDN.

## Demo accounts
| Role | Username | Password |
|---|---|---|
| Librarian | `librarian` | `lib123` |
| Student | `student` | `stu123` |
| Student | `meena` | `stu456` |

## Suggested demo flow
Login as the librarian, add a book, issue it to `student`, then login as `student` and check **My Loans** and the dashboard. The loan `L002` is pre-seeded as overdue so the fine feature can be shown immediately.

## Future work
Spring Boot + MySQL backend with REST APIs, JWT authentication, and email reminders for due dates.
