# 🎥 YT Analyzer: AI-Powered YouTube Intelligence

![YT Analyzer Banner](https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1200&auto=format&fit=crop)

YT Analyzer is a premium, AI-driven platform designed to transform raw YouTube data into actionable creative insights. Built with a modern tech stack, it provides deep analysis of transcripts, audience behavior, and content performance.

---

## ✨ Key Features

- **🧠 AI Deep Insights**: Leverages LLMs (LangChain + OpenAI) to analyze video transcripts and extract core themes, sentiment, and hooks.
- **📊 Interactive Dashboard**: A sleek, high-performance command center for tracking content metrics over time.
- **🎯 Audience Segmentation**: Advanced categorization of viewers to help creators tailor their content.
- **⏳ Timeline Analysis**: Breakdown of video performance markers across segments.
- **💎 Premium UI**: Built with Framer Motion for glassmorphism effects and smooth micro-interactions.
- **🗄️ Robust Data Layer**: Supabase-backed persistence with Drizzle ORM for type-safe database operations.

---

## 🛠️ Tech Stack

- **Frontend**: [Next.js 15](https://nextjs.org/) (App Router), [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **AI/LLM**: [LangChain](https://www.langchain.com/), OpenAI API
- **Backend/Database**: [Supabase](https://supabase.com/), [Drizzle ORM](https://orm.drizzle.team/)
- **Parsing**: PapaParse for high-speed CSV processing

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- A Supabase Project
- OpenAI API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/isitanand/ytanalyzer.git
   cd ytanalyzer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
   OPENAI_API_KEY=your_openai_key
   DATABASE_URL=your_postgres_connection_string
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

---

## 📸 Screenshots

| Dashboard | Analysis | Settings |
| :--- | :--- | :--- |
| ![Dashboard](https://images.unsplash.com/photo-1551288049-bbda3fc66857?w=400) | ![Analysis](https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400) | ![Settings](https://images.unsplash.com/photo-1551434678-e076c223a692?w=400) |

---

## 📄 License

MIT © [Anand Choubey](https://github.com/isitanand)
