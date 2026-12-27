# CineBook React Frontend

## Included
- Home page with dynamic movies from `GET /api/movies`
- Customer registration and login
- Movie details and available show listing
- Seat selection and booking
- Customer booking history and cancellation
- Shared API helper and responsive styling

## Setup
1. Extract this folder's contents into your Vite project's `src` directory.
2. Keep your existing `index.html` in the Vite project root.
3. From the `client` directory, run:
   ```bash
   npm install
   npm install react-router-dom
   npm run dev
   ```
4. Ensure the CineBook backend is running on port `5001`.

## Backend URL
By default, requests go to `http://localhost:5001/api`.
To change it, create `client/.env` with:
```env
VITE_API_URL=http://localhost:5001/api
```
Restart the Vite server after changing `.env`.

## Notes
- This frontend assumes the backend routes described in the CineBook project:
  `/auth/register`, `/auth/login`, `/movies`, `/movies/:id`, `/shows`,
  `/shows/:showId/seats`, `/bookings`, `/bookings/my`, and `/bookings/:id/cancel`.
- The frontend does not implement payments.
- Public registration should continue to create customer accounts only; never accept a role from the registration form.
- The booking total is displayed for convenience, but the backend remains the source of truth for the final amount.
- Admin management pages are not included in this first customer-facing frontend starter.
