# ResumeAI Career Pro
 
Build a complete, production-ready full-stack web application called:

"ResumeAI – AI Resume Analyzer & Career Assistant"

TAGLINE:

"Analyze. Improve. Get Hired."

The application should be a modern AI-powered resume analysis platform where users can upload their resume, provide a job description, receive an ATS-style compatibility score, identify missing skills, get detailed improvement suggestions, and interact with an integrated AI career chatbot that understands their uploaded resume and analysis.

IMPORTANT:

Do NOT create a simple demo or static frontend.

Build the complete working application with:

- Modern responsive frontend

- Complete backend

- Database

- Authentication

- Resume upload

- PDF/DOCX parsing

- NLP processing

- Resume analysis

- Job description matching

- ATS score

- Skill extraction

- Missing skill detection

- AI-generated suggestions

- AI chatbot

- Chat history

- Dashboard

- Analysis history

- Profile/settings

- Error handling

- Loading states

- Empty states

- API integration

- Secure file handling

- Proper project structure

- README

- Environment variable configuration

==================================================

1. TECHNOLOGY STACK

==================================================

Use the following stack:

FRONTEND:

- React.js

- TypeScript

- Vite

- Tailwind CSS

- shadcn/ui

- Lucide React icons

- React Router

- TanStack Query

- Recharts

- Axios

BACKEND:

- Python

- FastAPI

- Pydantic

- SQLAlchemy

- PostgreSQL

AI/NLP:

- Python

- spaCy

- scikit-learn

- NLTK where useful

- sentence-transformers for semantic similarity

- LLM API integration for advanced analysis and chatbot

DOCUMENT PROCESSING:

- PyMuPDF / fitz for PDF

- python-docx for DOCX

- OCR fallback architecture for scanned PDFs if possible

AUTHENTICATION:

- JWT authentication

- bcrypt/password hashing

- Protected routes

STORAGE:

- Store uploaded resumes securely

- Store resume metadata in PostgreSQL

- Do not expose private uploaded files publicly

OPTIONAL:

- Redis for caching/rate limiting if practical

==================================================

2. APPLICATION BRANDING

==================================================

Application name:

ResumeAI

Tagline:

"Analyze. Improve. Get Hired."

Design style:

- Professional

- Premium

- Modern SaaS

- AI-focused

- Clean

- Minimal

- Suitable for students and professionals

Color direction:

- Dark navy / black primary theme

- White/light cards

- Professional blue/purple AI accents

- Use gradients sparingly

- Excellent contrast

- No excessive animations

Create a polished logo/icon for ResumeAI using a combination of:

- Resume/document

- AI/spark

- Checkmark

The UI should look like a real startup product, not a college project.

==================================================

3. MAIN FEATURES

==================================================

Implement these core modules:

1. Landing Page

2. User Registration

3. User Login

4. Dashboard

5. Resume Upload

6. Resume Parser

7. Resume Preview

8. Job Description Input

9. AI Resume Analysis

10. ATS Compatibility Score

11. Skill Extraction

12. Missing Skills

13. Keyword Analysis

14. Experience Analysis

15. Education Analysis

16. Project Analysis

17. Resume Formatting Analysis

18. Improvement Suggestions

19. AI Resume Rewriter

20. AI Career Chatbot

21. Chat History

22. Analysis History

23. User Profile

24. Settings

25. Logout

26. Error handling

27. Loading states

28. Responsive mobile UI

==================================================

4. LANDING PAGE

==================================================

Create an attractive landing page.

Navbar:

- ResumeAI logo

- Features

- How It Works

- Pricing (UI only for now)

- Login

- Get Started

Hero section:

Heading:

"Turn Your Resume Into Your Career Advantage"

Subheading:

"Analyze your resume with AI, discover missing skills, optimize it for ATS systems, and get personalized career guidance."

Buttons:

- Analyze My Resume

- Try AI Career Assistant

Hero visual:

Create a dashboard preview showing:

- ATS score

- Skills

- Job match

