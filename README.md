# Stylife

Stylife is a bilingual clothing storefront for retail, outlet, wholesale, and export enquiries. It runs on Node.js and Express, and supports PostgreSQL or SQLite.

## Run locally

1. Install Node.js 18 or newer, then open a terminal in the project folder and run **npm ci**.
2. Copy **.env.example** to **.env**. In Windows PowerShell, run **Copy-Item .env.example .env**.
3. Set your own **ADMIN_PASSWORD** in **.env** before starting the server.
4. To use your PostgreSQL database, set **DB_DIALECT=postgres** and **DATABASE_URL** in **.env**. Use the connection URL supplied by your PostgreSQL provider; do not commit it. When **DATABASE_URL** is set and **DB_DIALECT** is unset, PostgreSQL is selected automatically. Without it, the app uses local SQLite.
5. Run **npm start** and open **http://localhost:3000**. The admin panel is at **http://localhost:3000/admin** with username **admin** and the password you set.

On first start, the app creates the schema in the selected database and fills an empty catalogue with sample stock. Pointing the app at a new PostgreSQL database does not migrate records from an existing SQLite file. The admin panel can update existing sizes’ regular prices, selling prices, and stock.

## Deploy

The full app needs a Node.js host for Express and a PostgreSQL service for the database. Add **DB_DIALECT=postgres**, **DATABASE_URL**, and **ADMIN_PASSWORD** as secrets/environment variables in the host, then start with **npm start**. GitHub Pages cannot run the Express API, checkout, admin panel, or SQLite/PostgreSQL connection, so it cannot host this full app by itself.

## Store details

- **Sample catalogue** · The seven products, sizes, stock, prices, and generated photos are sample content. Set the actual product details in **server/catalog.js** before the first start. Product photos are in **public/assets/products**.
- **Offers** · The checkout uses each size’s current selling price. The combo cards and size picker add up the prices of the included items.
- **Delivery** · The default sample fees are ৳70 for Cox’s Bazar city and ৳150 outside the city. Set actual fees in **.env**.
- **Mobile payments** · bKash, Nagad, and Rocket use the configured payment number. Customers can send the order code and transaction ID via WhatsApp. The store verifies the payment and updates its status in the admin panel.
- **Tests** · Run **npm test** to check the catalogue and order flow against a temporary SQLite database.
