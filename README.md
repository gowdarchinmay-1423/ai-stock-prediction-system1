# 📈 AI Stock Prediction and Portfolio Allocation System

An AI-powered web application designed to analyze Indian stock market data, predict stock price movements, and assist users in understanding portfolio allocation.

## 🚀 Live Demo

The application is deployed using Render.

- **Frontend:** [Open AI Stock Prediction System](https://finai-frontend-a95b.onrender.com)
- **Backend API:** [Backend Server](https://finai-backend-4ek0.onrender.com)

**Note:** The application is hosted on Render's free tier. Services may take some time to start after a period of inactivity.

## 📌 Project Overview

The AI Stock Prediction and Portfolio Allocation System uses Artificial Intelligence and machine learning concepts to analyze historical stock market data and generate stock price predictions.

The system provides an interactive interface where users can explore stock information, view prediction results, analyze market trends, and understand portfolio allocation.

The main objective of this project is to explore how AI and machine learning can be applied to financial data analysis and investment-related decision support.

## ✨ Key Features

- **Stock Price Prediction:** Uses an LSTM-based deep learning approach to predict stock prices.
- **Stock Market Analysis:** Helps analyze historical stock market data and price movements.
- **Interactive Dashboard:** Displays stock information and visualizations.
- **Portfolio Allocation:** Provides portfolio allocation analysis.
- **Data Visualization:** Presents stock trends and prediction results through charts.
- **Web-Based Interface:** Provides an interactive frontend connected to a backend service.

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | Supabase |
| AI / Deep Learning | LSTM |
| Data Visualization | Recharts |
| API Communication | Axios |
| Deployment | Render |
| Version Control | Git and GitHub |

## 🏗️ System Architecture

The project follows a frontend-backend architecture.

1. **Frontend:** Provides the user interface and displays stock analysis and prediction results.
2. **Backend:** Handles application requests and backend processing.
3. **AI Model:** Uses an LSTM-based approach for stock price prediction.
4. **Database:** Supabase is used for database-related functionality.
5. **Deployment:** Frontend and backend services are deployed separately using Render.

## 📂 Project Structure

```text
ai-stock-prediction-system1/
│
├── backend/              # Backend application
│
├── src/                  # Frontend source code
│
├── supabase/
│   └── schema/           # Database schema
│
├── assets/
│   └── .aistudio/        # Project assets
│
├── .env.example          # Example environment variables
├── .gitignore
├── package.json          # Project dependencies
├── bun.lock              # Dependency lock file
├── index.html
├── tsconfig.json
└── vite.config.ts
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm or Bun
- Git

### 1. Clone the repository

```bash
git clone https://github.com/gowdarchinmay-1423/ai-stock-prediction-system1.git
```

### 2. Navigate to the project directory

```bash
cd ai-stock-prediction-system1
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Configure environment variables

Refer to the `.env.example` file and configure the required environment variables.

Do not upload actual API keys, passwords, or secret credentials to GitHub.

### 5. Start the frontend

```bash
npm run dev
```

The application will be available at:

`http://localhost:3000`

**Note:** The backend may need to be configured and started separately. Refer to the backend folder for its setup requirements.

## 📚 What I Learned

Building this project helped me understand:

- How Artificial Intelligence can be applied to stock market analysis.
- How LSTM models are used for time-series prediction.
- How to work with historical stock market data.
- How frontend and backend applications communicate through APIs.
- How to integrate database services into a web application.
- How to visualize data using interactive charts.
- How to deploy web applications using Render.
- How to manage project code using Git and GitHub.

## 🔮 Future Enhancements

- Improve prediction performance through model experimentation.
- Add more technical indicators for stock analysis.
- Enhance portfolio risk analysis.
- Improve real-time market data integration.
- Add additional machine learning models for comparison.

## ⚠️ Disclaimer

This project is developed for educational and experimental purposes only. Stock market predictions are not guaranteed to be accurate. The application should not be considered financial advice or a recommendation to buy or sell securities. Always conduct independent research before making investment decisions.

## 👨‍💻 Author

**Chinmay**

GitHub: [gowdarchinmay-1423](https://github.com/gowdarchinmay-1423)

---

⭐ If you find this project interesting, feel free to explore the repository!
