# BlueCone Mapper — Developer Documentation

## 1. Project Overview

This project is a **static web application** where users can interact with an **ellipse** on the screen using keyboard controls. The user can modify the ellipse’s **size, ellipticity, and rotation** in real time.

The application runs entirely in the browser and does **not require a backend server**.

The project is intended to:

* demonstrate interactive browser programming
* practice **DOM manipulation**
* practice **TypeScript development**
* provide a deployable public project for a developer portfolio
* illustrate how a static application can store user-generated data locally

---

# 2. Technology Stack

| Technology   | Purpose                                 |
| ------------ | --------------------------------------- |
| HTML         | Page structure                          |
| CSS          | Styling and layout                      |
| TypeScript   | Application logic                       |
| JavaScript   | Compiled output executed by the browser |
| Git          | Version control                         |
| GitHub       | Code hosting                            |
| GitHub Pages | Static website deployment               |

TypeScript code is compiled to JavaScript before deployment.

---

# 3. Application Features

## Pages

### 1. Welcome Page

Route:

```
/index.html
```

Purpose:

* introduce the application
* provide navigation to other pages
* allow the user to select which **eye** is being tested (Left / Right)

The selected eye will be stored locally and associated with saved ellipse configurations.

---

### 2. How It Works Page

Route:

```
/how-it-works.html
```

Purpose:

* explain the ellipse controls
* describe keyboard interactions
* make sure the user have powered on the foveascope
* Show what the user should see and explain the maxwell spot
* explain the purpose of saving configurations

Example instructions:

```
+/- keys change ellipse size
left/right Arrow keys adjust ellipticity
left/right Arrow keys rotate the ellipse
Press "Save Current Settings" to store the configuration
```

---

### 3. Ellipse Interaction Page

Route:

```
/ellipse.html
```

Purpose:

Display an **interactive ellipse** whose parameters can be controlled via keyboard input.

### Editable parameters

The ellipse has three adjustable properties:

| Parameter   | Description                                |
| ----------- | ------------------------------------------ |
| Size        | overall scale of the ellipse               |
| Ellipticity | ratio between horizontal and vertical axes |
| Rotation    | orientation of the ellipse                 |

The ellipse is rendered using a styled HTML element.

Example representation:

```
<div id="ellipse"></div>
```

The ellipse is styled using CSS properties such as:

```
width
height
border-radius
transform: rotate()
```

---

### Keyboard Controls

| Key       | Action                          |
| --------- | ------------------------------- |
| +   | Increase ellipse size           |
| - | Decrease ellipse size           |
| ArrowUp         | Increase ellipticity            |
| ArrowDown         | Decrease ellipticity            |
| ArrowLeft         | Rotate ellipse counterclockwise |
| ArrowRight         | Rotate ellipse clockwise        |

Constraints:

| Parameter         | Minimum | Maximum |
| ----------------- | ------- | ------- |
| Size              | 20px    | 400px   |
| Ellipticity ratio | 0.3     | 3       |
| Rotation          | 0°      | 360°    |

---

### Layout Toggle Button

A button labeled for example:

```
Change Layout
```

will modify the **visual layout surrounding the ellipse**.

Possible layout variations:

* dark vs light background
* reference grid around ellipse
* centered vs offset ellipse
* additional visual guides

This feature helps users evaluate the ellipse appearance in different contexts.

---

### Save Settings Button

A button labeled:

```
Save Current Settings
```

stores the current ellipse parameters in local storage.

Saved parameters:

* size
* ellipticity
* rotation
* selected eye (left/right)
* number of saved tests


---
### 4. Questionnaire Page (Optional)

Route:

```
/questionnaire.html
```

Purpose:

Collect user feedback about:

* usability
* perceived difficulty
* clarity of instructions

Answers are stored locally.

---

### 5. Dashboard Page

Route:

```
/dashboard.html
```

Purpose:

Display saved ellipse configurations and user statistics. Loads saved parameters and display ellipse for left eye and ellipse for right eye. Superimpose all ellipses saved. Below, a plot with parameters values distribution for left and right eye.

Example data shown:

* number of saved tests
* last saved ellipse configuration
* distribution of configurations

---

# 4. Functional Requirements

## Ellipse Rendering

The ellipse is displayed using CSS styling applied to a `div`.

Example base style:

```
#ellipse {
  width: 120px;
  height: 80px;
  border-radius: 50%;
  background-color: blue;
}
```

Rotation is applied using CSS transforms.

