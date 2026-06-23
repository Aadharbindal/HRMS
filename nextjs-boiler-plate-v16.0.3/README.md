# WorkFlow HRMS

A next-generation Human Resource Management System built with a mobile-first philosophy, delivering a dynamic, beautiful, and AI-assisted employee experience.

## Architecture
- **Frontend**: Next.js 14 (App Router), React 19, Tailwind CSS v4, shadcn/ui.
- **Backend APIs**: Modular Monolithic Architecture with .NET.
- **AI Integration**: Anthropic Claude 3.5 Sonnet via `@anthropic-ai/sdk`.
- **State Management**: React Context (RoleProvider), Redux Toolkit, Zustand.

## Getting Started

### 1. Prerequisites
- Node.js 18+
- Anthropic API Key (for HR Copilot)
- .NET 8 SDK (for the backend monolith)

### 2. Frontend Setup
1. Open the frontend directory:
   ```bash
   cd nextjs-boiler-plate-v16.0.3
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your environment:
   Make sure you have a `.env.local` or `.env.development.local` file with:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
   NEXT_PUBLIC_DISABLE_AUTH=true
   ANTHROPIC_API_KEY=your_actual_anthropic_api_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. View at [http://localhost:3000](http://localhost:3000)

### 3. Backend Setup
1. Open the backend directory:
   ```bash
   cd "HRMS_Modular_Monolithic_BolierPlate Without Git/HRMS_Modular_Monolithic_BolierPlate Without Git/API/HRMS.API"
   ```
2. Run the .NET API:
   ```bash
   dotnet run
   ```

## Features
- **Mobile-First App Shell**: Role-based routing with a native-feeling bottom navigation bar.
- **Attendance & Geofencing**: Clock-in with selfie validation or IP location.
- **AI Copilot**: Context-aware floating chat that helps users understand policies and navigate the system.
- **Performance & Goals**: Track OKRs, write reviews, and give continuous feedback.
- **Recruitment Pipeline**: Track candidates from application to offer.

## Running Tests
To ensure the codebase is strictly typed and follows best practices:
```bash
npx tsc --noEmit
npm run lint
```
