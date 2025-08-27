# Job Post Manager

A React + Node.js application for managing job posts with keyword analysis functionality.

## Features

- **Job Management**: Add job posts with title and description
- **Data Persistence**: Jobs are saved to `jobs.json` file
- **AI-Powered Keyword Analysis**: Advanced NLP analysis with intelligent insights
- **Smart Recommendations**: AI-generated suggestions for job posting optimization
- **Entity Recognition**: Automatic extraction of skills, technologies, and industries
- **Clean UI**: Modern interface built with Tailwind CSS
- **Real-time Updates**: Jobs list updates automatically after adding/clearing

## Tech Stack

- **Frontend**: React 18, Tailwind CSS
- **Backend**: Node.js, Express
- **AI/NLP**: Natural, Compromise, Stopword libraries
- **Data Storage**: JSON file (`jobs.json`)
- **Styling**: Tailwind CSS with responsive design

## Project Structure

```
count/
├── server.js              # Express server with API endpoints
├── package.json           # Backend dependencies
├── jobs.json             # Job data storage (auto-created)
├── client/               # React frontend
│   ├── src/
│   │   ├── App.js        # Main application component
│   │   ├── index.js      # React entry point
│   │   ├── index.css     # Tailwind CSS imports
│   │   └── App.css      # Custom styles
│   ├── public/
│   │   └── index.html    # HTML template
│   ├── package.json      # Frontend dependencies
│   ├── tailwind.config.js # Tailwind configuration
│   └── postcss.config.js # PostCSS configuration
└── README.md             # This file
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install backend dependencies:**

   ```bash
   npm install
   ```

2. **Install frontend dependencies:**

   ```bash
   cd client
   npm install
   cd ..
   ```

3. **Start the backend server:**

   ```bash
   npm run dev
   ```

   The server will run on http://localhost:5000

4. **Start the React frontend (in a new terminal):**
   ```bash
   npm run client
   ```
   The app will open in your browser at http://localhost:3000

### Alternative: Run both simultaneously

```bash
npm run dev & npm run client
```

## API Endpoints

- `GET /api/jobs` - Fetch all jobs
- `POST /api/jobs` - Add a new job
- `DELETE /api/jobs` - Clear all jobs
- `PUT /api/jobs/update` - Update jobs list (used for individual deletions)
- `GET /api/analyze` - AI-powered analysis with insights, recommendations, and entity extraction

## Usage

1. **Adding Jobs**: Fill in the job title and description, then click "Save Job"
2. **Viewing Jobs**: All saved jobs appear in the list below the form
3. **Keyword Analysis**: Click "Keyword Analysis" to see word frequency across all job descriptions
4. **Clearing Jobs**: Use "Clear All" to remove all jobs (with confirmation)

## Data Format

Jobs are stored in `jobs.json` with the following structure:

```json
[
  {
    "title": "Software Engineer",
    "description": "We are looking for a skilled developer..."
  }
]
```

## Features in Detail

### Job Form

- Two input fields: Job Title and Job Description
- Form validation (both fields required)
- Clean, responsive design with Tailwind CSS

### Job List

- Displays all saved jobs
- Job titles in bold, descriptions in smaller text
- Hover effects and clean spacing
- Shows total job count

### AI-Powered Keyword Analysis

- **Advanced NLP Processing**: Uses Natural Language Processing for intelligent text analysis
- **Entity Recognition**: Automatically identifies skills, technologies, industries, and experience levels
- **Smart Filtering**: Removes stopwords and irrelevant terms using AI algorithms
- **Trending Technologies**: Identifies and ranks popular technologies across job postings
- **Industry Focus**: Analyzes sector-specific patterns and focus areas
- **Skill Gap Analysis**: Identifies missing or underrepresented skills in your job postings
- **AI Recommendations**: Provides actionable suggestions for job posting optimization
- **Multi-dimensional Insights**: Dashboard with metrics, charts, and intelligent recommendations

### Action Buttons

- **Save Job**: Adds new job to the list
- **Keyword Analysis**: Performs analysis on all jobs
- **Clear All**: Removes all jobs with confirmation dialog

## Development

- **Backend**: Uses nodemon for auto-restart during development
- **Frontend**: React development server with hot reload
- **API Proxy**: Frontend proxies API calls to backend (localhost:5000)

## Production Build

To build for production:

```bash
cd client
npm run build
```

The built files will be in `client/build/` directory.

## Troubleshooting

- **Port conflicts**: Ensure ports 3000 and 5000 are available
- **CORS issues**: Backend includes CORS middleware for development
- **File permissions**: Ensure the app can read/write to `jobs.json`

## License

MIT License
