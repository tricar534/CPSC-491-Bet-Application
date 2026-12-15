# BET — Social Betting Application

BET is a web-based social betting application that allows users to create, join, and manage friendly wagers with other users.

The goal of BET is to make casual betting more organized and transparent by providing a platform where users can establish wager terms, track participation, and manage their betting activities.

This project was developed as part of **CPSC 491 — Senior Capstone Project in Computer Science** at California State University, Fullerton.

## Team Members

- Abril Perez
- Alexia Rodriguez
- Joseph Brett
- Tanusri Rimmalapudi
- Tristan Carreon

## Features

### Core Features

- **User Authentication:** Register, log in, and view email verification status.
- **Bet Creation:** Create bets with defined details and terms.
- **Browse Public Bets:** Explore available public bets.
- **Join Bets:** Join and activate bets through the application.
- **User Profile Management:** View account information, update display names, and validate the 50-character display name limit (pending confirmation of merge into `main`).

### Future Improvements

- Private bets and friend invitations.
- Bet outcome voting and resolution.
- Bet history and user statistics.
- Automated payout handling.
- Bet status notifications.
- Additional bet management functionality.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React / Vite |
| Backend | Node.js / Express |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| Payments | Stripe API (planned) |
| CI/CD | GitHub Actions |
| Version Control | Git / GitHub |

## Getting Started

### Prerequisites

To run BET locally, you will need:

- Node.js 22 or newer.
- npm.
- Git.
- Access to the team's Firebase project and the required permissions.
- Firebase configuration values for the frontend and backend.
- Required environment configuration files.

**Important:** The application requires Firebase configuration to function properly. Repository access alone does not provide the necessary Firebase permissions or credentials.

Contact a project team member or Firebase project administrator to request the required access and setup instructions.

### Firebase Configuration

Before starting the application:

1. Request the required Firebase project permissions from the team administrator.
2. Obtain the frontend Firebase configuration values.
3. Obtain the backend Firebase credentials or approved authentication setup.
4. Configure the required environment variables in the appropriate frontend and backend configuration files.
5. Verify that the Firebase services required by the application are available to your account or development environment.

The specific environment variable names and file locations must match the configuration used in the repository.

**Security Notes:**

- Do not commit private Firebase credentials or service account keys to GitHub.
- Do not include private credentials in pull requests, screenshots, or documentation.
- Keep sensitive backend credentials separate from frontend configuration.
- Request access through the team administrator rather than sharing private credentials publicly.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/tricar534/CPSC-491-Bet-Application.git
cd CPSC-491-Bet-Application
```

**2. Install backend dependencies**

```bash
cd backend
npm ci
```

**3. Install frontend dependencies**

```bash
cd ../frontend
npm ci
```

### Running the Application

Ensure that Firebase access and environment configuration are completed before starting the application.

**Start the backend:**

From the project root:

```bash
cd backend
npm run dev
```

**Start the frontend in a separate terminal:**

From the project root:

```bash
cd frontend
npm run dev
```

**Open the Application**

Once both servers are running, open the following URL in your browser:

http://localhost:5173/login

## Testing

### Backend Tests

From the project root:

```bash
cd backend
npm test
```

### Frontend Checks

From the project root:

```bash
cd frontend
npm run lint
npm test
npm run build
```

### Continuous Integration

The project uses GitHub Actions for automated testing and validation.

Development follows a pull request workflow involving automated checks and peer review before merging changes into the main branch.

## Project Status

BET supports core workflows for user authentication, bet creation, public bet browsing, joining bets, and profile management.

Sprint 6 focused on verifying existing functionality, improving validation, fixing defects, and preparing the application for its final demonstration.

## Academic Project

**Course:** CPSC 491 — Senior Capstone Project in Computer Science  
**University:** California State University, Fullerton  
**Semester:** Fall 2026