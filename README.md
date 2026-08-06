<div align="center">
  <br />
  <h1>✨ Folio</h1>
  <p>
    <strong>A next-generation, AI-powered portfolio and resume builder for modern professionals.</strong>
  </p>
  <br />
</div>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#project-structure">Project Structure</a> •
  <a href="#contributing">Contributing</a>
</p>

---

## 🎯 About Folio

Folio is an advanced web application designed to help professionals craft perfect, ATS-friendly resumes tailored to their specific career goals. By combining a robust profile management system with AI capabilities, Folio allows you to seamlessly generate highly targeted resumes, calculate ATS compatibility scores, and export your work to pixel-perfect PDFs—all within an intuitive, modern workspace.

Whether you're targeting FAANG companies or building your first professional portfolio, Folio equips you with the right tools to stand out.

## ✨ Key Features

- **🧠 AI-Powered Tailoring**: Leverage context-aware AI to tailor your resume bullets, summaries, and experience highlights for specific job descriptions.
- **📊 ATS Scoring System**: Real-time resume evaluation to ensure your application gets past automated screeners.
- **📝 Comprehensive Profile Manager**: A centralized hub to manage your personal details, education, experience, projects, skills, and achievements.
- **👁️ Live Preview & Editing**: Instantly see your resume take shape with side-by-side editing and live preview capabilities.
- **📄 Pixel-Perfect PDF Export**: Industry-standard, clickable PDF generation utilizing robust templates (e.g., Harvard format).
- **📂 Multi-Resume Dashboard**: Maintain multiple versions of your resume tailored for different roles or industries.
- **⚡ Blazing Fast**: Built on Vite and React for a highly responsive, app-like experience.

## 🛠️ Tech Stack

**Frontend Framework**
- [React 18](https://reactjs.org/) - UI library
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vite](https://vitejs.dev/) - Build tool & dev server
- [React Router](https://reactrouter.com/) - Navigation & routing

**Styling & UI**
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Framer Motion](https://www.framer.com/motion/) - Fluid animations and transitions
- [Lucide React](https://lucide.dev/) - Beautiful, consistent iconography

**Backend & Data**
- [Supabase](https://supabase.com/) - Authentication, Database, and Edge Functions

**Core Utilities**
- `html2canvas` & `jspdf` - Reliable PDF generation
- `pdfjs-dist` - Advanced PDF rendering and manipulation

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Dhanam-patel/Folio.git
   cd Folio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Environment Variables**
   Create a `.env` file in the root directory and add your Supabase credentials and other required keys:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   # Add any required AI API keys (e.g., OpenAI)
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173` to see Folio in action!

## 📁 Project Structure

```text
Folio/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   ├── context/            # React Contexts (Profile, AI, Workspace, App)
│   ├── lib/                # Core libraries and utility functions
│   ├── types/              # TypeScript interfaces and type definitions
│   ├── views/              # Page-level components
│   │   ├── resume/         # Resume templates (e.g., HarvardResume.tsx)
│   │   ├── Onboarding.tsx  # Initial user setup
│   │   ├── ProfileEditor.tsx
│   │   ├── ResumesDashboard.tsx
│   │   ├── ResumePreview.tsx
│   │   └── Workspace.tsx
│   ├── App.tsx             # Main routing and application layout
│   └── main.tsx            # Application entry point
├── supabase/               # Supabase migrations and configuration
├── tailwind.config.js      # Tailwind styling configuration
└── vite.config.ts          # Vite build configuration
```

## 🤝 Contributing

We welcome contributions from the community! To contribute:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Please ensure your code passes all linting and type-checking before submitting:
```bash
npm run typecheck
npm run lint
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---
<div align="center">
  <i>Built with passion by developers, for developers.</i>
</div>
