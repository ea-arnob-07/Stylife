# Stylife

Stylife is a bilingual clothing storefront for retail, outlet, wholesale, and export enquiries. The site runs on Node.js, Express, and SQLite.

## Run locally

1. Extract the ZIP. Open a terminal in the Stylife folder and run **npm ci**.
2. Copy **.env.example** to **.env**. Use **Copy-Item .env.example .env** in Windows PowerShell or **cp .env.example .env** in Bash.
3. To enable the admin panel, set your own **ADMIN_PASSWORD** in **.env** before starting the server.
4. Run **npm start**. Open **http://localhost:3000** in your browser. The admin panel is at **http://localhost:3000/admin** with username **admin** and the password you set.

The first start creates **data/stylife.db** and fills the catalogue with sample stock. The admin panel can update existing sizes’ regular prices, selling prices, and stock.

## Store details

- **Sample catalogue** · The seven products, sizes, stock, prices, and generated photos are sample content. Set the actual product details in **server/catalog.js** before the first start. Product photos are in **public/assets/products**.
- **Offers** · The checkout uses each size’s current selling price. The combo cards and size picker add up the prices of the included items.
- **Delivery** · The default sample fees are ৳70 for Cox’s Bazar city and ৳150 outside the city. Set actual fees in **.env**.
- **Mobile payments** · bKash, Nagad, and Rocket use the configured payment number. Customers can send the order code and transaction ID via WhatsApp. The store verifies the payment and updates its status in the admin panel.
- **Tests** · Run **npm test** to check the catalogue and order flow against a temporary database.
