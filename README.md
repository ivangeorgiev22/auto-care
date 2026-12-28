# AutoCare

AutoCare is a small project I built which allows you to manage all of your vehicles as well as log maintenance for each one of them.

## Demo / Layout

**Demo video:** [Youtube](https://youtu.be/SGp1hFjrPHE)

**Layout**
<img width="1506" height="766" alt="Screenshot 2026-03-04 at 8 43 05 am" src="https://github.com/user-attachments/assets/e9eb2c6e-2cc3-4922-a413-823984bb8f9c" />


## Features

* **Vehicle management:** Add/Delete vehicles
* **Service Logging:** Add/Edit/Delete services for any of your vehicles
* **Overdue Services tracker:** Never miss a service.


## Tech Stack

#### Frontend:
* React (UI)
* Vite (Dev Server & Build)
* Tailwind CSS (CSS Framework)

#### Backend:
* Node.js + Express (REST API)
* PostgreSQL + Sequelize (Database/ORM)

## Getting Started

**Requirements:**

The project runs locally only for now. To run it on your machine you will need:
* [Node.js](https://nodejs.org/en/download)
* [PostgreSQL](https://www.postgresql.org/download/) 

**Installation:**

Clone this repository and install required dependencies.
```
git clone <YOUR_REPO_URL>
cd <YOUR_REPO_NAME>`
```

Install client dependencies.
```
cd client
npm install
```

Install server dependencies.
```
cd ../server
npm install
```

**Run Locally**

You will need to start both the backend server and frontend client in order for the app to work

1) **Start the backend**
   
   From the project root:
   ```
   cd server
   ```
   Start the server
   ```
   npm run start
   ```
   
3) **Start the frontend**
   
   Open a new terminal, then from the project root:
   ```
   cd client
   npm run dev
   ```

## Known security advisories

`npm audit` in `server` reports 2 moderate findings (reviewed December 2026). Both are one issue:
[GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) in `uuid` 8, which Sequelize 6 depends on.
It affects `uuid.v3`, `v5` and `v6`; Sequelize only calls `v1` and `v4`.

Do not run `npm audit fix --force`: it would downgrade Sequelize to version 3. Review this again when Sequelize is upgraded.
