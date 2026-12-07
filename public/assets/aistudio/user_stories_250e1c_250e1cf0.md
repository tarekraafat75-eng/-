# Felt Games (ألعاب جوخ) — User Stories

Source: `prd.md` (PRD-001, v1.0). Each story keeps one When and one Then per scenario. Where a PRD story had several outcomes, they are split into separate scenarios.

Personas: **Sara** (parent buyer, mobile-first) and **Marwa** (store admin).

---

## P0 — Must Have

### User Story P0-F001: Customer registration and login

- **Summary:** Let parents create an account so their order requests are linked to them

#### Use Case:
- **As a** parent buyer (Sara) visiting the site for the first time
- **I want to** register with my name, phone, and email
- **so that** my order requests are linked to me and I do not have to re-enter my details

#### Acceptance Criteria:

- **Scenario:** Sara registers with valid details
- **Given:** I am on the registration page
- **and Given:** I enter a name of at least 2 characters, a valid Egyptian phone number, a valid email, and a password of at least 8 characters
- **and Given:** the email and phone are not already registered
- **When:** I submit the registration form
- **Then:** my account is created, I am logged in, and my name appears in the header

- **Scenario:** Sara registers with an email or phone that already exists
- **Given:** I am on the registration page
- **and Given:** an account already exists with the email or phone I entered
- **When:** I submit the registration form
- **Then:** no account is created and I see the inline Arabic message "This email or phone is already registered"

- **Scenario:** Sara logs in with wrong credentials
- **Given:** I am on the login page
- **and Given:** I enter an email and password that do not match an account
- **When:** I submit the login form
- **Then:** I stay on the login page and see an inline error that does not reveal which field is wrong

- **Scenario:** Sara logs out
- **Given:** I am logged in
- **When:** I click "Log out"
- **Then:** my session ends and I am returned to the home page

---

### User Story P0-F002: Interactive game filter

- **Summary:** Filter games by age, skill, and level so parents only see suitable options

#### Use Case:
- **As a** parent buyer (Sara) choosing an activity for my child
- **I want to** filter games by age group, skill, and level
- **so that** I only see games that fit my child and can decide in under a minute

#### Acceptance Criteria:

- **Scenario:** Sara combines filters
- **Given:** I am on the games page and the catalog has loaded
- **and Given:** the filter offers age groups (children, teens, youth, adults), skills, and levels (beginner, intermediate, advanced)
- **When:** I select an age group and a skill
- **Then:** the list shows only games matching both within 300ms and without a page reload

- **Scenario:** No game matches the selected filters
- **Given:** I have selected a combination of filters
- **and Given:** no game matches that combination
- **When:** the results update
- **Then:** I see a "No matching games" message with a "Clear filters" button

- **Scenario:** Sara clears the filters
- **Given:** I have one or more filters active
- **When:** I click "Clear filters"
- **Then:** all filters reset and the full game list is shown

---

### User Story P0-F003: Game cards

- **Summary:** Show each game's key facts on a card so parents can compare quickly

#### Use Case:
- **As a** parent buyer (Sara) comparing games
- **I want to** see each game's name, level, skills, summary, and price on one card
- **so that** I can compare options without opening every game

#### Acceptance Criteria:

- **Scenario:** Sara views the game list
- **Given:** I am on the games page
- **and Given:** the catalog contains active games
- **When:** the list finishes loading
- **Then:** each card shows image, name, age group, level, skill tags, short summary, price in EGP, and the "View details" and "Order" buttons

- **Scenario:** Sara waits for the list to load
- **Given:** I am on the games page
- **When:** the game data is still loading
- **Then:** skeleton placeholders are shown in place of the cards

- **Scenario:** Sara views the list on different screens
- **Given:** I am on the games page
- **When:** I open it on a mobile, tablet, or desktop screen
- **Then:** the grid shows 1, 2, or 3 or more columns respectively

---

### User Story P0-F004: Game detail view

- **Summary:** Show skills, steps, and price before ordering so parents understand the value

#### Use Case:
- **As a** parent buyer (Sara) considering a game
- **I want to** see its skills, steps, and price in a detail view
- **so that** I understand what my child will practice before I order

#### Acceptance Criteria:

- **Scenario:** Sara opens a game's details
- **Given:** I am on the games page
- **and Given:** a game card is visible
- **When:** I click "View details" on that card
- **Then:** a modal or drawer opens showing name, image, age group, level, skills, numbered steps, price, and an order button visible without scrolling on mobile

- **Scenario:** Sara closes the details
- **Given:** the detail view is open
- **When:** I click the close button, click outside it, or press Escape
- **Then:** the detail view closes and focus returns to the card I opened it from

---

### User Story P0-F005: Direct order via WhatsApp

- **Summary:** Send an order request in one tap so the owner receives it with the game and price

#### Use Case:
- **As a** parent buyer (Sara) who has chosen a game
- **I want to** send an order request in one tap
- **so that** the owner receives my request with the game name and price and can confirm it with me on WhatsApp

#### Acceptance Criteria:

- **Scenario:** Sara orders while logged in
- **Given:** I am logged in
- **and Given:** I am viewing a game that is still available
- **When:** I click "Order"
- **Then:** an order is recorded with status "new" and WhatsApp opens with a message containing the game name, price, and my name

- **Scenario:** Sara orders while logged out
- **Given:** I am not logged in
- **and Given:** I am viewing a game
- **When:** I click "Order"
- **Then:** I am redirected to login with the message "Please log in to continue" and returned to the same game after logging in

