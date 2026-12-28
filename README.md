CineBook 🎬

A MERN Stack Movie Ticket Booking Application

CineBook is a full-stack movie ticket booking application that allows users to explore movies, view available shows, select seats, and manage their bookings.

The application integrates The Movie Database (TMDB) API for movie information and uses MongoDB transactions to maintain consistency during seat booking operations.

🌐 Live Demo

- Frontend: [Add your Vercel URL]
- Backend API: https://cinebook-n9zx.onrender.com/api
- GitHub Repository: [Add your GitHub repository URL]

✨ Features

Customer Features

- User registration and login.
- Browse movies with posters and details.
- View available theatres and scheduled shows.
- View seat availability.
- Select and book seats.
- View booking history.
- Cancel bookings.

Admin Features

- Admin authentication and role-based access.
- Add and manage movies.
- Import currently playing movies from TMDB.
- Manage theatres and screens.
- Schedule movie shows.

Database & Booking Management

- MongoDB collections with document references.
- Individual seat availability tracking for each show.
- Server-side ticket price calculation.
- MongoDB transactions for booking and cancellation.
- Conditional seat updates to prevent duplicate bookings.

🛠️ Tech Stack

Layer| Technologies
Frontend| React, Vite, CSS
Backend| Node.js, Express.js
Database| MongoDB Atlas, Mongoose
Authentication| JWT, bcrypt
External API| TMDB API
Deployment| Vercel, Render

🏗️ Application Architecture

             Customer / Admin
                    |
                    v
              React Frontend
                 (Vercel)
                    |
                 REST API
                    |
                    v
             Express Backend
                 (Render)
                    |
                    v
               MongoDB Atlas

TMDB API is integrated through the backend to retrieve movie information.

🔐 Authentication & Authorization

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization for customer and admin operations.
- Protected routes for authenticated users.

⚡ Concurrency Control

One of the main technical objectives of CineBook was to handle simultaneous seat booking requests.

For example, when two customers attempt to book the same seat at the same time:

1. The backend checks whether the requested seats are available.
2. A conditional database update changes only AVAILABLE seats to BOOKED.
3. The update verifies that all requested seats were successfully modified.
4. If a seat is unavailable, the transaction is aborted.
5. A booking record is created only when the seat update succeeds.

A concurrent booking experiment was performed with two customers requesting the same seat.

Observed result: One booking succeeded, while the competing request was rejected because the seat was no longer available.

🧪 ACID Properties

MongoDB transactions are used to maintain consistency across seat updates and booking records.

Property| Implementation / Verification
Atomicity| Demonstrated transaction rollback when a simulated failure occurred during booking.
Consistency| Enforced through schema validation, conditional seat updates and server-side booking logic; comprehensive testing remains pending.
Isolation| A simultaneous booking experiment demonstrated that only one customer could book the contested seat.
Durability| Data is stored in MongoDB Atlas; a separate restart-and-persistence test remains pending.

📂 Project Structure

CineBook/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   ├── movieController.js
│   ├── theatreController.js
│   ├── screenController.js
│   ├── showController.js
│   └── bookingController.js
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   ├── User.js
│   ├── Movie.js
│   ├── Theatre.js
│   ├── Screen.js
│   ├── Show.js
│   ├── ShowSeat.js
│   └── Booking.js
│
├── routes/
│   ├── authRoutes.js
│   ├── movieRoutes.js
│   ├── theatreRoutes.js
│   ├── screenRoutes.js
│   └── showRoutes.js
│
├── services/
│   └── tmdbService.js
│
├── scripts/
│   └── createAdmin.js
│
├── client/
│   └── src/
│
├── server.js
├── package.json
└── README.md

⚙️ Local Setup

Prerequisites

- Node.js and npm
- MongoDB Atlas account
- TMDB API credentials

1. Clone the repository

git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CineBook

2. Install backend dependencies

npm install

3. Configure environment variables

Create a ".env" file in the root directory.

PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
TMDB_API_KEY=your_tmdb_api_key
TMDB_ACCESS_TOKEN=your_tmdb_access_token
USE_GOOGLE_DNS=true

Never commit your ".env" file or expose your credentials.

4. Start the backend

npm run dev

5. Install frontend dependencies

cd client
npm install

6. Configure frontend environment

Create "client/.env":

VITE_API_URL=http://localhost:5001/api

7. Start the frontend

npm run dev

The frontend will be available at the local URL provided by Vite.

🚀 Deployment

Component| Platform
React Frontend| Vercel
Express Backend| Render
Database| MongoDB Atlas

📚 Key Learnings

Through CineBook, I explored:

- Designing RESTful APIs.
- Structuring a MERN application.
- MongoDB schema design and relationships.
- JWT authentication and role-based authorization.
- Integrating third-party APIs.
- Managing database transactions.
- Understanding ACID properties.
- Handling concurrent booking requests.
- Deploying a full-stack application.

🔮 Future Improvements

- Automated backend testing.
- More comprehensive concurrency and transaction testing.
- Payment gateway integration.
- Improved admin dashboard.
- Additional validation and security enhancements.

---

CineBook — Built as a hands-on full-stack development project to explore real-world application architecture and database transaction management.