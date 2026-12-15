<<<<<<< Updated upstream
Sweety
=======
# Sweety
>>>>>>> Stashed changes

Sweety is a small blood glucose tracker I built for the assignment. You sign up, log up to four readings a day (morning fasting, after breakfast, after lunch, after dinner), and look at daily, month-to-date and previous-month reports.

I also did two of the bonus tasks: pagination on the readings list, and a line chart of the month.
<<<<<<< Updated upstream
=======


## What it's built with

- Next.js 15 (App Router) and React, for both the pages and the API
- PostgreSQL, using the `pg` package directly (no ORM)
- bcrypt for passwords, JWT for the login session
- Recharts for the chart
- Jest for tests

One thing to know up front: the assignment mentions an Express API, but I used Next.js API routes (`src/app/api`) instead. They run on Node.js and do the same job, and it meant one project and one `npm run dev` instead of two servers. More on this in the notes at the bottom.

## Getting it running

You need Node 18+ and PostgreSQL installed.

**1. Install packages**

```bash
cd sweety
npm install
```

**2. Create two databases**

I used pgAdmin, but `createdb` works too. Make one called `sweety` and one called `sweety_test` (the tests use the second so they never touch real data).

**3. Create the tables**

Run `schema.sql` against both databases.


psql -U postgres -d sweety -f schema.sql
psql -U postgres -d sweety_test -f schema.sql


No `psql` on your machine? Open the Query Tool in pgAdmin on each database, paste the contents of `schema.sql` and run it.

**4. Set up the environment file**

Copy `.env.example` to `.env` and fill it in:

```
DATABASE_URL=postgres://postgres:yourpassword@localhost:5432/sweety
JWT_SECRET=some_long_random_string
```

If your database password has an `@` in it, write it as `%40` in the URL, otherwise the connection breaks. This one cost me some time.

**5. Start the app**
>>>>>>> Stashed changes


What it's built with
Next.js 15 (App Router) and React, for both the pages and the API
PostgreSQL, using the pg package directly (no ORM)
bcrypt for passwords, JWT for the login session
Recharts for the chart
Jest for tests

One thing to know up front: the assignment mentions an Express API, but I used Next.js API routes (src/app/api) instead. They run on Node.js and do the same job, and it meant one project and one npm run dev instead of two servers. More on this in the notes at the bottom.

Getting it running

You need Node 18+ and PostgreSQL installed.

1. Install packages

bash
cd sweety
npm install

2. Create two databases

I used pgAdmin, but createdb works too. Make one called sweety and one called sweety_test (the tests use the second so they never touch real data).

3. Create the tables

Run schema.sql against both databases.

bash
psql -U postgres -d sweety -f schema.sql
psql -U postgres -d sweety_test -f schema.sql

No psql on your machine? Open the Query Tool in pgAdmin on each database, paste the contents of schema.sql and run it.

4. Set up the environment file


DATABASE_URL=postgres://postgres:Bhanuraj%402082@localhost:5432/sweety
DATABASE_URL_TEST=postgres://postgres:Bhanuraj%402082@localhost:5432/sweety_test
JWT_SECRET=sweety_long_random_secret_2026_xyz

If your database password has an @ in it, write it as %40 in the URL, otherwise the connection breaks. This one cost me some time.

5. Start the app

bash
npm run dev
<<<<<<< Updated upstream

Then open http://localhost:3000.

Demo data
bash
npm run seed

This creates a demo user with a couple of months of sample readings:

Email: demo@sweety.com
Password: Demo@1234

It deletes and recreates that one user each time, so you can run it again whenever you like.

Running the tests
bash
npm test

The tests run against sweety_test. They cover the reading validation rules (missing value, out-of-range value, future date, duplicate slot), the report numbers, and that the API refuses requests without a login.

How it's organised
src/
  app/
    page.jsx, login/, register/, dashboard/    the pages
    api/
      register, login, logout, me              auth
      readings, readings/[id]                  add, list, edit, delete
      reports                                  daily / month-to-date / previous month
      chart                                    data for the line chart
  components/                                  Header, Footer, Login, Register, Dashboard,
                                               ReadingsChart, ReadingsHistory
  lib/
    db.js                                      Postgres connection
    auth.js                                    JWT + cookie helpers
    readings.js                                slots and validation (used by browser and server)
    readingRules.js                            rules that need the database
    validators.js                              register / login validation

The reading rules live in lib/readings.js and are used by both the form and the API, so the messages are the same in both places. The server always re-checks everything, since the browser check is only there for quick feedback.

API

All routes except register and login need you to be logged in.

Method	Route	What it does
POST	/api/register	Create an account
POST	/api/login	Log in
POST	/api/logout	Log out
GET	/api/me	Who is logged in
GET	/api/readings?page=1&limit=20	Your readings, newest first. Returns { data, page, limit, total, totalPages }. Limit is capped at 100.
POST	/api/readings	Add a reading (date, slot, value)
PUT	/api/readings/:id	Edit a reading
DELETE	/api/readings/:id	Delete a reading
GET	/api/reports?date=YYYY-MM-DD	The three reports for that date
GET	/api/chart?month=YYYY-MM	Readings grouped by day, for the chart

Every query that touches readings has user_id = <the logged in user> in it, which is how people only ever see their own data.

Validation rules
Rule	Message
Value missing	Please enter a glucose value.
Not a whole number from 40 to 600	Value must be between 40 and 600 mg/dl.
Same slot twice on one date	You already have an After lunch reading for this date.
Fifth reading on one date	You can add only 4 readings per day.
Date in the future	Date cannot be in the future.

