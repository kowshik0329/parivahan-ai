# e-Seva Parivahan — Driving Services Portal (Hackathon Clone)

**e-Seva Parivahan** is an educational simulation clone of India's *Parivahan Sewa* portal, custom-built for a hackathon problem statement: *"Rebuild a government website with modern features."*

> [!IMPORTANT]
> **Educational Project Disclaimer**: This is NOT an official government website. It is a simulated hackathon project. It does not use official logos (like the Emblem of India or Ministry seals) and has a persistent disclaimer footer on all pages.

---

## 🚀 Hackathon Differentiators (Core Extra Features)

1. **AI OCR Document Auto-Verification**: Uses Tesseract.js to automatically parse the Name and Date of Birth from uploaded address/age proofs. Alerts citizens and RTO officers of field mismatches immediately.
2. **Cryptographic Blockchain Ledger**: Each issued driving license is hashed and sealed onto a local blockchain ledger. Authenticity can be verified on a public validation page, ensuring records are tamper-proof.
3. **Voice-Guided Form Accessibility**: Integrates the native Web Speech API (Text-to-Speech) to read labels, instructions, and focus areas aloud for visually impaired citizens.
4. **DigiLocker Document Wallet**: Verified citizen documents are securely saved to their profile wallet, allowing immediate reuse in renewals or duplicate applications without re-uploading.
5. **Real-time Status Push & Alerts**: Implements Socket.IO and Nodemailer (test Ethereal server) to send instant application updates and digital license certificates.
6. **Interactive Locator & Slot Capacity Maps**: Displays seeded RTO centers on an interactive OpenStreetMap (Leaflet.js) widget with state/district filter tools.
7. **Installable PWA**: Configured with a Service Worker cache and PWA manifest to support desktop/mobile installation.

---

## 🛠 Technology Stack

* **Frontend**: React 18, Vite, TypeScript, TailwindCSS, Zustand (State), TanStack Query (Caching), React Router v6, React Hook Form + Zod, Framer Motion (Transitions), Leaflet (Map), Recharts (Graphs).
* **Backend**: Node.js, Express.js, TypeScript, Mongoose ODM.
* **Database**: MongoDB Atlas (Cloud replica set connection).
* **Security & Auth**: JWT (Access + Refresh tokens), Bcrypt (Password hashing), Express Rate Limit (OTP/Login throttle).
* **Services**: PDFKit (PDF certificate generator), Tesseract.js (OCR), Nodemailer (Mock SMTP transporter), Sharp (Image resize & compression).
* **DevOps**: Docker, Docker Compose.

---

## 📁 System Folder Structure

```
e-seva-parivahan/
├── backend/
│   ├── src/
│   │   ├── config/          # DB Connection and Socket setup
│   │   ├── models/          # Mongoose Schemas (User, Application, License, etc.)
│   │   ├── controllers/     # Controller handlers (Auth, Application, Payment, etc.)
│   │   ├── routes/          # Express API route bindings
│   │   ├── middlewares/     # Auth checks, Multer uploads, Rate Limiters, Error handlers
│   │   ├── services/        # PDF generation, Nodemailer, OCR engine
│   │   └── utils/           # Database seed script, blockchain helper
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── public/              # Manifest, service workers, and icons
│   ├── src/
│   │   ├── components/      # Navbar, Footer, Chatbot panel, Voice guidance widget
│   │   ├── pages/           # Citizens, Officers, SuperAdmins, Home, Verify License pages
│   │   ├── store/           # Zustand global state (Auth and accessibility)
│   │   ├── services/        # Axios API wrapper, i18next EN/HI locale setup
│   │   └── index.css        # Tailwind and high-contrast styles
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## ⚙ Setup & Run Instructions

### Prerequisites
* Node.js (v18 or higher)
* MongoDB (or use the provided MongoDB Atlas replica set URI in `.env`)
* Docker (optional)

### 1. Database Seeding & Launching Locally

**Step 1: Set up backend env configuration**
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb://kakumanukarteek:karteek500@ac-nj9210o-shard-00-00.dldj7nr.mongodb.net:27017,ac-nj9210o-shard-00-01.dldj7nr.mongodb.net:27017,ac-nj9210o-shard-00-02.dldj7nr.mongodb.net:27017/studentos?tls=true&replicaSet=atlas-tuyl59-shard-0&authSource=admin&retryWrites=true&w=majority
JWT_SECRET=eseva_parivahan_jwt_secret_key_2026_xyz
JWT_REFRESH_SECRET=eseva_parivahan_jwt_refresh_secret_key_2026_abc
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Step 2: Seed the database**
Run the seeding script to populate RTO locations, admin accounts, and demo application histories:
```bash
cd backend
npm install
npm run seed
```

**Step 3: Run the backend server**
```bash
npm run dev
```

**Step 4: Run the frontend client**
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

### 2. Running in Docker Containers

Launch both the frontend and backend servers inside containers immediately:
```bash
docker-compose up --build
```
* **Frontend Portal**: `http://localhost:5173`
* **Backend API Gateway**: `http://localhost:5000`

---

## 📋 Hackathon Demo Walkthrough Script

Show off the full capabilities of e-Seva Parivahan with this demo path:

### Step 1: Onboarding & Authentication
* Navigate to the home page, select **Hindi** or **English** toggle, and check out the **High Contrast Mode** or **Voice Speaker** floating controls.
* Click **Register**, fill in name, email, phone `9876543210`, and password.
* Click **Register**. A mock OTP dialog pops up immediately. In mock mode, the OTP is pre-filled on-screen (and printed to your backend server logs). Enter the code to log in.

### Step 2: Applying for a Learner's License (LL)
* You will be redirected to the **Citizen Dashboard**. Click **Apply for LL**.
* Step through the form: Personal details (pre-filled), Address (with "same as permanent" checkbox), vehicle class (choose LMV/MCWG), select an RTO (e.g. *Bengaluru Central RTO*), and accept declarations.
* Submit the form. You are directed to **Upload Documents**.
* Choose your age proof document. The system immediately executes the **AI OCR Auto-Scan**. If there is a name/DOB mismatch on the uploaded file, a yellow alert triggers.
* Click **Confirm & Return**.

### Step 3: Paying Fees & Taking the Exam
* On your dashboard card, click **Pay Fee**. Click **Pay Success**. The receipt is simulated, and a PDF receipt downloads.
* Click **Book Test Slot**. Choose a slot (e.g. 11:00 AM) showing available capacity and book.
* Click **Take Online Test**. You have 5 minutes to solve 10 MCQs. Score 6/10 to pass.
* Upon passing, a green card appears! Click **Download Learner's License** to download a styled PDF certificate containing validation tags and a verification QR code.

### Step 4: RTO Officer Document Review & Practical Grader
* Sign out and log in as the RTO Officer:
  * **Email**: `officer.delhi@esevaparivahan.org` (or check console/seed database)
  * **Password**: `password123`
* Go to the RTO Officer Console. Here, view pending documents and OCR mismatch flags side-by-side. Approve or reject documents.
* When a Driving License (DL) candidate finishes their test, enter their **PASS/FAIL** driving marks. Clearing the test auto-signs the Driving License onto the blockchain ledger and mails them the PDF.

### Step 5: Public Authenticity Verification
* Go to the **Verify License** portal page.
* Copy the license number generated in Step 3, paste it, and verify.
* The system displays masked details (privacy compliance) and executes the **Cryptographic Blockchain Seal Check**, confirming the record is 100% genuine and untampered on the ledger database.
