# Agile Kanban Board with Drag and Drop

A high-performance, client-first Kanban board application built with **React**, **TypeScript**, **@hello-pangea/dnd**, and **Tailwind CSS v4**.

**Live Demo:** [kanban-board-dnd-zeta.vercel.app](https://kanban-board-dnd-zeta.vercel.app)

---

## Frequently Asked Questions

### What is this?
This is an agile task management board that enables seamless task and column reordering using fluid drag-and-drop interactions. It features card priority indicators, quick list creation, task search filtering, and interactive navigation menus.

### From what inspiration was this created?
The visual aesthetic and user experience are inspired by **Trello’s** iconic corporate blue interface, designed for clean, distraction-free productivity in agile software engineering workflows.

### Why a local-first architecture (Why not a full-stack database/login server)?
This project is intentionally designed **local-first and serverless**:
* **Zero Registration / Privacy First**: Requires no login, accounts, or cloud database tracking.
* **JSON Checkpoints**: State persists automatically in `localStorage`. You can export your board to a `.json` backup file and import it on any device to resume your work instantly.
* **Instant Performance**: Zero network latency or server downtime during task dragging and reordering.

### For what use cases is this built?
* **Developers & Sprint Planners**: Rapid local task tracking during development sprints.
* **Individual Project Tracking**: Organizing backlogs, bug reports, and features offline.
* **Portable Task Checkpoints**: Transferring sprint setups between different workspaces or devices via simple `.json` checkpoints.

---

## Features

* **Drag and Drop**: Reorder columns and tasks within or across lists using `@hello-pangea/dnd`.
* **Real-time Task Search**: Filter tasks instantly across card titles, descriptions, and tags.
* **Task Priorities & Tags**: Categorize tasks with visual tags and `Low`, `Medium`, `High`, or `Urgent` priority badges.
* **JSON Backup & Import**: Download your board state as a `.json` file and restore checkpoints on any machine.
* **One-click Template Reset**: Reset your workspace to the default agile sprint template at any time.
* **Corporate Blue Theme**: Sleek Trello-inspired palette built with Tailwind CSS v4 design tokens.

---

## Tech Stack

* **Framework**: React 19 + TypeScript + Vite
* **Drag-and-Drop**: `@hello-pangea/dnd`
* **Styling**: Tailwind CSS v4 + `clsx` + `tailwind-merge`
* **Icons**: `lucide-react`
* **Deployment**: Vercel

---

## Local Development

1. **Clone repository**:
   ```bash
   git clone https://github.com/mmy-lana/kanban-board-dnd.git
   cd kanban-board-dnd
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Run the test suite** (`vitest`, covering the board reducer and DnD helpers):
   ```bash
   npm test
   ```

---

## License

MIT — see [LICENSE](LICENSE) for details.