- AI recommendations

Features section:

Feature cards:

- AI Resume Analysis

- ATS Optimization

- Skill Gap Detection

- Job Matching

- AI Career Assistant

- Resume Improvement

How it works:

Step 1:

Upload Resume

Step 2:

Add Job Description

Step 3:

AI analyzes your profile

Step 4:

Get actionable recommendations

Step 5:

Ask the AI Career Assistant

Add testimonials UI using realistic placeholder data.

Add CTA:

"Ready to improve your resume?"

Footer:

- ResumeAI

- About

- Features

- Privacy

- Terms

- GitHub

- Contact

==================================================

5. AUTHENTICATION

==================================================

Create:

/register

/login

Registration fields:

- Full name

- Email

- Password

- Confirm password

Login:

- Email

- Password

Validation:

- Required fields

- Valid email

- Minimum password length

- Password confirmation

Backend:

- Hash passwords using bcrypt

- Store users in PostgreSQL

- Generate JWT access token

- Protect private API routes

After login:

Redirect to /dashboard

Implement logout.

Do not store passwords in plain text.

==================================================

6. DASHBOARD

==================================================

Dashboard should contain:

Sidebar:

- Dashboard

- Resume Analyzer

- My Resumes

- Analysis History

- AI Career Assistant

- Profile

- Settings

- Logout

Top bar:

- Search

- Notification icon

- User avatar

- User name

Dashboard cards:

Total Resumes

Analyses Completed

Average ATS Score

Skills Identified

Main section:

"Recent Analyses"

Each analysis should show:

- Resume name

- Job title

- ATS score

- Date

- View Analysis button

Add quick action:

"+ Analyze New Resume"

==================================================

7. RESUME UPLOAD

==================================================

Create a professional upload interface.

Allow:

- PDF

- DOCX

Maximum file size:

10 MB

Drag and drop upload.

Show:

- File name

- File type

- File size

- Upload progress

- Remove button

- Analyze button

Validate:

- File type

- File size

- Empty files

- Corrupted documents

Backend should securely process uploaded files.

Never execute uploaded files.

==================================================

8. RESUME PARSING

==================================================

Extract:

Personal information:

- Name

- Email

- Phone

- Location

- LinkedIn

- GitHub

- Portfolio

Education:

- Degree

- University

- Dates

- GPA if available

Experience:

- Company

- Role

- Dates

- Responsibilities

- Achievements

Skills:

- Programming languages

- Frameworks

- Libraries

- Databases

- Cloud

- AI/ML

- Tools

Projects:

- Project name

- Description

- Technologies

Certifications:

- Certification name

- Organization

- Date

Achievements:

- Awards

- Competitions

- Publications

Use NLP and rule-based extraction.

Do not hallucinate extracted information.

If information is missing, return null or "Not detected".

==================================================

9. JOB DESCRIPTION

==================================================

Allow user to paste a job description.

Fields:

Job Title

Company (optional)

Job Description

Example:

"Machine Learning Engineer

Requirements:

Python

Machine Learning

TensorFlow

SQL

AWS

Docker

..."

Add:

"Analyze Resume"

button.

Also allow saving job descriptions.

==================================================

10. ATS SCORE

==================================================

Create a score from 0–100.

Do NOT pretend to replicate proprietary ATS software.

Call it:

"ATS Compatibility Score"

Calculate score using multiple measurable components.

Example weighting:

Keyword Match: 30%

Skills Match: 25%

Experience Relevance: 15%

Education Match: 10%

Project Relevance: 10%

Resume Structure: 5%

Achievement/Impact: 5%

Show:

Overall Score:

87/100

Then display:

Keyword Match:

90%

Skills Match:

84%

Experience Relevance:

88%

Education:

100%

Projects:

80%

Structure:

95%

Use a circular progress visualization.

Score categories:

80–100:

Excellent

60–79:

Good

40–59:

Needs Improvement

0–39:

Poor Match

Explain that this is an AI-generated compatibility estimate and not a guarantee of ATS performance.

