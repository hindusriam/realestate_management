# VioletEstates - Real Estate Management System

A complete, beginner-friendly, full-stack Real Estate Management System built for a college project.

## Features
- User & Owner Roles
- Admin Dashboard for Approvals
- Property Management & Search
- AI Content-Based Property Recommendations (Cosine Similarity)
- Leaflet & OpenStreetMap Integration

## Setup Instructions

1. **Database:**
   - Install MySQL.
   - Run the script in \database/schema.sql\ to create the database and tables.
2. **Backend:**
   - Navigate to the \ackend\ folder.
   - Run \
pm install\.
   - Copy \.env.example\ to \.env\ and update the database credentials.
   - Start the server using \
pm start\ or \
ode server.js\.
3. **Frontend:**
   - Open \rontend/index.html\ in a browser or use an extension like VS Code Live Server.

## Testing with Postman
- See the project requirements for API endpoints. Run the server on localhost:5000 and test the POST/GET endpoints accordingly.

## Viva Explanation
- **Why HTML/CSS/Vanilla JS?** Keeps the frontend simple, dependency-free, and easy to explain.
- **Why Node.js/Express?** Fast, non-blocking I/O ideal for handling multiple REST API requests.
- **Why MySQL?** Relational data (users, properties, verifications) fits perfectly into tables with foreign keys.
- **Authentication:** Uses bcrypt for hashing passwords and JWT for secure session management.
- **Content-Based Filtering / Cosine Similarity:** It compares the numerical and categorical attributes of properties (like price, area, type) and represents them as mathematical vectors. Cosine similarity calculates the angle between these vectors to determine how closely matched they are, providing a percentage score.
- **Leaflet / OpenStreetMap:** Uses the open-source Leaflet library and OpenStreetMap tile layer to render property locations on an interactive map dynamically using latitude and longitude stored in MySQL, avoiding the need for expensive API keys.
