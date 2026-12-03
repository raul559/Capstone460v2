# SkinAI Classifier (Capstone)

SkinAI Classifier is a demo web application designed to assist with the analysis of skin lesion images and provide AI-assisted conversational guidance. The system is intended for **educational and demonstration purposes only** and is **not a medical diagnosis tool**.

This project was developed as part of a Senior Capstone at Purdue University Fort Wayne.

---

## Tech Stack

- **Frontend:** React, Vite, React Router
- **Backend:** Python, Flask
- **AI Integration:** Google Gemini API
- **Styling:** Custom CSS (dark theme with gold accents)

---

## Project Structure

```
apps/
  mobile/        React Native (Expo) mobile app — active V2 development
legacy/
  v1-web/        React/Vite web frontend (V1, served by legacy/v1-node)
  v1-node/       Node/Express server: auth, image storage, serves legacy/v1-web
  v1-flask/      Python/Flask API: ML inference, expert system, chatbot
services/        FastAPI backend for V2 (see docs/architecture)
intelligence/    V2 ML and expert-system modules (see docs/architecture)
tests/           V2 unit/integration/contract/regression tests
docs/
  architecture/  V2 architecture brief
  v1/            V1 implementation and deployment docs
scripts/         Repo-wide maintenance scripts
```

See `CLAUDE.md` and `docs/architecture/V2_ARCHITECTURE.md` for the full
rationale and the target V2 architecture.

---

## Features

- Image upload interface for skin lesion analysis
- AI-powered chatbot for guided interaction
- Session-based chat history
- Modular frontend and backend architecture

---

## Disease Trained On
akiec   - Actinic keratosis
bcc     - Basal cell carcinoma
bkl     - Benign keratosis
df      - Dermatofibroma
mel     - Melanoma
nv      - Melanocytic nevi
vasc    - Vascular lesions

## Running the Project

- **V2 (mobile app and FastAPI):** see [`docs/v2/DEVELOPMENT.md`](docs/v2/DEVELOPMENT.md) for setup, tests, and manual testing.
- **V1 (web app):** see [`docs/v1/RUN.md`](docs/v1/RUN.md).

---

## Project Documentation

### Architecture

- [SkinAI V2 Architecture](docs/architecture/V2_ARCHITECTURE.md)
- [Repository Structure](docs/architecture/REPOSITORY_STRUCTURE.md)

### V2 Delivery and Learning

- [Implementation Plan](docs/v2/IMPLEMENTATION_PLAN.md)
- [Learning and Collaboration Protocol](docs/v2/LEARNING_AND_COLLABORATION.md)
- [Claude Session Prompt Template](docs/v2/SESSION_PROMPT_TEMPLATE.md)

---

 **Disclaimer:**  
This application is for demonstration and academic purposes only. It should not be used for real medical diagnosis or treatment decisions.