==================================================

11. SKILL EXTRACTION

==================================================

Extract skills from:

Resume

Job Description

Categorize:

Programming

Frontend

Backend

Database

Cloud

AI/ML

Data Science

DevOps

Tools

Soft Skills

Example:

Resume Skills:

Python

React

SQL

TensorFlow

Job Skills:

Python

PyTorch

SQL

AWS

Docker

Display:

Matched Skills:

Python

SQL

Missing Skills:

PyTorch

AWS

Docker

Extra Skills:

React

TensorFlow

==================================================

12. SKILL GAP ANALYSIS

==================================================

Create a dedicated section:

"Your Skill Gap"

Show:

High Priority:

AWS

Docker

Medium Priority:

PyTorch

Low Priority:

Kubernetes

For each missing skill show:

Skill

Importance

Why it matters

Recommended learning path

Example:

AWS

High Priority

"Cloud deployment experience is mentioned in the job description."

Recommended path:

1. AWS fundamentals

2. EC2

3. S3

4. IAM

5. Deploy ML model

==================================================

13. KEYWORD ANALYSIS

==================================================

Compare resume keywords against job description.

Show:

Matched keywords

Missing keywords

Overused keywords

Recommended keywords

Important:

Do not encourage keyword stuffing.

Provide natural suggestions.

==================================================

14. RESUME QUALITY ANALYSIS

==================================================

Analyze:

- Resume length

- Section organization

- Contact information

- Professional summary

- Skills section

- Experience section

- Projects

- Education

- Certifications

- Quantifiable achievements

- Action verbs

- Repetition

- Grammar indicators

- Formatting consistency

Show:

Strengths

Weaknesses

Recommendations

==================================================

15. ACHIEVEMENT ANALYSIS

==================================================

Detect weak statements.

Example:

Weak:

"Worked on website development."

Suggested:

"Developed and deployed a responsive React-based website, improving lead generation by X%."

IMPORTANT:

Never invent numbers.

If the user has not provided measurable metrics, suggest placeholders such as:

"[Add measurable impact if available]"

==================================================

16. AI RESUME REWRITER

==================================================

Allow users to select a resume section.

Options:

- Professional Summary

- Experience

- Projects

- Skills description

- Achievement

- Cover Letter

Buttons:

"Improve with AI"

"Make More Professional"

"Make ATS Friendly"

"Make Concise"

"Generate Stronger Version"

Show:

Original

AI Improved Version

Allow:

"Copy"

"Apply Changes"

Never invent:

- companies

- degrees

- technologies

- achievements

- statistics

- job experience

==================================================

17. AI CAREER CHATBOT

==================================================

This is a CORE FEATURE.

Create a chat interface called:

"ResumeAI Career Assistant"

The chatbot should understand the user's:

- Uploaded resume

- Extracted skills

- Job description

- ATS score

- Missing skills

- Analysis results

Example questions:

"Why is my ATS score low?"

"What skills am I missing?"

"How can I improve my projects section?"

"Rewrite my professional summary."

"Am I suitable for this job?"

"What should I learn next?"

"Give me interview questions based on my resume."

"What projects should I build?"

"How should I prepare for this job?"

"What are the weaknesses in my resume?"

The chatbot should answer based on the user's actual resume and analysis.

==================================================

18. CHATBOT ARCHITECTURE

==================================================

Backend endpoint:

POST /api/chat

Request:

{

  "message": "...",

  "resume_id": "...",

  "analysis_id": "..."

}

The backend should construct context from:

Resume data

Job description

Analysis

Skills

Missing skills

ATS score

Then send the relevant context to the LLM.

Use a system prompt that instructs the AI:

"You are ResumeAI Career Assistant. You provide accurate, practical career guidance based on the user's uploaded resume and analysis. Never invent information about the user. If information is unavailable, explicitly say that it is unavailable. Do not fabricate experience, skills, achievements, companies, education, metrics, or certifications."

Store chat messages in PostgreSQL.

Tables:

