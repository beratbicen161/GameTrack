<div align="center">

# 🎮 GameTrack

### Beyond the game. Every story matters.

A modern full-stack platform for discovering, tracking, rating,
and reviewing video games.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_GameTrack-14b8a6?style=for-the-badge&logo=vercel&logoColor=white)](https://game-track-eight.vercel.app)
![Version](https://img.shields.io/badge/Version-1.0.0-14b8a6?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Completed-success?style=for-the-badge)

---

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

---

<a href="https://game-track-eight.vercel.app">
  <img src="screenshots/home.png" alt="GameTrack Homepage" width="100%">
</a>

</div>

---

## 📖 About the Project

GameTrack is a full-stack web application inspired by the
concept of Letterboxd, designed specifically for video games.

Users can discover new games, build personal collections,
share reviews, rate their favorite titles, and explore
gaming statistics through a modern and responsive interface.

The project combines a RESTful backend, cloud database,
external game data integration, and a premium dark-themed
frontend.

## 🌐 Live Demo

**[Explore GameTrack](https://game-track-eight.vercel.app)**

The backend is hosted on Render's free tier.
The first request after inactivity may take longer than usual.

## 📸 Screenshots

### 🏠 Homepage

Discover featured games through a dynamic hero slider
and a modern gaming interface.

![Homepage](screenshots/home.png)

### 🎮 Popular Games

Explore popular titles, game ratings, release dates,
and genres through responsive game cards.

![Popular Games](screenshots/popular-games.png)

### 📋 Game Details

Access detailed game information, ratings, descriptions,
personal collections, and community reviews.

![Game Details](screenshots/game-details.png)

### 🔐 Authentication

A modern authentication interface with JWT-based
login and registration.

![Login](screenshots/login.png)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔍 Game Discovery | Discover games using the RAWG API |
| 🎯 Advanced Filtering | Filter by genre, platform and release year; sort by rating |
| 🎮 Game Details | Explore detailed game information |
| ⭐ Rating System | Rate games on a five-star scale |
| 📝 Reviews | Create, edit and delete personal reviews |
| ✅ Played Games | Track previously played games |
| 🔖 Wishlist | Save games to play in the future |
| ❤️ Favorites | Showcase up to four favorite games |
| 👤 User Profiles | Create and customize public profiles |
| 📊 Statistics | Visualize gaming activity and rating distribution |
| 🌍 Community | Explore reviews shared by other users |
| 🔐 Authentication | JWT-based registration and login |
| 📱 Responsive Design | Desktop, tablet and mobile support |

## 🛠️ Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

### Backend

- Node.js
- Express.js
- RESTful API
- Mongoose
- JSON Web Token (JWT)
- bcrypt.js
- dotenv

### Database & External Services

- MongoDB Atlas
- RAWG Video Games Database API

### Deployment & Development Tools

- Vercel — Frontend hosting
- Render — Backend hosting
- GitHub — Version control
- Postman — API testing
- ESLint — Code quality
- Lighthouse — Performance analysis

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express REST API]
    C --> D[(MongoDB Atlas)]
    C --> E[RAWG API]
    C --> F[JWT Authentication]

    style B fill:#102b33,color:#5eead4,stroke:#14b8a6
    style C fill:#102b33,color:#5eead4,stroke:#14b8a6
    style D fill:#102b33,color:#5eead4,stroke:#14b8a6
    style E fill:#102b33,color:#5eead4,stroke:#14b8a6
    style F fill:#102b33,color:#5eead4,stroke:#14b8a6
```

## 📂 Project Structure

```text
GameTrack/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json
│   └── package.json
│
├── screenshots/
│   ├── home.png
│   ├── popular-games.png
│   ├── game-details.png
│   └── login.png
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- RAWG API key

### 1. Clone the Repository

```bash
git clone https://github.com/beratbicen161/GameTrack.git
cd GameTrack
```

Repository access is required if the repository is private.

### 2. Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
RAWG_API_KEY=your_rawg_api_key
```

Start the backend:

```bash
node --watch server.js
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

For a custom backend URL, create a `.env` file
inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🔌 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Get authenticated user |
| GET | `/api/games` | Discover and filter games |
| GET | `/api/games/search` | Search games |
| GET | `/api/games/:id` | Get game details |
| POST | `/api/reviews` | Create a review |
| GET | `/api/reviews/game/:gameId` | Get game reviews |
| GET | `/api/reviews/me` | Get personal reviews |
| PUT | `/api/reviews/:id` | Update a review |
| DELETE | `/api/reviews/:id` | Delete a review |
| PUT | `/api/gamelists` | Update game collection |
| GET | `/api/gamelists/played` | Get played games |
| GET | `/api/gamelists/wishlist` | Get wishlist |
| GET | `/api/gamelists/status/:gameId` | Get game status |
| GET | `/api/users/profile/:username` | Get public profile |
| PUT | `/api/users/profile` | Update profile |
| PUT | `/api/users/favorites` | Update favorite games |
| GET | `/api/users/statistics/:username` | Get user statistics |
| GET | `/api/users/community/reviews` | Get community reviews |

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Review ownership validation
- Backend input validation
- Environment-based secret management
- MongoDB network access restrictions

## ⚡ Performance & Code Quality

| Metric | Result |
|---|---|
| Lighthouse Performance | 90/100 |
| Frontend Production Build | Passed |
| ESLint | Passed |
| Frontend npm Audit | 0 reported vulnerabilities |
| Backend npm Audit | 0 reported vulnerabilities |
| Frontend Deployment | Successful |
| Backend Deployment | Successful |

Performance and dependency audit results reflect
the development testing environment and may change over time.

### Optimization Techniques

- Route-based lazy loading
- Code splitting
- Game data caching
- Debounced search
- API pagination
- Optimized production builds

## 🎨 Design Philosophy

GameTrack features a custom **Deep Ocean Premium** theme,
combining dark ocean-inspired backgrounds, turquoise accents,
modern typography, and responsive layouts.

| Color | Hex |
|---|---|
| Deep Ocean Background | `#07191F` |
| Ocean Surface | `#102B33` |
| Ocean Border | `#23434C` |
| Turquoise Accent | `#5EEAD4` |
| Primary Text | `#E6F5F5` |
| Muted Text | `#8EABB3` |

## 🗺️ Development Roadmap

GameTrack v1.0.0 is complete and deployed.

The current version provides the core functionality
of a full-stack game discovery, tracking, and review platform.

Future development will focus on creating a richer,
more immersive, and visually engaging user experience.

### ✅ v1.0.0 — Initial Release

Released on December 13, 2026.

- [x] Full-stack application architecture
- [x] MongoDB database integration
- [x] RAWG API integration
- [x] User authentication and authorization
- [x] Game discovery and advanced filtering
- [x] Game rating and review system
- [x] Played games and wishlist
- [x] Favorite games
- [x] Public user profiles
- [x] Gaming statistics
- [x] Community reviews
- [x] Responsive design
- [x] Performance optimization
- [x] Production deployment

### 🚧 v1.1.0 — Visual & Experience Update

Planned improvements:

#### Animations & Interactions

- [ ] Framer Motion integration
- [ ] Smooth page transitions
- [ ] Scroll-based animations
- [ ] Enhanced hover effects
- [ ] Interactive micro-animations
- [ ] Improved loading animations

#### Homepage & Discovery

- [ ] Richer homepage content
- [ ] Trending games section
- [ ] Upcoming games section
- [ ] Popular community reviews
- [ ] Featured game categories
- [ ] Enhanced game card designs

#### Game Details

- [ ] Game screenshot galleries
- [ ] Similar game recommendations
- [ ] Improved game information layouts
- [ ] More visually engaging detail pages

#### Profiles & Community

- [ ] Profile pictures
- [ ] Custom profile cover images
- [ ] Enhanced gaming statistics
- [ ] Redesigned community review feed
- [ ] Improved profile customization

#### General Improvements

- [ ] Richer page compositions
- [ ] Improved use of empty space
- [ ] Consistent visual hierarchy
- [ ] Further responsive design improvements
- [ ] Maintain the Deep Ocean Premium theme
- [ ] Target a Lighthouse performance score of 90+

### Development Status

Active development is currently paused following
the completion of v1.0.0.

Future updates are planned without a fixed release date.
Existing functionality will be preserved while the
visual experience and user interface continue to evolve.

## 📚 Learning Objectives

This project was developed as an independent full-stack
learning project to gain practical experience in:

- Frontend and backend development
- REST API architecture
- NoSQL database integration
- Authentication and authorization
- Third-party API integration
- Responsive UI design
- Performance optimization
- Cloud deployment
- Git and GitHub workflows

## 👨‍💻 Developer

**Berat Biçen**

Software Engineering | Full-Stack & Game Development

[![GitHub](https://img.shields.io/badge/GitHub-beratbicen161-181717?style=for-the-badge&logo=github)](https://github.com/beratbicen161)

## 🙏 Acknowledgments

- RAWG — Video game data and images
- React and Vite — Frontend development
- MongoDB Atlas — Cloud database
- Vercel and Render — Cloud hosting

---

<div align="center">

### 🎮 GameTrack

**Beyond the game. Every story matters.**

Developed by Berat Biçen · 2026

⭐ If you like this project, consider giving it a star!

</div>