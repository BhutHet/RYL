  # 🚀 Ride Your Legacy - Backend

This is the backend service for the **Ride Your Legacy** project.

---

## 📦 Requirements

Make sure you have installed:

* Node.js
* npm

---

## ⚙️ Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/YOUR_USERNAME/BhutHet.git
cd "Ride Your Legacy"
npm install
```

---

## 📚 Required Dependencies

The following packages are used in this project:

* express → server framework
* mongoose → MongoDB connection
* dotenv → environment variables
* cors → cross-origin requests
* bcrypt → password hashing
* multer → file upload
* nodemailer → email service
* nodemon (dev) → auto restart server

---

## ▶️ Run the Project

### Start in production:

```bash
npm start
```

### Start in development (auto reload):

```bash
npm run dev
```

---

## 📁 Project Entry Point

```
index.js
```

---

## 🔐 Environment Variables

Create a `.env` file in root folder and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection
EMAIL_USER=your_email
EMAIL_PASS=your_password
```

---

## 🧪 Test Command

```bash
npm test
```

---

## 📌 Notes

* Make sure MongoDB is running
* Use correct environment variables
* Install nodemon globally if needed:

```bash
npm install -g nodemon
```

---

## 👨‍💻 Author

Your Name

---

## 📄 License

ISC

# 🎨 Ride Your Legacy - Frontend

This is the frontend application for the **Ride Your Legacy** project.

---

## 📦 Requirements

Make sure you have installed:

* Node.js
* npm

---

## ⚙️ Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/YOUR_USERNAME/BhutHet.git
cd frontend
npm install
```

---

## 🧰 Tech Stack

The frontend is built using:

* React → UI library
* Axios / Fetch → API calls
* CSS / Tailwind / Bootstrap → styling (depending on your setup)

---

## ▶️ Run the Project

### Start development server:

```bash
npm start
```

---

## 📁 Project Structure (Example)

```
frontend/
│── public/
│── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   └── App.js
│── package.json
```

---

## 🔗 Backend Connection

Make sure your backend is running before starting frontend.

Example API base URL:

```env
REACT_APP_API_URL=http://localhost:5000
```

---

## 🌐 Build for Production

```bash
npm run build
```

This will create an optimized production build.

---

## 📌 Notes

* Ensure backend server is running
* Update API URLs if deploying
* Check CORS settings if facing issues

---

## 👨‍💻 Author

Your Name

---

## 📄 License

ISC
"# RYL" 