The database has its own UNIQUE and CHECK constraints as well, as a backup in case something slips past the API.

For accounts: name 2 to 100 letters, a valid email, and a password of 8+ characters with at least one letter and one number.

Reports

Each one shows highest, lowest, average (one decimal) and the number of readings. With no readings you get an empty message instead of zeros.

Report	Range (selected date 15 Oct 2026)
Daily	15 Oct 2026
Month to date	1 Oct to 15 Oct 2026
Previous month	1 Sep to 30 Sep 2026

The daily report also lists each reading with its slot, and you can edit or delete from there.


Assumptions I made

Because there are exactly four slots and only one reading per slot, a fifth reading can never be added. When a day is full, the "4 readings per day" message shows up before the duplicate-slot one. I kept both rules because the assignment lists both.
"Previous month" means the full calendar month before the month of the selected date.
"Today" for the future-date check is the server's local date.
Dates are handled as plain YYYY-MM-DD strings and never converted to timezone-aware values, because that caused off-by-one-day bugs when I tried it.
The login token is stored in an httpOnly cookie for 7 days, so the browser's JavaScript can't read it.
I used Next.js API routes instead of a separate Express server, as mentioned above. If a separate Express backend is a hard requirement, the route logic would move over with very little change.


Bonus tasks done: pagination on GET /api/readings, and a Recharts line chart of the month (one line per time slot).
=======
```

Then open http://localhost:3000.

## Demo data

```bash
npm run seed
```

This creates a demo user with a couple of months of sample readings:

- Email: `demo@sweety.com`
- Password: `Demo@1234`

It deletes and recreates that one user each time, so you can run it again whenever you like.

## Running the tests

```bash
npm test
```

The tests run against `sweety_test`. They cover the reading validation rules (missing value, out-of-range value, future date, duplicate slot), the report numbers, and that the API refuses requests without a login.

## How it's organised

```
src/
  app/
    page.jsx, login/, register/, dashboard/    the pages
    api/
      register, login, logout, me              auth
      readings, readings/[id]                  add, list, edit, delete
      reports                                  daily / month-to-date / previous month
      chart                                    data for the line chart
  components/                                  Header, Footer, Login, Register, Dashboard,
                                               ReadingsChart, ReadingsHistory
  lib/
    db.js                                      Postgres connection
    auth.js                                    JWT + cookie helpers
    readings.js                                slots and validation (used by browser and server)
    readingRules.js                            rules that need the database
    validators.js                              register / login validation
```

The reading rules live in `lib/readings.js` and are used by both the form and the API, so the messages are the same in both places. The server always re-checks everything, since the browser check is only there for quick feedback.

## API

All routes except register and login need you to be logged in.

| Method | Route | What it does |
|---|---|---|
| POST | `/api/register` | Create an account |
| POST | `/api/login` | Log in |
| POST | `/api/logout` | Log out |
| GET | `/api/me` | Who is logged in |
| GET | `/api/readings?page=1&limit=20` | Your readings, newest first. Returns `{ data, page, limit, total, totalPages }`. Limit is capped at 100. |
| POST | `/api/readings` | Add a reading (`date`, `slot`, `value`) |
| PUT | `/api/readings/:id` | Edit a reading |
| DELETE | `/api/readings/:id` | Delete a reading |
| GET | `/api/reports?date=YYYY-MM-DD` | The three reports for that date |
| GET | `/api/chart?month=YYYY-MM` | Readings grouped by day, for the chart |

Every query that touches readings has `user_id = <the logged in user>` in it, which is how people only ever see their own data.

## Validation rules

| Rule | Message |
|---|---|
| Value missing | Please enter a glucose value. |
| Not a whole number from 40 to 600 | Value must be between 40 and 600 mg/dl. |
| Same slot twice on one date | You already have an After lunch reading for this date. |
| Fifth reading on one date | You can add only 4 readings per day. |
| Date in the future | Date cannot be in the future. |

The database has its own `UNIQUE` and `CHECK` constraints as well, as a backup in case something slips past the API.

For accounts: name 2 to 100 letters, a valid email, and a password of 8+ characters with at least one letter and one number.

## Reports

Each one shows highest, lowest, average (one decimal) and the number of readings. With no readings you get an empty message instead of zeros.

| Report | Range (selected date 15 Oct 2026) |
|---|---|
| Daily | 15 Oct 2026 |
| Month to date | 1 Oct to 15 Oct 2026 |
| Previous month | 1 Sep to 30 Sep 2026 |

The daily report also lists each reading with its slot, and you can edit or delete from there.

## Notes

**Assumptions I made**

- Because there are exactly four slots and only one reading per slot, a fifth reading can never be added. When a day is full, the "4 readings per day" message shows up before the duplicate-slot one. I kept both rules because the assignment lists both.
- "Previous month" means the full calendar month before the month of the selected date.
- "Today" for the future-date check is the server's local date.
- Dates are handled as plain `YYYY-MM-DD` strings and never converted to timezone-aware values, because that caused off-by-one-day bugs when I tried it.
- The login token is stored in an httpOnly cookie for 7 days, so the browser's JavaScript can't read it.
- I used Next.js API routes instead of a separate Express server, as mentioned above. If a separate Express backend is a hard requirement, the route logic would move over with very little change.

**Bonus tasks done:** pagination on `GET /api/readings`, and a Recharts line chart of the month (one line per time slot).
>>>>>>> Stashed changes
