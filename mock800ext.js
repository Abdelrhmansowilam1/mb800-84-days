/* MB-800 mock bank additions: multiple-answer, build-list and a case study. */
var MB800MOCKEXT = {
 "questions": [
  {
   "type": "multi",
   "area": "Set up BC",
   "q": "Which two statements about a configuration package are true?",
   "options": [
    "It can copy table data from one company to another",
    "It validates rows against the table structure before it applies them",
    "It creates the tables it imports into",
    "It replaces the user's permission sets"
   ],
   "answer": [
    0,
    1
   ],
   "pick": 2,
   "why": "Packages move data between companies and validate before applying. The tables already exist, and permissions are a separate concern."
  },
  {
   "type": "multi",
   "area": "Financials",
   "q": "Which two settings decide the G/L accounts a posted sales invoice will hit?",
   "options": [
    "The general business posting group on the customer card",
    "The general product posting group on the item card",
    "The number series of the sales invoice",
    "The dimension value on the sales line"
   ],
   "answer": [
    0,
    1
   ],
   "pick": 2,
   "why": "The two posting groups together resolve to a general posting setup row, and that row names the accounts."
  },
  {
   "type": "multi",
   "area": "Operations",
   "q": "Which two posting actions create item ledger entries?",
   "options": [
    "Posting a sales shipment",
    "Posting a purchase receipt",
    "Posting a sales quote",
    "Posting a purchase quote"
   ],
   "answer": [
    0,
    1
   ],
   "pick": 2,
   "why": "Shipments and receipts move quantity, so they write item ledger entries. Quotes are not posted to the ledger."
  },
  {
   "type": "order",
   "area": "Set up BC",
   "q": "Put the steps for bringing opening balances into a new company in the right order.",
   "options": [
    "Create the company with setup data",
    "Set up posting groups and dimensions",
    "Import customers, vendors and items with a configuration package",
    "Enter opening balances in a general journal",
    "Post the journal and check the trial balance"
   ],
   "answer": [
    0,
    1,
    2,
    3,
    4
   ],
   "why": "Setup first, then the structure the entries depend on, then master data, then the balances, and a post and check at the end."
  },
  {
   "type": "order",
   "area": "Operations",
   "q": "Put the sales order cycle in the order the documents are posted.",
   "options": [
    "Create the sales order",
    "Post the shipment",
    "Post the invoice",
    "Apply the customer payment in the cash receipt journal"
   ],
   "answer": [
    0,
    1,
    2,
    3
   ],
   "why": "The order is shipped, then invoiced, and the payment is applied to the open invoice afterwards."
  },
  {
   "type": "single",
   "area": "Financials",
   "case": "case800",
   "q": "How do you make the rental location appear on every rental revenue entry?",
   "options": [
    "Create a dimension for rental location and set a default dimension on the rental customer and item",
    "Add the location to the customer name",
    "Create a separate company per location",
    "Put the location in the sales invoice number series"
   ],
   "answer": 0,
   "why": "Dimensions are the analysis tags that land on entries; a default dimension makes them arrive without the user typing them."
  },
  {
   "type": "single",
   "area": "Financials",
   "case": "case800",
   "q": "Which journal is used to load the opening bank and inventory balances?",
   "options": [
    "The general journal",
    "The item reclassification journal",
    "The cash receipt journal",
    "The payment reconciliation journal"
   ],
   "answer": 0,
   "why": "Opening balances are posted through the general journal, including the balancing equity account."
  },
  {
   "type": "single",
   "area": "Operations",
   "case": "case800",
   "q": "Which report type gives the owner one screen of revenue per location?",
   "options": [
    "An analysis report or a query grouped by the rental location dimension",
    "A sales invoice printout",
    "A configuration package",
    "A permission set"
   ],
   "answer": 0,
   "why": "Grouping by the dimension is what turns the tagged entries into per-location figures."
  }
 ],
 "cases": {
  "case800": {
   "title": "Case study: Alpine Ski House",
   "scenario": "Alpine Ski House sells skis and rents them by the day. They are moving to Business Central with a single company. Finance wants every rental revenue line tagged to a rental location so they can report profit per resort. They will load opening balances for inventory and the bank on the first day of the fiscal year. The owner wants to be able to see, on one screen, what each location earned last month."
  }
 }
};