chat_sessions

chat_messages

Allow:

- New Chat

- Rename Chat

- Delete Chat

- Chat history

==================================================

19. CHATBOT UI

==================================================

Create a beautiful modern chat interface.

Left panel:

Previous conversations

Main:

Chat messages

User message:

Right aligned

AI:

Left aligned

Input:

"Ask anything about your resume..."

Buttons:

- Send

- Attach resume

- Clear chat

Suggested prompts:

"Analyze my resume"

"What should I improve?"

"Find my skill gaps"

"Prepare me for this job"

"Give me interview questions"

Add typing/loading animation.

Handle API failures gracefully.

==================================================

20. ANALYSIS RESULT PAGE

==================================================

Create:

/analysis/:id

Top:

Resume name

Job title

Analysis date

Large ATS score.

Sections:

1. Overall Score

2. Score Breakdown

3. Matched Skills

4. Missing Skills

5. Keyword Analysis

6. Resume Strengths

7. Resume Weaknesses

8. Experience Analysis

9. Project Analysis

10. Education Analysis

11. Formatting Analysis

12. AI Recommendations

13. Resume Rewriter

14. Ask AI Assistant

Use charts where useful.

Use Recharts.

==================================================

21. RESUME HISTORY

==================================================

Create:

/resumes

Display uploaded resumes.

Each card:

Resume name

Upload date

Version

Latest ATS score

Number of analyses

Actions:

View

Analyze

Rename

Delete

==================================================

22. ANALYSIS HISTORY

==================================================

Create:

/history

Display previous analyses.

Columns:

Resume

Job

ATS Score

Date

Status

View

Add sorting and filtering.

==================================================

23. DATABASE DESIGN

==================================================

PostgreSQL tables:

users

id

name

email

password_hash

created_at

updated_at

resumes

id

user_id

filename

file_path

file_type

file_size

parsed_text

parsed_data

created_at

updated_at

job_descriptions

id

user_id

title

company

description

created_at

analyses

id

user_id

resume_id

job_description_id

ats_score

keyword_score

skills_score

experience_score

education_score

project_score

structure_score

analysis_result

created_at

chat_sessions

id

user_id

title

created_at

updated_at

chat_messages

id

session_id

role

content

created_at

==================================================

24. API DESIGN

==================================================

Create REST APIs.

Authentication:

POST /api/auth/register

POST /api/auth/login

GET /api/auth/me

Resume:

POST /api/resumes/upload

GET /api/resumes

GET /api/resumes/{id}

DELETE /api/resumes/{id}

Job descriptions:

POST /api/jobs

GET /api/jobs

GET /api/jobs/{id}

DELETE /api/jobs/{id}

Analysis:

POST /api/analysis

GET /api/analysis

GET /api/analysis/{id}

DELETE /api/analysis/{id}

AI:

POST /api/ai/rewrite

POST /api/chat

Dashboard:

GET /api/dashboard/stats

Profile:

GET /api/profile

PUT /api/profile

==================================================

25. AI ANALYSIS PIPELINE

==================================================

Implement this pipeline:

STEP 1:

Upload resume.

STEP 2:

Extract text.

STEP 3:

Clean text.

STEP 4:

Parse sections.

STEP 5:

Extract entities and skills.

STEP 6:

Parse job description.

STEP 7:

Extract job requirements.

STEP 8:

Normalize skills.

Example:

"Machine Learning"

"ML"

should be treated as related terms where appropriate.

STEP 9:

Calculate keyword similarity.

STEP 10:

Calculate semantic similarity using sentence-transformers.

STEP 11:

Calculate skill match.

STEP 12:

Analyze experience relevance.

STEP 13:

Analyze projects.

STEP 14:

Analyze education.

STEP 15:

Analyze resume structure.

STEP 16:

Generate final recommendations using LLM.

==================================================

26. AI MODEL ARCHITECTURE

==================================================

Separate deterministic analysis from LLM analysis.

Use Python/scikit-learn/sentence-transformers for measurable scoring.

