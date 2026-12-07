# UniShelf — Peer-to-Peer Campus Textbook & Gear Exchange

**UniShelf** is a Consumer-to-Consumer (C2C) social commerce web application designed for university students to buy, sell, and swap second-hand textbooks, scientific calculators, lab coats, and annotated lecture notes within a trusted campus community.

Built as an E-Commerce group project prototype, the platform solves key peer-to-peer marketplace challenges—such as buyer-seller trust, course-specific discovery, and local handoff coordination—using lightweight, zero-backend web technologies.

---

## Key Social Commerce & E-Commerce Features

* **Course-Code & Category Discovery:** Filter listings by university course codes (e.g., `HRM 2201`, `ACF 2102`, `MGS 2102`), item category, or items marked **"Open to Swap"**.
* **Verified Student Trust Profiles:** Displays simulated student ID verification badges, academic batch tags, peer star ratings, completed exchange counts, and social endorsement tags (*Accurate Condition*, *Punctual Meetup*, *Includes Past Papers*).
* **Public Buyer-Seller Q&A Threads:** Transparent comment threads on every product page allow students to ask questions about book editions or included notes, keeping answers visible to all future browsers.
* **Community "In Search Of" (ISO) Board:** A reverse-marketplace bulletin where students post requests and target budgets for hard-to-find academic gear, allowing senior batch students to reply with direct offers.
* **One-Click WhatsApp Batch Sharing & Campus Meetup Reservation:** Lets students reserve items for cash-on-campus handoff at designated university landmarks and share formatted listing previews directly to batch WhatsApp groups.
* **Client-Side State Persistence:** Uses browser `localStorage` so newly created listings, ISO requests, Q&A comments, and item reservations persist across page reloads during live demonstrations.

---

## Project Structure

```text
unishelf/
├── index.html      # Main responsive storefront layout, navigation tabs, and modals
├── styles.css      # Custom animations, hover transitions, and accessibility styling
├── script.js       # Marketplace filtering, Q&A threads, ISO board, and localStorage state
└── README.md       # Project documentation