```
transform: rotate(45deg)
```

---

## Parameter Model

The application maintains an internal state:

```
{
  size: number
  ellipticity: number
  rotation: number
}
```

These parameters determine the final ellipse geometry.

---

## State Updates

Keyboard events modify state values.

Example logic:

```
ArrowUp → size += step
ArrowDown → size -= step
A → increase ellipticity
D → decrease ellipticity
Q → rotation -= step
E → rotation += step
```

After each change, the DOM element is updated.

---

# 5. Data Storage

Data persistence uses **browser local storage**.

Stored object example:

```json
{
  "eye": "left",
  "savedTests": 3,
  "tests": [
    {
      "size": 150,
      "ellipticity": 1.4,
      "rotation": 25
    },
    {
      "size": 200,
      "ellipticity": 0.8,
      "rotation": 80
    }
  ]
}
```

Stored values:

| Field      | Description                           |
| ---------- | ------------------------------------- |
| eye        | left or right eye                     |
| savedTests | number of saved configurations        |
| tests      | array of saved ellipse configurations |

---

# 6. Project Architecture

```
ellipse-control-app/
│
├── index.html
├── how-it-works.html
├── ellipse.html
├── questionnaire.html
├── dashboard.html
│
├── css/
│   └── style.css
│
├── ts/
│   ├── navigation.ts
│   ├── ellipse.ts
│   ├── storage.ts
│   ├── questionnaire.ts
│   └── dashboard.ts
│
├── js/
│   ├── navigation.js
│   ├── ellipse.js
│   ├── storage.js
│   ├── questionnaire.js
│   └── dashboard.js
│
├── tsconfig.json
└── README.md
```

---

# 7. Core Concepts

## DOM Manipulation

The browser converts HTML into a programmable structure called the **DOM (Document Object Model)**.

TypeScript code interacts with DOM elements to update the ellipse.

Example:

```
const ellipse = document.getElementById("ellipse")
ellipse.style.width = "200px"
ellipse.style.height = "120px"
```

---

## Event Listeners

Keyboard input is captured using event listeners.

Example:

```
document.addEventListener("keydown", handleKeyPress)
```

---

# 8. TypeScript Configuration

Example `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES6",
    "outDir": "./js",
    "rootDir": "./ts",
    "strict": true
  }
}
```

This compiles TypeScript from:

```
/ts
```

into JavaScript files in:

```
/js
```

---

# 9. Development Environment Setup

### Prerequisites

Install:

* Node.js
* npm

Verify installation:

```
node -v
npm -v
```

---

### Install TypeScript

```
npm install -g typescript
```

Verify installation:

```
tsc -v
```

---

# 10. Development Workflow

### Clone the repository

```
git clone <repository-url>
cd ellipse-control-app
```

---

### Write TypeScript code

All source code should be written inside:

```
/ts
```

---

### Compile TypeScript

```
tsc
```

This generates JavaScript in:

```
/js
```

---

### Test locally

Open:

```
index.html
```

in a browser.

Or run a simple local server:

```
npx serve
```

---

# 11. Deployment

The application is deployed using **GitHub Pages**.

### Push repository

```
git add .
git commit -m "initial commit"
git push origin main
```

---

### Enable GitHub Pages

Navigate to repository settings.

```
Settings → Pages
```

Configure:

```
Source: Deploy from branch
Branch: main
Folder: /root
```

---

### Public URL

After deployment the website will be available at:

```
https://<username>.github.io/<repository>
```

---

# 12. Possible Future Improvements

Gameplay:

* add visual guides
* add symmetry references
* add calibration mode

UI:

* smoother animation
* mobile compatibility
* improved layout selection

Data:

* export saved results
* graphical dashboard

Backend (optional future):

* shared data collection
* user accounts
* centralized statistics

---

# 13. Security Considerations

Because the application is static:

* there is no server attack surface
* all data remains on the user’s device

However:

* localStorage data must not be treated as secure
* sensitive medical data should not be stored locally

---

# 14. Coding Guidelines

Developers should:

* write logic in TypeScript
* keep UI logic separated from storage logic
* maintain clear parameter naming
* minimize global variables
* document keyboard mappings clearly

---

# 15. Licensing

Recommended license:

MIT License.

Include a `LICENSE` file in the repository.

---

# 16. Summary

This project demonstrates:

* interactive browser graphics
* DOM manipulation
* keyboard-based interaction
* local data persistence
* static web deployment

The application remains intentionally simple while providing a complete example of a modern static web project.