Use LLM only for:

- Natural-language recommendations

- Rewriting

- Explanation

- Chatbot

- Career advice

Do NOT allow the LLM alone to determine every score.

This makes the system more reliable and explainable.

Create a service:

backend/app/services/resume_analyzer.py

And:

backend/app/services/llm_service.py

And:

backend/app/services/resume_parser.py

And:

backend/app/services/skill_extractor.py

And:

backend/app/services/scoring_service.py

==================================================

27. FALLBACK MODE

==================================================

The application should still function if the LLM API key is missing.

Implement:

DEMO / FALLBACK MODE

When no LLM API key exists:

- Resume parsing still works

- Skill extraction still works

- ATS score still works

- Keyword matching still works

- Basic recommendations still work

- Chatbot displays a clear message that an AI provider must be configured for generative responses

Do not crash the application.

==================================================

28. ENVIRONMENT VARIABLES

==================================================

Create:

.env.example

Include:

DATABASE_URL=

JWT_SECRET=

LLM_API_KEY=

LLM_MODEL=

FRONTEND_URL=

BACKEND_URL=

Never hardcode API keys.

Never commit .env.

Create .gitignore.

==================================================

29. SECURITY

==================================================

Implement:

- Password hashing

- JWT authentication

- Protected endpoints

- Input validation

- File type validation

- File size validation

- Secure file names

- User ownership validation

- SQL injection protection through SQLAlchemy

- CORS configuration

- Rate limiting architecture

- No API keys in frontend

- No sensitive information in logs

Users must only be able to access their own resumes, analyses and chats.

==================================================

30. ERROR HANDLING

==================================================

Create professional error handling.

Examples:

Invalid login:

"Invalid email or password."

Invalid file:

"Please upload a PDF or DOCX file."

Large file:

"File size must be below 10 MB."

Parsing error:

"We couldn't read this document. Please upload another file."

AI unavailable:

"AI analysis is temporarily unavailable. Basic resume analysis is still available."

No job description:

"Add a job description to calculate job-specific compatibility."

Show toast notifications.

==================================================

31. LOADING STATES

==================================================

Create skeleton loaders.

During analysis:

Step 1:

Uploading resume...

Step 2:

Extracting content...

Step 3:

Analyzing skills...

Step 4:

Comparing with job description...

Step 5:

Generating recommendations...

Step 6:

Finalizing report...

Show progress indicator.

==================================================

32. RESPONSIVE DESIGN

==================================================

Must work on:

Desktop

Laptop

Tablet

Mobile

Sidebar becomes mobile drawer.

Charts resize properly.

Chat interface must be usable on mobile.

Upload area must work on mobile.

==================================================

33. ACCESSIBILITY

==================================================

Implement:

- Semantic HTML

- Keyboard navigation

- Accessible buttons

- Labels

- ARIA where appropriate

- Good color contrast

- Focus states

==================================================

34. PROJECT STRUCTURE

==================================================

Use:

resume-ai/

│

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   ├── pages/

│   │   ├── layouts/

│   │   ├── hooks/

│   │   ├── services/

│   │   ├── contexts/

│   │   ├── types/

│   │   └── utils/

│   ├── package.json

│   └── vite.config.ts

│

├── backend/

│   ├── app/

│   │   ├── main.py

│   │   ├── config.py

│   │   ├── database.py

│   │   ├── models/

│   │   ├── schemas/

│   │   ├── routes/

│   │   ├── services/

│   │   ├── middleware/

│   │   └── utils/

│   ├── requirements.txt

│   └── .env.example

│

├── uploads/

│   └── .gitkeep

│

├── README.md

├── .gitignore

└── docker-compose.yml

==================================================

35. FRONTEND PAGES

==================================================

Create:

/

/login

/register

/dashboard

/resumes

/resumes/upload

/analysis/:id

/history

/chat

/profile

/settings

==================================================

36. DASHBOARD VISUALIZATION

==================================================

Use charts for:

ATS score

Skill match

