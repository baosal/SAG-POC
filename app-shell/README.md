# Angular 20 Project

A simple Angular 20 application with basic components and functionality.

## Project Structure

```
src/
├── app/
│   └── app.component.ts       # Main application component
├── index.html                  # Application entry point
├── main.ts                     # Application bootstrap
└── styles.scss                 # Global styles
```

## Installation

1. Install dependencies:
```bash
npm install
```

## Development

Run the development server:
```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Build

Build for production:
```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Testing

Run unit tests:
```bash
npm test
```

## Features

- **Greeting Component**: Enter your name and get a personalized greeting
- **Todo List**: Add and remove items from a dynamic todo list
- **Two-way Data Binding**: Using `[(ngModel)]` for reactive forms
- **Standalone Components**: Uses Angular 20's standalone component approach

## Technologies

- Angular 20
- TypeScript 5.5
- SCSS for styling
- Standalone Components (no NgModule required)