- **Scenario:** The order fails to save
- **Given:** I am logged in and viewing a game
- **and Given:** the order cannot be saved because of a network or server error
- **When:** I click "Order"
- **Then:** WhatsApp does not open and I see "Could not send your order, please try again"

- **Scenario:** The game was removed while Sara was viewing it
- **Given:** I am logged in and viewing a game
- **and Given:** the admin has deleted that game
- **When:** I click "Order"
- **Then:** no order is created and I see "This game is no longer available"

---

### User Story P0-F006: Admin game management

- **Summary:** Let the owner add, edit, and delete games and prices without a developer

#### Use Case:
- **As a** store admin (Marwa)
- **I want to** add, edit, and delete games including their prices
- **so that** the catalog stays current without developer help

#### Acceptance Criteria:

- **Scenario:** Marwa adds a game
- **Given:** I am logged in as admin
- **and Given:** I am on the add-game form
- **and Given:** I have entered name, image, age group, level, skills, summary, steps, and a positive price
- **When:** I click Save
- **Then:** the game is created, a success message appears, and it is visible on the customer site

- **Scenario:** Marwa saves a game with invalid data
- **Given:** I am logged in as admin and on the game form
- **and Given:** the name is empty or the price is not a positive number
- **When:** I click Save
- **Then:** the save is blocked and inline errors appear on each invalid field

- **Scenario:** Marwa edits a game
- **Given:** I am logged in as admin
- **and Given:** I have opened an existing game for editing
- **When:** I change a field and click Save
- **Then:** the change appears on the customer site immediately and a success message is shown

- **Scenario:** Marwa deletes a game
- **Given:** I am logged in as admin and viewing the game list
- **When:** I click Delete and confirm in the confirmation dialog
- **Then:** the game is removed from the customer site and a success message is shown

- **Scenario:** A customer tries to open an admin page
- **Given:** I am logged in as a customer
- **When:** I open an admin URL
- **Then:** I am redirected to the home page with "You do not have access"

---

## P1 — Should Have

### User Story P1-F001: Search by name

- **Summary:** Find a known game instantly by typing its name

#### Use Case:
- **As a** parent buyer (Sara) looking for a game I already heard about
- **I want to** search by game name
- **so that** I reach it instantly without scrolling the whole catalog

#### Acceptance Criteria:

- **Scenario:** Sara searches with partial Arabic text
- **Given:** I am on the games page
- **and Given:** a game's name contains the text I will type, with or without diacritics
- **When:** I type part of the name in the search box
- **Then:** the list shows the matching games

- **Scenario:** Sara searches while filters are active
- **Given:** I have an age group filter selected
- **When:** I type a search term
- **Then:** the list shows only games matching both the search term and the filter

- **Scenario:** Sara's search has no results
- **Given:** I am on the games page
- **When:** I type a term that matches no game
- **Then:** I see the "No matching games" empty state

---

### User Story P1-F002: Admin order list

- **Summary:** Show all order requests in one list so the owner can follow up

#### Use Case:
- **As a** store admin (Marwa)
- **I want to** see all customer order requests and update their status
- **so that** I can follow up on each request and nothing gets lost

#### Acceptance Criteria:

- **Scenario:** Marwa views the orders
- **Given:** I am logged in as admin
- **and Given:** customers have sent order requests
- **When:** I open the orders page
- **Then:** a table lists customer name, phone, game, price, date, and status, newest first

- **Scenario:** Marwa updates an order status
- **Given:** I am on the orders page
- **and Given:** an order has the status "new"
- **When:** I change its status to "contacted"
- **Then:** the order shows "contacted" and a success message appears

- **Scenario:** Marwa filters orders by status
- **Given:** I am on the orders page
- **When:** I select the status "new"
- **Then:** only orders with status "new" are listed

---

### User Story P1-F003: Customer account page

- **Summary:** Let customers view and edit their data and see past orders

#### Use Case:
- **As a** returning parent buyer (Sara)
- **I want to** view and edit my details and see my past orders
- **so that** I keep my information correct and can recall what I ordered before

#### Acceptance Criteria:

- **Scenario:** Sara edits her details
- **Given:** I am logged in and on my account page
- **and Given:** I have entered a valid name and phone
- **When:** I click Save
- **Then:** my details are updated and a success message appears

- **Scenario:** Sara views her past orders
- **Given:** I am logged in and have previously sent order requests
- **When:** I open my account page
- **Then:** my orders are listed with game name, price, date, and status

- **Scenario:** A logged-out visitor opens the account page
- **Given:** I am not logged in
- **When:** I open the account page URL
- **Then:** I am redirected to the login page

---

### User Story P1-F004: Favorites

- **Summary:** Save games to come back to them later

#### Use Case:
- **As a** parent buyer (Sara) who is not ready to order yet
- **I want to** save games I like
- **so that** I can return to them later without searching again

#### Acceptance Criteria:

- **Scenario:** Sara saves a favorite
- **Given:** I am logged in
- **and Given:** a game card is visible
- **When:** I click the heart icon on the card
- **Then:** the game is added to my favorites and the heart shows as active

- **Scenario:** Sara removes a favorite
- **Given:** I am logged in and a game is in my favorites
- **When:** I click the active heart icon
- **Then:** the game is removed from my favorites

- **Scenario:** Sara views her favorites
- **Given:** I am logged in and have saved at least one game
- **When:** I open the favorites section of my account page
- **Then:** my saved games are listed, with no duplicates

---

## Assumptions

- Currency is EGP and the interface is Arabic (RTL); acceptance criteria text is written in English to match `prd.md`.
- A single admin account exists in v1.
- Orders are completed manually over WhatsApp; no payment flow exists.