Keyword match

Experience relevance

Create radar/bar charts where useful.

Avoid unnecessary charts.

The dashboard should look clean.

==================================================

37. DEMO DATA

==================================================

Provide sample resume and sample job description for testing.

Create a demo mode that allows the user to experience the application without uploading a real resume if practical.

Clearly label demo data.

==================================================

38. TESTING

==================================================

Create backend tests for:

Registration

Login

JWT

Resume upload

Resume parsing

Skill extraction

ATS scoring

Analysis

Chat API

Create frontend tests for important components if practical.

==================================================

39. README

==================================================

Create a professional README containing:

Project overview

Features

Tech stack

Architecture

Screenshots section placeholder

Installation

Frontend setup

Backend setup

PostgreSQL setup

Environment variables

How to run

API documentation

Database structure

AI architecture

Security

Future improvements

Include commands.

Example:

Frontend:

npm install

npm run dev

Backend:

python -m venv venv

pip install -r requirements.txt

uvicorn app.main:app --reload

==================================================

40. API DOCUMENTATION

==================================================

FastAPI should automatically provide:

/docs

and:

/redoc

Ensure all API routes have descriptions and response models.

==================================================

41. UI DETAILS

==================================================

Use reusable components:

Button

Card

Modal

Dialog

Input

Textarea

Select

Dropdown

Badge

Progress

Tabs

Toast

Skeleton

FileUploader

ScoreCard

SkillBadge

AnalysisSection

ChatMessage

ChatInput

Maintain consistent spacing.

Use rounded cards.

Use subtle shadows.

Use professional typography.

Do not overcrowd the interface.

==================================================

42. IMPORTANT AI SAFETY / ACCURACY RULES

==================================================

The AI must NEVER fabricate:

- Work experience

- Education

- Skills

- Certifications

- Companies

- Job titles

- Achievements

- Performance metrics

- Project results

If information is missing:

Say:

"Not detected in the uploaded resume."

For rewritten content, preserve factual information.

If suggesting a metric:

Use:

"[Add measurable impact if available]"

==================================================

43. FUTURE-READY ARCHITECTURE

==================================================

Design the architecture so these can be added later:

- Multiple resume versions

- Cover letter generator

- Interview simulator

- LinkedIn profile optimizer

- Job recommendation engine

- Job board integrations

- Resume PDF export

- Premium subscriptions

- Email notifications

- Vector database/RAG

- Resume comparison

- Career roadmap

Do not implement these unless required for the core application.

==================================================

44. FINAL QUALITY REQUIREMENT

==================================================

Before considering the project complete:

1. Verify frontend builds successfully.

2. Verify backend starts successfully.

3. Verify database connection.

4. Verify registration.

5. Verify login.

6. Verify JWT protection.

7. Verify resume upload.

8. Verify PDF parsing.

9. Verify DOCX parsing.

10. Verify skill extraction.

11. Verify job description processing.

12. Verify ATS scoring.

13. Verify analysis page.

14. Verify AI recommendations.

15. Verify chatbot.

16. Verify chat history.

17. Verify dashboard.

18. Verify logout.

19. Verify mobile responsiveness.

20. Verify error handling.

Do not leave major buttons as placeholders.

Do not create fake functionality that looks functional but does nothing.

If an external API requires an API key, implement the complete integration and provide a clear .env.example configuration.

==================================================

45. FINAL OUTPUT

==================================================

After building the application, provide:

1. Complete project structure

2. All source code

3. Database schema

4. API documentation

5. Environment variable instructions

6. Installation instructions

7. Run instructions

8. Testing instructions

9. Deployment instructions

10. Explanation of how the AI analysis works

11. Explanation of ATS score calculation

12. Explanation of chatbot architecture

13. List of future improvements

Make the application production-quality, responsive, secure, modular, maintainable and visually polished.

MOST IMPORTANT:

Build the complete working application end-to-end rather than only generating UI mockups.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c5839f52-7fda-4a43-bb42-449fc6b2f840).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
