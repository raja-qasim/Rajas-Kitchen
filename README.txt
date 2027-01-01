Raja’s Kitchen
A royal taste of home. A responsive Pakistani restaurant website built with HTML, CSS and vanilla JavaScript.
<p align="center">
  <img src="images/chicken-karahi.webp" alt="Chicken karahi with ginger and green chillies" width="24%">
  <img src="images/seekh-kebab.webp" alt="Grilled beef seekh kebabs with mint chutney" width="24%">
  <img src="images/mango-lassi.webp" alt="Mango lassi with pistachios" width="24%">
  <img src="images/kheer.webp" alt="Rice kheer with rose petals and nuts" width="24%">
</p>
Search 16 dishes by name or ingredient, check the total in Pakistani rupees and download your order list. The menu switches from a four-column grid on wide screens to compact rows on phones.
Demo status
Everything runs in the browser. Order lists, reservation requests and messages are downloadable drafts. The site does not send them to a restaurant, confirm tables or process payments.

Quick start
1. Extract the complete project ZIP, or clone the repository.
2. Open [index.html](index.html) in a modern browser with JavaScript enabled.
3. Select Explore Menu. The first eight dishes appear immediately. Select View all 16 dishes to see the rest.
The site works offline with the included images and fonts. No build step, account or API key is required.
<details>
<summary>Optional local server for development</summary>
Use the Live Server extension in VS Code or run this command with Python 3 from the project folder.
python -m http.server 8000 --bind 127.0.0.1
Open http://127.0.0.1:8000. Press Ctrl+C in the terminal to stop the server.
</details>Try it out
Feature	What to try
Menu search	Choose Drinks and search for mango. Open Mango Lassi to see its description and price.
Food bag	Add two Mango Lassis at Rs. 390 each. The subtotal should be Rs. 780. Change the quantity or download the order list.
Reservations	Choose Book a Table, select a future time and enter a party size from 1 to 12. Review and edit the request before downloading it.
Gallery	Open a picture and use Previous or Next. On a keyboard, use the left and right arrow keys and Escape to close.
Contact	Select Write a message, fill in the fields and review the draft.
The bag uses localStorage when available. If storage is blocked, reloading clears the bag. Download any drafts you want to keep before closing the page.
Project files
Path	Purpose
[index.html](index.html)	Page sections, navigation, restaurant details, forms and inline SVG icons
[style.css](style.css)	Colours, typography, responsive layouts, touch controls and reduced-motion styles
[script.js](script.js)	Menu data, filters, bag totals, booking times, downloads and gallery controls
[](images/)	18 local WebP images and the crown logo
[](fonts/)	DM Sans, Fraunces and Caveat font files and licences
Customise the restaurant
Change the location and email
In index.html, search for id="address". Replace the text between the tags with the restaurant’s address. The email is on the next line. Keep both IDs unchanged.
<p id="address">Your street, city and postcode</p>
<p id="email">hello@example.com</p>
Save the file, refresh the browser and select Contact to verify the change.
Edit a dish or price
Find const menu at the top of script.js. This is the first dish.
{
  id: "chicken-karahi",
  name: "Chicken Karahi",
  category: "Mains",
  price: 1250,
  description: "Chicken cooked in fresh tomatoes with ginger, green chillies and coriander."
}
- To change the price, edit 1250. The page adds the currency label and thousands separator.
- To add a dish, copy an entry, separate it from the previous one with a comma and choose a unique ID. For example, chicken-handi needs a picture at images/chicken-handi.webp.
- Use an existing category so its filter works. Choose Starters, Mains, Grill, Desserts or Drinks.
Update the hours, branding and gallery
- Opening hours appear in index.html. Update timeSlots() in script.js as well. It offers future half-hour slots using the visitor’s device clock. The last slot starts 30 minutes before closing.
- Colours are defined in the :root block near the top of style.css. Start with --green, --rust and --cream.
- Gallery photos and guest quotes come from the photos and reviews arrays in script.js.
Check the mobile layout
In Chrome, open DevTools and toggle the device toolbar. Try 375 × 667 and 440 × 956 in portrait and landscape.
- [ ] Add a dish and confirm the bag count, booking control and menu icon remain visible together. On narrow screens, the booking button uses a calendar icon.
- [ ] Open the navigation, choose Menu and check that the navigation closes.
- [ ] Switch categories and adjust a quantity without scrolling sideways.
- [ ] Open the reservation form and check that every field and the review button can be reached.
If the layout looks unstyled, check that style.css and script.js sit beside index.html and that the images and fonts folders are present. After replacing the stylesheet, use Ctrl+Shift+R on Windows to reload without the cached CSS.
Before going live
Replace the sample contact details, opening hours, story, prices and reviews with verified information. The images are AI-generated illustrations. Use photographs of the actual dishes, team and dining room for a real restaurant.

For live bookings and orders, connect a backend that checks availability, validates requests and returns confirmation. Keep the demo notice until those services are in place.

The bundled fonts use the SIL Open Font License 1.1. See the licences for [DM Sans](fonts/dm-sans-license.txt), [Fraunces](fonts/fraunces-license.txt) and [Caveat](fonts/caveat-license.txt).
