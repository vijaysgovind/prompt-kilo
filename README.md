# Task Breakdown
**Important:** Read this document before getting started with the project and resolve the queries before start of the hands on session. The instructor will only help to solve AI related issues.

## App Minimum Viable Product (MVP) Requirements
- Your task is to create a simple TODO app called `gyoza` with add, edit, delete capability.
- The tasks are persisted in the SQLite Database.
- The TODO items can be of three priorities - High, Medium, Low
- You should be able to assign a `TODO By` Date to each todo items
- There should be a check box which once checked, will cross out the TODO item (This is NOT Delete)
- You should think of a logical sorting order that will make sense to the end user
- The application needs to be mobile friendly
- Feel free to do whatever you want after the MVP is developed, but whatever is done has to be done properly

## Challenge
- Use the least number of prompts to develop the MVP (Quality of prompts and Quality of instructions in `GEMINI.md`)
- Don't use any other external sources (Quality of prompts and Quality of instructions in `GEMINI.md`)

##  Create a `KILO.md` and define the following sections for AI Reference
- `AI Persona` for the AI to follow for developing frontend and backend (**Hint:** the AI needs to act like a fullstack developer)
- `Technology Stack` to be used including version of nodejs and python to use (**Hint:** Refer to the "## App Constraints" section for a start)
- `App Functionality` to be implemented by the AI
- `API Structure` in JSON as reference for all CRUD operation
- `Your Task` section where you explain what the AI tool is supposed to do

## App Constraints
- Use only python for backend and react for frontend.
    - nodejs 22.xx.yy is already installed. If needed use `nvm install` tool to install required version for the project
        - Feel free to use react or vue or angular for frontend
        - allow the AI to install the required packages using npm
        - Use tailwind CSS for styling
    - python version 3.13.yy is already installed. If needed use `uv python install` tool to install required version for the project
        - Use FastAPI for backend API development
        - Allow the AI to install the required packages using pip or uv
    - Data needs to be pesisted with SQLite Database with SQLAlchemy ORM (**Hint:** sqlite can be used via python directly)
        - Ensure that all transactions are ACID compliant
        - All Database operations **MUST** be handled using SQLAlchemy ORM
        - If the database doesn't exist, the backend must create it automatically
    - Use local environment for node / virtual environments for python for the development

## Testing Considerations
- Testing of the backend application to be done in two ways
    1. Automatically by the AI by using `curl` from `zsh` on Linux (developer instances run Linux)
    2. Using the frontend manually like an end user