# 🩺 Sehat Sathi

**Sehat Sathi** (सेहत साथी — "Health Companion") is a telemedicine platform built to make healthcare more accessible, especially for people in rural and underserved areas. It brings patients, doctors, and administrators onto one connected system — with real-time consultations, an AI health chatbot, and a home-remedies/Ayurveda library.

> ⚠️ **Status: Prototype / Work in Progress**
> This project is under active development. Core auth, portals, and chat infrastructure are in place, but many features below are still being built out.

---

## ✨ Current Features

- **Three dedicated portals** — separate frontends & backends for **Admin**, **Doctor**, and **Patient**, sharing a common core
- **Role-based authentication** — JWT-based auth with role checks (patient / doctor / admin) and a doctor-approval workflow
- **Doctor–patient appointments** — appointment booking and management
- **Real-time consultations** — Socket.IO powered chat rooms scoped per appointment
- **AI health chatbot** — GPT-4o-mini powered assistant that helps patients understand symptoms and gives general wellness guidance (with clear "not a substitute for a doctor" disclaimers)
- **Home Remedy / Ayurveda library** — doctors can log remedy notes for patients; a browsable Ayurveda knowledge library
- **Shared core package** — common models, middleware, and services (`@sehat-sathi/shared`) reused across all three portals

## 🧱 Tech Stack

- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Frontend:** React + Vite (per-portal)
- **Real-time:** Socket.IO
- **Auth:** JWT + bcrypt
- **AI:** OpenAI (GPT-4o-mini) for the chatbot
- **Templating (legacy views):** EJS

## 📁 Project Structure

```
SEHAT_SATHI/
├── admin-portal/        # Admin backend (Express) + frontend (React/Vite)
├── doctor-portal/        # Doctor backend + frontend
├── patient-portal/       # Patient backend + frontend (incl. real-time chat socket)
├── shared/               # Shared models, middleware & services used across portals
├── models/, init/        # Legacy data models & DB seeding scripts
├── views/, public/        # Legacy EJS views (Ayurveda library, auth pages)
└── index.js               # Legacy monolithic entry point
```

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/harsh7agarwal/SEHAT_SATHI.git
cd SEHAT_SATHI

# Install all workspace dependencies
npm run install:all

# Seed the database (optional)
npm run init-db
npm run seed-admin

# Run a portal in dev mode (backend + frontend)
npm run dev:admin      # or dev:doctor / dev:patient
npm run dev:admin-ui   # or dev:doctor-ui / dev:patient-ui

# Or run everything at once
npm run dev:all
```

You'll also need a MongoDB instance running locally and an `OPENAI_API_KEY` set for the chatbot to work.

## 🗺️ Upcoming Features

We're actively working on expanding Sehat Sathi. Here's what's on the roadmap:

- 🏥 **Nearby Hospital Locator** — find and navigate to nearby hospitals on a map
- 🩻 **Symptom Diagnosis** — guided self-assessment/diagnosis support
- 🇮🇳 **Ayushman Bharat Integration** — connect with the national health scheme for eligible patients
- 📜 **Government Health Scheme Support** — surface other relevant govt. health schemes to patients
- 📊 **Analytics Dashboard** — graph/data visualizations for admins to track platform usage and health trends
- 🌿 **Expanded Ayurveda Library** — richer, more structured home-remedy and Ayurveda content
- ☁️ **Production Deployment** — CI/CD pipeline and staging/production environments
- 📱 **Digital Health Records** — centralized, secure digital health record access for patients

Have an idea or want to contribute? Issues and PRs are welcome!

## 👤 Author

Built by **Harsh Agarwal**

---

<p align="center"><i>Sehat Sathi — bringing healthcare closer, one consultation at a time.</i></p>
