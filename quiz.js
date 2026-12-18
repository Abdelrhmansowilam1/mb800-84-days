/* Auto-marked questions: multiple choice, true/false, order the steps,
   choose more than one, match the pair. Written checks stay where the point
   is to produce the words yourself. */
var QUIZ = {

  /* ---- MB-800 week 1 ---- */
  'd1': [
    { type: 'mc',
      q: 'A discovery interview with Northwind\'s owner, finance manager and warehouse lead. What are you there to get?',
      options: [
        'The steps each person actually does, the volumes, and who owns each decision',
        'The final posting group setup for the company',
        'A demo of every Business Central feature they might buy',
        'Sign-off on the project plan'
      ],
      answer: 0,
      why: 'Discovery collects process, volume and ownership. Configuration and demo come after you know the process. Skipping it is how you configure the wrong thing beautifully.' },
    { type: 'tf',
      q: 'Fit-gap analysis happens after go-live, once users start complaining.',
      answer: false,
      why: 'Fit-gap runs before build. After go-live you are in support, and a gap found then costs a change request.' }
  ],

  'd2': [
    { type: 'multi',
      q: 'Which of these are real outputs of a fit-gap workshop?',
      options: [
        'A requirement with an ID you can trace to a test and to the go-live checklist',
        'A fit or gap tag per requirement',
        'A decision per gap: extend, change the process, or out of scope',
        'A confirmed price for the licence',
        'The final invoice layout'
      ],
      answer: [0, 1, 2],
      why: 'Traceability, the fit/gap tag and a decision per gap. A gap with no decision is the thing that turns into an argument in week nine.' },
    { type: 'order',
      q: 'Put the order-to-cash steps in the order Business Central posts them.',
      steps: [
        'Create the quote',
        'Create the sales order from the quote',
        'Post the shipment',
        'Post the sales invoice',
        'Apply the customer payment'
      ],
      why: 'Quote, order, ship, invoice, payment. The shipment moves stock; the invoice moves the ledger. Posting the invoice before the shipment is a classic beginner mistake.' }
  ],

  'd3': [
    { type: 'mc',
      q: 'You want to try the setup for Northwind without touching live data. Where do you work?',
      options: [
        'A sandbox environment, then repeat the agreed setup in production after sign-off',
        'The production company, and undo it if it looks wrong',
        'Any environment, as long as you are quick',
        'Only the customer\'s live tenant, because a sandbox never matches'
      ],
      answer: 0,
      why: 'Sandbox first, production after sign-off. Practising in production is how a wrong posting group reaches a real ledger.' },
    { type: 'tf',
      q: 'A new company in Business Central can only be created with a full set of setup data.',
      answer: false,
      why: 'You choose: start from setup data, from evaluation data, or empty and configure it yourself. For a fresh client an empty company plus a package is usually cleanest.' }
  ],

  'd4': [
    { type: 'mc',
      q: 'What is a configuration package actually for?',
      options: [
        'Moving setup table records from one company or environment to another',
        'Moving posted ledger entries between companies',
        'Backing up the whole database',
        'Installing an extension'
      ],
      answer: 0,
      why: 'It is setup records in and out through Excel. It does not carry posted entries, and it is not a backup.' },
    { type: 'match',
      q: 'Match each term to what it does.',
      pairs: [
        ['Configuration worksheet', 'The list of setup areas, in order, with who owns each'],
        ['Configuration package', 'Setup table records exported to Excel and imported elsewhere'],
        ['RapidStart Services', 'The old name for configuration packages'],
        ['Posting group', 'How a transaction finds its G/L accounts']
      ],
      why: 'Worksheet plans it, package moves it. Posting groups are the bridge from a customer or item to the accounts, so they are the first thing to get wrong.' }
  ],

  'd5': [
    { type: 'mc',
      q: 'You copy a company inside Business Central. What do you get?',
      options: [
        'A separate company with the same setup and data that you can change without touching the original',
        'A live link to the original, so changes flow both ways',
        'A read-only view of the original',
        'A backup file you restore later'
      ],
      answer: 0,
      why: 'A copy is independent. That is why it is safe for testing a package: break the copy, the original is untouched.' },
    { type: 'tf',
      q: 'When you import a package, Business Central validates the records and reports errors line by line before you apply them.',
      answer: true,
      why: 'Validate first, then apply. Reading the error lines is the whole skill: they name the field and the record that broke.' }
  ],

  'd6': [
    { type: 'mc',
      q: 'Why give quotes, orders and posted invoices separate number series?',
      options: [
        'So each document type keeps its own traceable sequence and a gap means something',
        'Because Business Central refuses to post without three series',
        'To make document numbers shorter',
        'To speed up posting'
      ],
      answer: 0,
      why: 'Separate series keep each sequence readable and auditable. With one shared series a missing number tells you nothing about which document is missing.' },
    { type: 'tf',
      q: 'Business Central can allow gaps in a number series, and that setting lives on the series itself.',
      answer: true,
      why: 'Gaps are a per-series setting. Allow them where humans create documents out of order, and keep them closed where the sequence is an audit control.' }
  ],

  'd7': [
    { type: 'mc',
      q: 'A client says: "we need approval on purchase orders above 5,000." What is the correct first move?',
      options: [
        'Record it as a requirement with an ID, check whether standard approval workflow covers it, then tag fit or gap',
        'Open the workflow setup and build it straight away',
        'Tell them it is not possible in Business Central',
        'Add it to the wish list for after go-live'
      ],
      answer: 0,
      why: 'Requirement, ID, check standard, tag. Approval workflows are standard in Business Central, so this is usually a fit with configuration, not a gap with code.' }
  ],

  /* ---- technical week 1 ---- */
  't1': [
    { type: 'mc',
      q: 'Which file in an AL project holds the extension ID, name, publisher, version and the dependency on the Business Central application?',
      options: ['app.json', 'launch.json', 'settings.json', '.alpackages'],
      answer: 0,
      why: 'app.json is the manifest: ID, name, publisher, version, runtime, dependencies. launch.json only says which instance to publish to.' },
    { type: 'tf',
      q: 'Two extensions in the same tenant may share a name, but their IDs must be different.',
      answer: true,
      why: 'The ID is the identity the platform tracks; the name is a label. Reusing an ID collides with the installed extension.' }
  ],

  't2': [
    { type: 'order',
      q: 'Put the AL work in the order you actually do it.',
      steps: [
        'Download the symbols for the target version',
        'Write the extension code',
        'Build the .app file',
        'Publish to the sandbox instance',
        'Check it in Extension Management'
      ],
      why: 'Symbols first, then code, then build, publish, verify. Without symbols the editor cannot resolve base objects, and without Extension Management you do not know what version is actually running.' },
    { type: 'mc',
      q: 'What proves the extension is actually deployed on the instance, not just compiled?',
      options: [
        'It appears in Extension Management with its publisher, name and version',
        'The build output says success',
        'app.json exists in the project folder',
        'The .app file is in the output folder'
      ],
      answer: 0,
      why: 'A build proves a package exists. Extension Management proves the instance took it, and shows which version is live.' }
  ],

  't3': [
    { type: 'mc',
      q: 'You need to add a field to an existing Business Central table without touching Microsoft\'s base table. Which object type?',
      options: ['tableextension', 'pageextension', 'a new table', 'an enum'],
      answer: 0,
      why: 'tableextension adds fields to a base table. pageextension is the separate step that shows it on a page.' },
    { type: 'tf',
      q: 'A table extension can add fields to a base table, and can also remove or rename the base table\'s existing fields.',
      answer: false,
      why: 'You add; you do not delete or rename base fields. Anything you would want to remove stays, which is why you extend carefully.' }
  ],

  't4': [
    { type: 'match',
      q: 'Match each object type to what it does.',
      pairs: [
        ['tableextension', 'Adds fields to an existing table'],
        ['pageextension', 'Adds controls to an existing page'],
        ['table', 'Defines a new table'],
        ['page', 'Defines a new page']
      ],
      why: 'Two halves of one job: the field lives in a tableextension, the visible control in a pageextension. Add the field and forget the page, and nothing appears.' },
    { type: 'mc',
      q: 'You published a table extension with a new field, but the field is not on the page. Why?',
      options: [
        'The table extension does not change the UI; you still need a page extension adding the control',
        'The field needs a number series',
        'You must restart the service tier for every field',
        'The field has to be a FlowField to appear'
      ],
      answer: 0,
      why: 'Table and page are separate objects. The usual AL beginner bug is a field that exists and cannot be seen.' }
  ],

  /* ---- MB-820 week 7: multilanguage, Copilot, agents ---- */
  'm43': [
    {"type": "mc", "q": "Which line in app.json makes the build produce translation files?", "options": ["\"features\": [\"TranslationFile\"]", "\"translation\": true", "\"dependencies\": [\"XLIFF\"]", "\"runtime\": \"translation\""], "answer": 0, "why": "The TranslationFile feature turns XLIFF generation on. Incremental build and RAD publishing ignore translations even with the flag set, which is the second thing people trip on."},
    {"type": "tf", "q": "The ML versions of properties such as CaptionML and ToolTipML are exported into the .xlf file.", "answer": true, "why": "Microsoft's translation docs say the generated XLIFF holds the strings in properties such as Caption, CaptionML and ToolTip, and lists CaptionML, OptionCaptionML and ToolTipML. Labels are still the better habit in new code, but the ML properties are not left out of the file."},
  ],
  'm44': [
    {"type": "mc", "q": "The Arabic user runs a translated report and the column headings are still English. What is the cause?", "options": ["The headings are typed into the RDLC or Word layout, so they are not in the .xlf", "The user has no Arabic language pack", "The report needs a number series", "The labels were locked"], "answer": 0, "why": "Only labels and captions are translated. Layout text is static, so it prints as written in every language."},
    {"type": "order", "q": "Put the steps in order to get a translated report heading.", "steps": ["Move the heading text into a Label in the report object", "Reference the label from the layout", "Translate the label in the .xlf", "Rebuild, publish and run the report as the other language"], "why": "Label first, then bind the layout to it, then translate, then prove it as that user. Skipping the label step is why the heading never appears in the .xlf."},
  ],
  'm45': [
    {"type": "multi", "q": "Which properties belong on a controladdin object?", "options": ["Scripts", "StyleSheets", "Images", "Posting No. Series", "Dimensions"], "answer": [0, 1, 2], "why": "Scripts, StyleSheets and Images are the add-in's own resources. Posting series and dimensions belong to tables, not to a control add-in."},
    {"type": "tf", "q": "JavaScript inside a control add-in can raise an AL event through the platform's invoke method.", "answer": true, "why": "That is the JavaScript-to-AL direction. The AL-to-JavaScript direction is the procedures the script implements."},
  ],
  'm46': [
    {"type": "match", "q": "Match the tool to when you use it.", "pairs": [["Job queue entry", "The user can see and change the schedule"], ["TaskScheduler", "Your code decides to run work in the background"], ["Failure codeunit", "Handles the task when it fails"], ["Background session", "Where the scheduled work actually runs"]], "why": "The job queue is the user-facing layer over the task scheduler. Both end up in a background session with nobody watching, which is why error handling is part of the design."},
    {"type": "mc", "q": "What must a job queue codeunit avoid?", "options": ["Dialogs and any reliance on the session that created it", "Using the item ledger", "Writing to its own table", "Logging its errors"], "answer": 0, "why": "Nobody is there to press OK at 02:00. No dialogs, no dependence on the creating session's company or filters, and log the errors so the morning shows them."},
  ],
  'm47': [
    {"type": "mc", "q": "Where do the Azure OpenAI endpoint, deployment name and key belong?", "options": ["In the secure storage the AI module expects, set up per environment", "Hard-coded in the codeunit", "In the .xlf translation file", "In the page's caption"], "answer": 0, "why": "The module stores the authorization securely. A key in code is a key in source control and in every backup."},
    {"type": "tf", "q": "A Copilot capability can post the generated document to the ledger without the user accepting it.", "answer": false, "why": "The model proposes; the user accepts. Nothing posts without the user's action, and the review step is part of your design."},
  ],
  'm48': [
    {"type": "order", "q": "Put the PromptDialog flow in order.", "steps": ["User starts the Copilot feature", "Prompt mode collects the input", "Generate mode shows the platform working", "Content mode shows the result", "User revises and keeps it"], "why": "Prompt, generate, content, keep. The generate mode is the platform's; the prompt and content modes are the ones you design."},
    {"type": "multi", "q": "Which of these does the platform own inside generate mode?", "options": ["The progress state", "The terms of use link", "The stop action", "The prompt fields", "The keep action"], "answer": [0, 1, 2], "why": "Progress, terms and stop come with the page type. The prompt fields and the keep action are yours."},
  ],
  'm49': [
    {"type": "match", "q": "Match each agent interface to what it decides.", "pairs": [["IAgentFactory", "How instances are created and configured"], ["IAgentMetadata", "Initials, setup and summary pages"], ["IAgentTaskExecution", "How tasks are analysed and executed"], ["Agent type enum", "The list of agent types you extend"]], "why": "Three interfaces, one job each. If an agent cannot ask the user when it is unsure, it is a scheduled job with a nicer name."},
    {"type": "tf", "q": "Agents are a preview capability, so the work belongs in a sandbox before production.", "answer": true, "why": "Preview features carry their own terms and can change. Build, test and demo in a sandbox; treat production as a later, deliberate step."},
  ],

  /* ---- MB-800 days 8-27 ---- */
  'd8': [
    {"type": "mc", "q": "A client wants the sales invoice to print on their own layout. What do you change, and what stays the same?", "options": ["The selected layout for that report; the report object and its logic stay as they are", "The report object, and the layout follows", "The posting groups of the sales invoice", "The number series of the invoice"], "answer": 0, "why": "A layout is a separate file selected per report (and per company). Swap the layout and the report's logic, posting and data are untouched. That is why a layout request is cheap and a report change is not."},
    {"type": "tf", "q": "A job queue entry only runs while a user is signed in to Business Central.", "answer": false, "why": "It runs in a background session started by the task scheduler. Nobody has to be signed in, which is exactly why the codeunit must handle its own errors and log them."},
  ],
  'd9': [
    {"type": "mc", "q": "What is the difference between a permission set and a user profile?", "options": ["The permission set says what the user may do; the profile says what they see when they log in", "They are the same thing with two names", "The profile grants rights; the permission set is only cosmetic", "The permission set is for on-premises, the profile for online"], "answer": 0, "why": "Permission sets carry the rights. A profile is a role-based view of the client: which pages, which menu, which starting point. Confusing the two is how a user ends up able to post but with nothing on screen."},
    {"type": "order", "q": "Put the access work in the order you do it for a new warehouse clerk.", "steps": ["Create the user with the right licence", "Assign a permission set that allows only warehouse work", "Assign the user profile that matches the role", "Sign in as that user and confirm they cannot post a journal"], "why": "User, rights, view, then prove it by signing in as them. The last step is the only one that proves least access is real; a test from your admin account proves nothing."},
  ],
  'd10': [
    {"type": "mc", "q": "Two sales reps may only see their own customers. What does that?", "options": ["A security filter on the customer table for that user or group", "A permission set with read access to customers", "A user profile with a reduced menu", "A dimension on the customer card"], "answer": 0, "why": "Permission sets decide what you may do, security filters decide which rows you see. Without the filter, both reps can read every customer."},
    {"type": "tf", "q": "Change logging on the bank account table tells you who changed a bank account and when.", "answer": true, "why": "That is the question a finance manager asks after an incident. Turn it on for the tables that carry money before the incident, not after."},
  ],
  'd11': [
    {"type": "mc", "q": "Why is choosing the two global dimensions such a careful decision?", "options": ["They appear almost everywhere, and changing them later means updating entries that are already posted", "Business Central allows only two dimensions in total", "They decide the chart of accounts", "They change the fiscal year"], "answer": 0, "why": "Global dimensions reach most journals and documents. Once entries exist, switching them means old entries keep the old value, so the reports split into before and after."},
    {"type": "tf", "q": "You can change a global dimension at any time without consequences.", "answer": false, "why": "Posted entries keep the dimension value they were posted with. Changing it later leaves a history that cannot be compared, which is why the decision is taken with the client early."},
  ],
  'd12': [
    {"type": "multi", "q": "Which statements about default dimensions are true?", "options": ["A default dimension on the customer fills the dimension on a sales line", "Priorities decide which default wins when two sources disagree", "A dimension value can be required by a combination rule", "Default dimensions override the posting date", "A default dimension replaces the need for a chart of accounts"], "answer": [0, 1, 2], "why": "Defaults fill, priorities resolve conflicts, combination rules enforce. Posting dates and the chart of accounts are separate decisions."},
    {"type": "mc", "q": "Two defaults disagree on the same line. What decides which one lands?", "options": ["The priority set per source code", "The order the lines were typed", "The alphabet", "The largest value"], "answer": 0, "why": "Priority per source code, not typing order. Without priorities the result looks random to the user, and random is what they will report as a bug."},
  ],
  'd13': [
    {"type": "mc", "q": "The client wants a department on every expense posting and impossible combinations blocked. What two settings do that?", "options": ["Dimension combination rules and account-type defaults", "Global dimensions and shortcut dimensions", "Posting groups and number series", "User profiles and security filters"], "answer": 0, "why": "Combination rules block what must never happen; account-type defaults require what must always be there. Together they turn a free-text dimension into a control."},
    {"type": "tf", "q": "A dimension combination rule can prevent a specific value from being used with a specific account type.", "answer": true, "why": "That is what the rule matrix is for. It is how a reporting ambition becomes enforceable instead of a wish in a meeting."},
  ],
  'd14': [
    {"type": "mc", "q": "A user could see every customer's prices. Which setting would have prevented it, and where does it live?", "options": ["A security filter on the customer table, assigned to that user", "A dimension on the item card", "A posting group on the customer", "A number series for sales orders"], "answer": 0, "why": "Row-level visibility is a security filter. The review day exists to connect the symptom the client reports to the setting that prevents it."},
    {"type": "tf", "q": "Once entries carry a wrong dimension, fixing the setup repairs the old entries automatically.", "answer": false, "why": "Old entries keep what they were posted with. Repair means correcting the entries or accepting a break in the reports, which is why these two areas are decided before posting starts."},
  ],
  'd15': [
    {"type": "mc", "q": "Which General Ledger Setup value stops a user posting into next year before the accountant is ready?", "options": ["Allow Posting From and Allow Posting To", "The rounding precision", "The shortcut dimensions", "The local currency code"], "answer": 0, "why": "The allowed posting range is the gate. Every value on that page is a monthly decision for the client, not a preference."},
    {"type": "tf", "q": "Shortcut dimensions are set in General Ledger Setup, not on each journal.", "answer": true, "why": "That is why they show on almost every journal line. They are a setup decision with a long life, not a per-document choice."},
  ],
  'd16': [
    {"type": "mc", "q": "The accountant closes March and then finds an invoice that belongs in March. What is the normal path?", "options": ["Reopen the period deliberately, post, then close again with the reason recorded", "Post it in April and say nothing", "Change the posting date of an April entry", "Delete the March entries and start over"], "answer": 0, "why": "Reopening is allowed and traceable; quietly posting in the wrong period is not. Closing a period is a statement that the numbers are final."},
    {"type": "tf", "q": "Accounting periods decide which dates can be posted, so the fiscal year setup is part of the ledger design.", "answer": true, "why": "Periods are the frame around every posting. Set the fiscal year before the client posts anything, not after the first close."},
  ],
  'd17': [
    {"type": "mc", "q": "Payment terms of 2% 10 days, net 30 mean what?", "options": ["2% off if paid within 10 days, otherwise the full amount by day 30", "2% interest after 10 days", "2% discount after 30 days", "10% off within 2 days"], "answer": 0, "why": "The discount date and the due date are both computed from the terms, and the basis for that calculation is a real setting. Get it wrong and the client quietly gives away a discount it should not."},
    {"type": "tf", "q": "The payment method decides which account the money balances against, not only how it is paid.", "answer": true, "why": "A payment method carries a balancing account. Two methods pointing at the same account make the bank reconciliation unreadable."},
  ],
  'd18': [
    {"type": "mc", "q": "Before the first EUR invoice is posted, what has to exist?", "options": ["The currency, the exchange rates, and the accounts that absorb the difference", "Only the currency code", "A second chart of accounts", "A separate company for Europe"], "answer": 0, "why": "Currency, rates, and the accounts for realised and unrealised differences. Leaving the difference accounts to be chosen later means the first adjustment lands somewhere arbitrary."},
    {"type": "tf", "q": "Exchange rate adjustments change the value of open customer and vendor entries without changing the original invoice amount.", "answer": true, "why": "The adjustment revalues what is still open and posts the difference to the accounts you chose. The invoice stays in its own currency."},
  ],
  'd19': [
    {"type": "mc", "q": "What is the consultant's most valuable deliverable when migrating an old Navision chart of accounts?", "options": ["A clean mapping from the old accounts to the new ones, signed off by the finance manager", "A copy of the old chart with the same numbering", "A longer chart with more accounts", "A report of the old balances only"], "answer": 0, "why": "The mapping is the deliverable, and the sign-off is what makes it usable. Copying the old chart forward keeps the mess the client hired you to fix."},
    {"type": "tf", "q": "A new account needs a number, a name and a type, and it lands in the ledger the moment it is created.", "answer": false, "why": "Creating the account only makes it available for posting. Nothing reaches the ledger until an entry is posted to it, and what makes it reportable is its category. That is the next day's problem, and it is why the two are always taught together."},
  ],
  'd20': [
    {"type": "mc", "q": "Why assign account categories to every account?", "options": ["Financial reports roll up from the categories, so a new account reports itself without editing a report", "Business Central refuses to post without a category", "Categories replace posting groups", "Categories decide the currency"], "answer": 0, "why": "Categories are the layer the reports read. Without them, somebody edits a report definition every month, and eventually somebody forgets."},
    {"type": "tf", "q": "With categories in place, adding an account means editing each financial report by hand.", "answer": false, "why": "That is the problem categories solve. A new account in a category appears in the report that reads that category."},
  ],
  'd21': [
    {"type": "mc", "q": "The client asks for a report by department and by salesperson. What do you set up first?", "options": ["Two global dimensions, with defaults and priorities on master data", "Two new companies, one per view", "A financial report per person", "A posting group per department"], "answer": 0, "why": "Dimensions first, defaults second, report third. Building the report on a dimension nobody fills gives a report full of blanks."},
    {"type": "tf", "q": "The ledger area carries the highest weight in MB-800, so period, currency and account decisions matter more than any single page.", "answer": true, "why": "That is why the review day is judgement rather than navigation: name the setting behind each decision."},
  ],
  'd22': [
    {"type": "mc", "q": "In a financial report, what decides the rows and what decides the periods?", "options": ["Row definitions decide the rows; column layouts decide the periods and comparisons", "The chart of accounts decides both", "Column layouts decide the rows", "The account schedule name decides both"], "answer": 0, "why": "Rows are the content, columns are the time. Keeping them separate is what lets one report serve the month, the quarter and the year."},
    {"type": "order", "q": "Put the work in order to build a monthly P&L.", "steps": ["Make sure every account has a category", "Create the row definition from the categories", "Create the column layout for this month and last month", "Run the report and reconcile the total to the trial balance"], "why": "Categories, rows, columns, then prove the total. A P&L that does not agree with the trial balance is a drawing, not a report."},
  ],
  'd23': [
    {"type": "mc", "q": "What is the difference between an allocation and a deferral template?", "options": ["An allocation splits one cost across departments; a deferral spreads one amount across periods", "They are two names for the same feature", "An allocation spreads across periods; a deferral splits across departments", "An allocation is for VAT only"], "answer": 0, "why": "One splits across the business, the other across time. Rent across warehouse and office is an allocation; a year of insurance is a deferral."},
    {"type": "tf", "q": "A deferral template needs the accounts and the number of periods before the first posting, not after.", "answer": true, "why": "The template drives every later posting. Setting it up after the first invoice means correcting entries instead of configuring."},
  ],
  'd24': [
    {"type": "multi", "q": "Which of these are posting groups in Business Central?", "options": ["General business posting group", "General product posting group", "Customer posting group", "Vendor posting group", "Inventory posting group", "Fiscal period group"], "answer": [0, 1, 2, 3, 4], "why": "Business, product, customer, vendor, inventory and VAT posting groups. A fiscal period is a date range, not a posting group."},
    {"type": "mc", "q": "What does Allow Multiple Posting Groups add?", "options": ["The ability for a line to use a posting group that differs from the document header", "A second chart of accounts", "Multiple currencies on one invoice", "Extra approval steps"], "answer": 0, "why": "It answers which posting group applies when the item or location disagrees with the header. Turning it on without a policy on alternative groups creates unpredictable accounts."},
  ],
  'd25': [
    {"type": "order", "q": "Trace the EGP 1,000 purchase and EGP 1,500 sale. Put the postings in order.", "steps": ["Purchase invoice posts the inventory increase and the payable", "Sale posts the revenue and the receivable", "Sale posts the cost of goods sold against inventory", "Payment application clears the receivable"], "why": "Buy, sell, cost, cash. The cost line is the one people forget: without it the inventory account never comes down and the margin looks like profit that is still sitting on a shelf."},
    {"type": "mc", "q": "Where does the receivable account come from on a sales invoice?", "options": ["The Receivables Account on the customer posting group", "The item's inventory posting group", "The number series", "The payment terms"], "answer": 0, "why": "Customer posting group plus general business posting group gives the receivable. The item decides the inventory and cost side."},
  ],
  'd26': [
    {"type": "mc", "q": "The client asks why cost of goods sold posts when it does. Where is the answer?", "options": ["The inventory posting setup that links inventory posting groups to the inventory and adjustment accounts", "The general ledger setup", "The number series", "The payment terms"], "answer": 0, "why": "Inventory posting setup is the bridge between the item ledger and the balance sheet. If the client questions the inventory value, the trail starts there and ends in cost adjustment."},
    {"type": "tf", "q": "Cost adjustment can change the value of entries that were already posted.", "answer": true, "why": "That is what the adjustment run is for: it corrects the cost of earlier movements. It is also why the inventory account moves at month end without anybody posting a purchase."},
  ],
  'd27': [
    {"type": "mc", "q": "Purchase orders over EGP 10,000 must go to the finance manager. What do you need?", "options": ["An approval workflow with the condition, plus approval user setup for who approves", "A permission set only", "A security filter on purchase orders", "A number series for approvals"], "answer": 0, "why": "The workflow carries the condition and the response; approval user setup says who is allowed to approve. One without the other gives a control that looks real and blocks nobody."},
    {"type": "tf", "q": "A workflow the users cannot complete is still a control because the auditor sees it configured.", "answer": false, "why": "It looks like a control and is not one. Test the full path with a real user before go-live: submit, approve, reject, and what the approver actually receives."},
  ],

  /* ---- MB-800 days 28-47 ---- */
  'd28': [
    {"type": "order", "q": "A document posts to the wrong account. Put the search order in place.", "steps": ["Read the error message and the document you posted", "Check the posting groups on the document and on the master data", "Check the general posting setup cell those groups point at", "Check inventory setup if it is an item transaction", "Check the posting dates and the accounting period"], "why": "Message, groups, setup, inventory, dates. Diagnosis is a search order, not inspiration, and the message usually names the field that is missing."},
    {"type": "mc", "q": "The invoice posted, the amount is right, but it landed on the wrong revenue account. Where do you look first?", "options": ["The general product posting group and the general posting setup cell", "The number series of the invoice", "The payment terms of the customer", "The user's permission set"], "answer": 0, "why": "Revenue comes from the product posting group crossed with the business posting group. Number series and permissions change whether you can post, not where it lands."},
  ],
  'd29': [
    {"type": "mc", "q": "What is the difference between a journal template and a journal batch?", "options": ["The template decides the behaviour and the page; the batch is the working container inside it, with its own number series", "The template is per user; the batch is per company", "They are the same thing", "The batch carries the number series; the template is only a name"], "answer": 0, "why": "Template = rules and numbering. Batch = where the lines sit while you work. One batch per user is the cheapest control in the product, and the first one people skip."},
    {"type": "tf", "q": "Giving each user their own journal batch makes it possible to see who left an unbalanced journal behind.", "answer": true, "why": "With one shared batch nobody owns the lines. Per-user batches turn a mystery into a name, which is why it is the first control to set up."},
  ],
  'd30': [
    {"type": "mc", "q": "Rent is posted by a recurring journal every month. What stops it when the lease ends?", "options": ["An expiration date on the recurring lines", "Deleting the journal template", "Removing the user's permission", "Posting a reversing entry by hand each month"], "answer": 0, "why": "Recurring lines carry an expiry date. Without it the rent keeps posting after the lease ends, and the client finds out from the auditor."},
    {"type": "tf", "q": "A recurring journal posts itself on the date without anybody running anything.", "answer": false, "why": "The frequency decides which lines are due; a person (or a job queue) still posts the batch. If you want it unattended, that is a job queue entry."},
  ],
  'd31': [
    {"type": "mc", "q": "What decides which G/L account holds a bank account's balance?", "options": ["The bank account posting group on the bank account card", "The currency of the bank account", "The number series of the bank account", "The customer posting group"], "answer": 0, "why": "Bank account posting group points at the G/L balance account. Posting straight to that G/L account instead of through the bank account is what breaks reconciliation."},
    {"type": "tf", "q": "Posting a payment directly to the bank G/L account instead of through the bank account is fine as long as the total is right.", "answer": false, "why": "The bank account ledger is what the statement is reconciled against. Bypassing it leaves a balance nobody can tie to the bank."},
  ],
  'd32': [
    {"type": "multi", "q": "Which settings decide how a late customer is chased?", "options": ["Payment terms", "Reminder terms", "Finance charge terms", "The item category", "The location"], "answer": [0, 1, 2], "why": "Terms set the due date, reminders decide the escalation, finance charges decide the cost of being late. Item category and location are about the goods, not the money."},
    {"type": "mc", "q": "A customer must always ship to the workshop, not their invoice address. Where does that live?", "options": ["A ship-to address on the customer card, selected on the order", "The customer's payment method", "The general business posting group", "The number series"], "answer": 0, "why": "Ship-to addresses sit on the customer and are chosen per order. Assuming the invoice address is how goods arrive at the wrong door."},
  ],
  'd33': [
    {"type": "mc", "q": "Which purchase setup control requires a posted receipt before the invoice can be posted?", "options": ["Receipt on Invoice in the Purchases & Payables Setup", "Payment terms on the card", "A posting group on the card", "A ship-to address"], "answer": 0, "why": "Receive-then-invoice is a purchasing control. Without it the client pays for goods that never arrived, which is the whole point of the three-way match."},
    {"type": "tf", "q": "A vendor card and a customer card carry the same controls, so setting one up teaches you the other.", "answer": false, "why": "They mirror each other on terms and addresses, but purchasing adds receipt requirements, lead times and ordering permissions. The mirror is the easy part."},
  ],
  'd34': [
    {"type": "order", "q": "A customer pays one invoice. Put the work in order.", "steps": ["Open the cash receipt journal", "Enter the payment against the customer", "Apply it to the open invoice", "Post the journal", "Check the detailed customer ledger entry shows the application"], "why": "Entry, apply, post, then prove it on the detailed ledger. Posting without applying leaves an open invoice and an unapplied payment that will be chased again next month."},
    {"type": "mc", "q": "What does a detailed customer ledger entry record that the customer ledger entry does not?", "options": ["Which entry was applied to which, and for how much", "The customer's address", "The posting group", "The currency rate only"], "answer": 0, "why": "The application is the detail. The open item is the invoice or payment; the detailed entries are the links between them."},
  ],
  'd35': [
    {"type": "mc", "q": "Customers pay late and nobody notices until the accountant asks. Which setup is most likely missing?", "options": ["Reminder terms and the reminder cycle", "A second bank account", "An item category", "A user profile"], "answer": 0, "why": "Collections break for setup reasons far more often than process reasons. No reminder terms means no reminders, however disciplined the team is."},
    {"type": "tf", "q": "A payment that is posted but not applied still closes the invoice.", "answer": false, "why": "It closes nothing: the invoice stays open and the payment sits unapplied. Both show in the ledger, and the customer gets chased for money they already paid."},
  ],
  'd36': [
    {"type": "mc", "q": "Where does depreciation land in the ledger?", "options": ["The accounts chosen by the depreciation book and the fixed asset posting group", "The general ledger setup page", "The bank account posting group", "The item category"], "answer": 0, "why": "Books and posting groups decide the accounts. Fixed assets are a small area with large numbers, so a wrong book is a wrong balance sheet note."},
    {"type": "tf", "q": "A main asset can have components that carry their own depreciation.", "answer": true, "why": "That is why the bench is a main asset with components. It matters when parts of an asset have different lives, which is exactly what the client will ask about."},
  ],
  'd37': [
    {"type": "mc", "q": "Straight-line over five years for the forklift means what?", "options": ["The same depreciation amount every period for the life of the asset", "A reducing amount each period", "Nothing until the asset is sold", "Depreciation only in the last year"], "answer": 0, "why": "Straight-line is equal amounts across the periods. The method, the start date convention and the rounding are a policy the controller owns, and the system has to reproduce it exactly."},
    {"type": "tf", "q": "Depreciating from the wrong start date makes every later period slightly wrong for the life of the asset.", "answer": true, "why": "One month early or late is not a rounding difference; it shifts the whole schedule and the net book value the client reports."},
  ],
  'd38': [
    {"type": "mc", "q": "The client wants every stock movement to carry a location, and the system currently lets some through without one. Which switch?", "options": ["Location Mandatory in Inventory Setup", "Automatic Cost Posting", "Expected Cost Posting", "The default location on the item"], "answer": 0, "why": "Location Mandatory is the switch. A default location on the item is a convenience, not a control: it fills the field but does not require it."},
    {"type": "tf", "q": "With automatic cost posting on, the G/L cost entries are created when the item transaction posts.", "answer": true, "why": "Without it the value entries sit waiting for a separate posting step, and the inventory account drifts from the item ledger in between."},
  ],
  'd39': [
    {"type": "match", "q": "Match each item master field to what it decides.", "pairs": [["Base unit of measure", "Every quantity in the ledger"], ["Item category", "How the item rolls up in reporting"], ["Item attributes", "Descriptive filtering and search"], ["Item variant", "The same item in different versions"]], "why": "The base unit is the one that bites: change it after entries exist and every quantity changes meaning. Category, attributes and variants are how the client describes what they sell."},
    {"type": "mc", "q": "A customer sells the same part in three sizes. What do you set up?", "options": ["One item with three variants", "Three separate items with no link", "One item with three units of measure", "Three item categories"], "answer": 0, "why": "Variants keep one item number and one cost history while the size changes. Three separate items split the history and the reporting."},
  ],
  'd40': [
    {"type": "mc", "q": "What is the consultant's job when the controller asks which costing method to use?", "options": ["Explain the trade-off in plain words, agree one, and keep it stable", "Pick the newest method", "Let each user choose per item", "Change it whenever the numbers look wrong"], "answer": 0, "why": "Costing method is a policy with accounting consequences. FIFO, Average, Standard and Specific each suit a different business, and changing it later requires adjustments the client will feel."},
    {"type": "tf", "q": "You can switch costing method at any time with no effect on the entries already posted.", "answer": false, "why": "Existing value entries keep their cost. Switching mid-year leaves a stock value that mixes two policies, and the adjustment run becomes the argument."},
  ],
  'd41': [
    {"type": "match", "q": "One invoice, three views. Match each to what it holds.", "pairs": [["Item ledger entry", "Quantity in and out"], ["Value entry", "The cost of that movement"], ["G/L entry", "The accounting effect"]], "why": "Read all three and any inventory question has an answer. Read only one and you will explain a number you cannot defend."},
    {"type": "mc", "q": "The item ledger says 100 units but the inventory account says a different value. What explains it?", "options": ["Cost adjustment has not been run, so the value entries do not match the ledger yet", "The item ledger is wrong", "The chart of accounts is wrong", "The units of measure are wrong"], "answer": 0, "why": "Quantity and value move on different clocks. The adjustment run is what brings the value in line, and until it runs the account and the ledger disagree by design."},
  ],
  'd42': [
    {"type": "mc", "q": "The balance sheet shows an asset that should have been fully depreciated. What do you read first?", "options": ["The depreciation book entries and the asset's depreciation book setup", "The sales invoice that bought it", "The customer card", "The number series of the asset"], "answer": 0, "why": "Asset mistakes are found by reading entries, not cards. The book tells you the method, the start date and what has actually posted."},
    {"type": "tf", "q": "An item with the wrong inventory posting group shows up as a wrong number on the balance sheet, not as an error message.", "answer": true, "why": "Nothing blocks the posting. That is why the review day ends every scenario in an entry: the only proof is the entry the wrong setup produced."},
  ],
  'd43': [
    {"type": "mc", "q": "The same item needs a different reorder point in the van than in the warehouse. What do you create?", "options": ["A stockkeeping unit for that item at that location", "A second item", "A second company", "A second unit of measure"], "answer": 0, "why": "The SKU carries the local rules: reorder point, replenishment, planning parameters. The item stays one item with one cost history."},
    {"type": "tf", "q": "Every location must have a stockkeeping unit before stock can be received there.", "answer": false, "why": "A SKU is optional and only needed when the item behaves differently at that place. Requiring one everywhere creates maintenance nobody asked for."},
  ],
  'd44': [
    {"type": "mc", "q": "Two price lines could apply to one order line. Which wins?", "options": ["The most specific one, whatever its dates", "The lowest price that is actually applicable", "The most recently created one", "The one with the highest minimum quantity"], "answer": 1, "why": "Business Central does not rank by specificity: it picks the lowest unit price among the lines that apply for that date and quantity, then applies line discounts. Being able to point at that rule is what explains a price to a customer."},
    {"type": "tf", "q": "Prices typed into a spreadsheet and applied by hand keep the client's commercial policy in the system.", "answer": false, "why": "Then the policy lives in a spreadsheet, and every order depends on somebody remembering. Price lists are how policy becomes data."},
  ],
  'd45': [
    {"type": "mc", "q": "What is the difference between a line discount and an invoice discount?", "options": ["The line discount attaches to quantity and customer groups; the invoice discount attaches to the invoice total crossing a threshold", "The line discount is for services only", "The invoice discount is applied per line", "There is no difference"], "answer": 0, "why": "One is per line, one is on the total. Confusing them is how a client gives away a discount twice on the same invoice."},
    {"type": "tf", "q": "An invoice discount is calculated on each line and then added up.", "answer": false, "why": "It applies to the invoice total once the threshold is crossed. Per-line behaviour is the line discount's job."},
  ],
  'd46': [
    {"type": "mc", "q": "Why move supplier prices and quantity discounts into Business Central?", "options": ["So every purchase invoice is checked against an agreed price instead of by hand", "To make the vendor card longer", "To avoid using purchase orders", "To change the costing method"], "answer": 0, "why": "A price list in the system means a wrong invoice is caught by the match, and a quantity discount is actually taken instead of missed."},
    {"type": "tf", "q": "A supplier price list that lives in a spreadsheet means every invoice is checked by hand.", "answer": true, "why": "And what is checked by hand gets checked less often as the month gets busy. The margin leaks quietly."},
  ],
  'd47': [
    {"type": "order", "q": "Put the opening balance work in order.", "steps": ["Post the trial balance through a general journal", "Post the customer open invoices", "Post the vendor open invoices", "Post the inventory opening entries", "Reconcile the subledgers to the G/L accounts"], "why": "Ledger first, then the subledgers, then prove they agree. Starting with subledgers gives you balances with nothing to tie them to, and the reconciliation is the deliverable."},
    {"type": "mc", "q": "The trial balance is posted but the customer subledger total does not match the receivable account. What is the cause?", "options": ["Customer open items were posted as G/L lines instead of through the customer ledger", "The chart of accounts is wrong", "The number series is wrong", "The user lacks permission"], "answer": 0, "why": "A receivable needs customer ledger entries behind it. Posting the number straight to the G/L account gives a balance with no open items, and nobody can chase the money."},
  ],

  /* ---- MB-800 days 48-67 ---- */
  'd48': [
    {"type": "mc", "q": "You post customer opening balances straight to the receivable G/L account. What is missing?", "options": ["The customer ledger entries, so the aged report has open invoices behind it", "The number series", "The payment terms", "The dimensions"], "answer": 0, "why": "A receivable is a subledger, not a number. Without customer ledger entries the balance is right and the aged report is empty, so nobody can chase anything."},
    {"type": "tf", "q": "If a subledger does not reconcile to its G/L account, the first aged report is fiction.", "answer": true, "why": "The reconciliation is the proof that the two views are the same money. Skipping it means the client finds out at the first audit, or at the first dispute."},
  ],
  'd49': [
    {"type": "mc", "q": "Two price lines could apply and the client swears the wrong one was used. What settles it?", "options": ["Who created the price line last", "Which price is lower among the lines that apply", "The order of the lines on the order", "The most specific description"], "answer": 1, "why": "The rule is reproducible: the lowest applicable price wins for that date and quantity. Pointing at the rule, and at the lines that matched, is what ends the argument."},
    {"type": "tf", "q": "An opening balance that does not reconcile is usually a posting problem, not a missing subledger entry.", "answer": false, "why": "It is almost always the subledger: the G/L number was posted without the entries behind it, or the entries went to a different account."},
  ],
  'd50': [
    {"type": "mc", "q": "A user needs their own view of overdue invoices every morning. What do you give them?", "options": ["A saved view with the filter applied", "A new report", "A permission set", "A number series"], "answer": 0, "why": "A filter plus Save view is the cheap answer and it is theirs. Most complaints about a slow system are really somebody who cannot find their own document."},
    {"type": "tf", "q": "Find entries on a posted invoice shows the ledger entries behind it.", "answer": true, "why": "That is the shortest path from a document to its accounting effect, and it is the first thing to teach a new user who asks why a number is what it is."},
  ],
  'd51': [
    {"type": "mc", "q": "A user wants a field moved on the sales order page for themselves only. What do they use?", "options": ["Personalize", "Design", "A page extension", "Inspect"], "answer": 0, "why": "Personalize changes the layout for that user or profile and needs no developer. Design changes the page for everybody and travels as an extension."},
    {"type": "tf", "q": "Inspect shows where a page's data comes from: the table, the field and the filter behind a value.", "answer": true, "why": "Inspect is how you answer a data question without guessing, and how you decide whether a change is personalization or development."},
  ],
  'd52': [
    {"type": "mc", "q": "The client needs to change 400 item prices today. What do you reach for?", "options": ["Edit in Excel from the list page, then publish back", "A new report", "A configuration package for items", "A job queue entry"], "answer": 0, "why": "Edit in Excel is the bulk tool finance already knows. It keeps the validation rules, which a raw import does not."},
    {"type": "tf", "q": "Analysis mode in Excel writes changes back to Business Central.", "answer": false, "why": "Analysis is read-only: pivot tables over the live data. Editing is the other mode, and mixing the two expectations is how a user loses an afternoon."},
  ],
  'd53': [
    {"type": "order", "q": "Put the order-to-cash steps in order for the workshop quote.", "steps": ["Create the quote", "Check item availability for the promised date", "Convert the quote to a sales order", "Post the shipment", "Post the invoice"], "why": "Quote, availability, order, ship, invoice. Availability before the promise: a date you cannot ship to is a complaint with your name on it."},
    {"type": "mc", "q": "What does a sales quote reserve?", "options": ["Nothing: it is an offer, not a commitment of stock or price", "The stock for that customer", "The price for 90 days", "A place in the production queue"], "answer": 0, "why": "A quote reserves nothing. Promising stock from a quote, without checking availability or converting to an order, is how a customer is told yes and then told no."},
  ],
  'd54': [
    {"type": "mc", "q": "A shipment was posted against the wrong order. What is the correct path?", "options": ["Undo the shipment with a corrective posting, then ship the right order", "Delete the posted shipment", "Create a new order and ignore the old one", "Change the quantity on the posted shipment"], "answer": 0, "why": "Posted entries are corrected, not deleted. Undoing the shipment puts the stock back; the wrong order then has nothing against it."},
    {"type": "tf", "q": "Two posted shipments can be combined onto one invoice when they belong to the same customer.", "answer": true, "why": "Combine Shipments works per customer, so shipments from more than one order can land on one invoice. The invoice then has to be explainable to the customer, which is the real limit."},
  ],
  'd55': [
    {"type": "mc", "q": "The client re-types the same twelve monthly consumable lines every month. What removes that?", "options": ["Recurring lines on the sales document", "A new customer card", "A blanket order", "A payment term"], "answer": 0, "why": "Recurring lines fill the document with the standard set. A blanket order is the other mechanic: an agreement with call-offs against it."},
    {"type": "tf", "q": "Deferrals keep a 12-month service contract out of a single month's profit.", "answer": true, "why": "The revenue is spread across the periods it belongs to. Without deferrals the month of the invoice looks excellent and the next eleven look worse than reality."},
  ],
  'd56': [
    {"type": "mc", "q": "A customer says they were invoiced for goods they never received. What do you check first?", "options": ["Whether a shipment was posted and which shipment the invoice lines point to", "The customer's payment terms", "The number series of the invoice", "The user's permissions"], "answer": 0, "why": "Order to cash is a chain of documents. The answer is always which document existed at each point, and the invoice lines name the shipment."},
    {"type": "tf", "q": "Revenue that was shipped but never invoiced still appears in the sales accounts.", "answer": false, "why": "Shipping moves stock; the invoice moves revenue. Un-invoiced shipments show up as a stock difference and a missing receivable, which is why the chain has to be watched."},
  ],
  'd57': [
    {"type": "mc", "q": "Why ask two suppliers for a quote before raising the purchase order?", "options": ["The quote commits nothing, so the client compares before committing", "The quote reserves the stock", "The quote creates the payable", "The quote posts the cost"], "answer": 0, "why": "A purchase quote is a comparison tool. The order is the commitment, and the receipt and invoice are what create the payable and the cost."},
    {"type": "tf", "q": "A purchase quote creates a liability on the balance sheet.", "answer": false, "why": "Nothing is owed until the order, receipt and invoice exist. Treating a quote as a commitment is how a forecast becomes a wrong accrual."},
  ],
  'd58': [
    {"type": "mc", "q": "The supplier delivers 90 of 100 units. What do you post?", "options": ["A receipt for the 90 that arrived, and leave the rest open", "A receipt for 100 and an adjustment later", "Nothing until the full quantity arrives", "An invoice for 100"], "answer": 0, "why": "Receive what arrived. Posting the full quantity to make the paperwork tidy puts 10 phantom units in stock and the invoice will match a fiction."},
    {"type": "order", "q": "Put the purchase flow in order when the receipt was wrong.", "steps": ["Post the receipt that actually arrived", "Correct the receipt if the quantity or item was wrong", "Post the purchase invoice", "Match the invoice to the receipt and the order"], "why": "Receive, correct, invoice, match. Correcting after the invoice means unpicking an applied payable instead of fixing a receipt."},
  ],
  'd59': [
    {"type": "mc", "q": "Packaging is bought all year against one agreed price. What holds the agreement?", "options": ["A blanket purchase order with call-offs against it", "A recurring journal", "A payment term", "An item category"], "answer": 0, "why": "The blanket order is the agreement; the call-offs are the actual orders. It also keeps the agreed price visible when somebody quotes a different one."},
    {"type": "tf", "q": "Recurring lines and blanket orders do the same job.", "answer": false, "why": "Recurring lines fill a document with standard content; a blanket order holds an agreement and releases quantities against it. Different complaints, different tools."},
  ],
  'd60': [
    {"type": "mc", "q": "A customer returns goods from an invoice that had a deferral schedule. What must the credit memo do?", "options": ["Reverse the remaining deferral schedule as well as the amount", "Reverse only the amount", "Post to a new invoice", "Nothing: deferrals correct themselves"], "answer": 0, "why": "The unearned part of the revenue has to come back too. Reversing only the amount leaves revenue recognised for a service that will never be delivered."},
    {"type": "tf", "q": "A credit memo is how a posted sale is corrected without deleting history.", "answer": true, "why": "Posted entries are never deleted. The credit memo is the correction, and it carries the audit trail the client needs."},
  ],
  'd61': [
    {"type": "mc", "q": "An order is released and needs a change. What do you do?", "options": ["Reopen the released document, then change it", "Delete it and retype", "Post it and issue a credit memo", "Change the posted invoice"], "answer": 0, "why": "Released documents are reopened; posted documents are corrected with credit memos or correction functions. Knowing which state allows which action is what protects the audit trail."},
    {"type": "tf", "q": "A posted invoice can be edited in place if the user has the right permission.", "answer": false, "why": "Permission is not the issue; the audit trail is. Posted documents are corrected through the supported correction path, which leaves a record."},
  ],
  'd62': [
    {"type": "mc", "q": "A customer orders a custom build worth EGP 200,000. What protects the client?", "options": ["A prepayment percentage on the order, invoiced before production", "A longer payment term", "A bigger line discount", "A new number series"], "answer": 0, "why": "The prepayment is what stops a customer walking away from a build nobody else wants. The effect on the final invoice is not obvious until you post one, which is why it is practised."},
    {"type": "tf", "q": "A prepayment reduces what is left to invoice on the final document.", "answer": true, "why": "The prepayment invoice and the final invoice are separate documents, and the prepayment is deducted on the final one. Getting the setup wrong shows up as a double charge."},
  ],
  'd63': [
    {"type": "mc", "q": "Which control would have prevented paying for goods that never arrived?", "options": ["Requiring a receipt match before the invoice can be posted", "A bigger approval limit", "A second bank account", "A dimension on the vendor"], "answer": 0, "why": "Matching is cheaper than fixing. Procure to pay fails expensively in two ways: a wrong receipt and a wrong invoice, and both are preventable with rules."},
    {"type": "tf", "q": "A wrong receipt is cheaper to prevent with matching rules than to fix after the invoice is paid.", "answer": true, "why": "After payment you are chasing the supplier for a credit. Before, it is a correction on a document nobody has been paid against."},
  ],
  'd64': [
    {"type": "match", "q": "Match each cash application route to when it fits.", "pairs": [["Payment registration", "The customer ledger list, applying as the money arrives"], ["Cash receipt journal", "Several customer payments entered and posted together"], ["Payment journal", "Paying vendors and applying to their invoices"]], "why": "Three doors into one room: all of them end in an application. Whichever door, a payment that is not applied leaves the invoice open."},
    {"type": "mc", "q": "What is true of every one of those routes?", "options": ["The result has to be an application to an open entry", "They all need a new number series", "They all bypass the bank account", "They all post to the sales account"], "answer": 0, "why": "Cash application is the point. A posted payment with no application is money in the ledger that the aged report still thinks is owed."},
  ],
  'd65': [
    {"type": "mc", "q": "A payment was applied to the wrong invoice. What is the repair?", "options": ["Unapply it, then apply it to the right invoice", "Post a new payment and ignore the first", "Delete the payment", "Change the invoice amount"], "answer": 0, "why": "Unapply then reapply. Deleting posted entries is not a repair, and a second payment turns one mistake into two open items."},
    {"type": "tf", "q": "Dimension Correction can fix a wrong dimension on G/L entries that are already posted.", "answer": true, "why": "It is the fourth repair a finance team needs weekly, and it keeps the history: the correction is recorded rather than the entry being rewritten."},
  ],
  'd66': [
    {"type": "mc", "q": "What does a monthly bank reconciliation prove?", "options": ["That the bank account ledger agrees with the bank statement, line by line", "That the bank has no fees", "That all invoices are paid", "That the chart of accounts is right"], "answer": 0, "why": "It is the control that proves the ledger matches reality. A client who does not reconcile monthly does not know their cash position, they are guessing at it."},
    {"type": "tf", "q": "If the bank balance and the ledger balance are close, reconciliation can be skipped for that month.", "answer": false, "why": "Close is not reconciled. The difference is either an unrecorded payment, a fee, or an error, and each one gets worse the longer it stays open."},
  ],
  'd67': [
    {"type": "mc", "q": "At month end the EUR supplier balance is worth less in local currency. What does the adjustment do?", "options": ["Revalues the open entries and posts the difference to the accounts you chose", "Changes the original invoice amount", "Deletes the invoice", "Creates a new purchase order"], "answer": 0, "why": "The adjustment is a real entry with a real P&L effect. The invoice stays in its own currency; what changes is what it is worth now."},
    {"type": "tf", "q": "The exchange rate adjustment rewrites the original invoice in the supplier's currency.", "answer": false, "why": "Nothing about the invoice changes. The difference between the old and the new rate is posted as its own entry, which is why the controller asks why the number moved."},
  ],

  /* ---- MB-800 days 68-84 ---- */
  'd68': [
    {"type": "mc", "q": "The forklift is sold for more than its net book value. What has to be posted?", "options": ["The disposal: remove the cost and the accumulated depreciation, and post the gain", "Only the cash receipt", "Only the depreciation for that month", "A new acquisition for the difference"], "answer": 0, "why": "Disposal takes the asset off the register: cost out, accumulated depreciation out, gain or loss to its own account. Posting only the cash leaves an asset the company no longer owns."},
    {"type": "tf", "q": "Depreciating an asset before you dispose of it in the same month is a detail that does not change the numbers.", "answer": false, "why": "It changes the gain or loss and the net book value the client reports. Acquisition, depreciation and disposal each have a correct journal and a tempting shortcut."},
  ],
  'd69': [
    {"type": "mc", "q": "Stock moves from the main warehouse to the van. What is that called, and what does it do to total inventory?", "options": ["A transfer: the location changes, the total does not", "A shipment: total inventory falls", "A receipt: total inventory rises", "An adjustment: the total is corrected"], "answer": 0, "why": "A transfer moves quantity between locations and leaves the total alone. Booking it as a shipment and a receipt adds noise to the ledger for a movement inside the company."},
    {"type": "tf", "q": "An inventory shipment reduces stock and posts the cost of goods sold side.", "answer": true, "why": "That is the difference from a transfer. Shipment is out of the company; transfer is a move within it."},
  ],
  'd70': [
    {"type": "mc", "q": "Month end: cash, currency and assets all show differences. What does every answer on this day end in?", "options": ["A reconciliation that shows the two views agree", "An opinion about which number looks right", "A new report", "An approval from the vendor"], "answer": 0, "why": "A reconciliation, not an opinion. Bank to ledger, adjusted balance to revalued balance, register to balance sheet."},
    {"type": "tf", "q": "A month-end difference that is small enough can be left to next month.", "answer": false, "why": "It compounds. The next month inherits it and the one after that inherits both, until nobody can explain the balance."},
  ],
  'd71': [
    {"type": "mc", "q": "The count shows fewer units than the system. What do you post?", "options": ["A negative adjustment for the difference, with the reason recorded", "A shipment to a dummy customer", "A transfer to another location", "Nothing until the next count"], "answer": 0, "why": "Counts produce adjustments, and the reason matters more than the number. Shipping to a dummy customer hides the loss in a fake sale."},
    {"type": "tf", "q": "A physical count, an adjustment and a reclassification have the same accounting effect.", "answer": false, "why": "Counting records what is there, an adjustment changes quantity and value, a reclassification moves an item between bins or categories without changing the total."},
  ],
  'd72': [
    {"type": "mc", "q": "What does the cost adjustment run actually do?", "options": ["Recalculates the cost of movements already posted and posts the difference to the ledger", "Revalues the item card price", "Recounts the stock", "Deletes value entries"], "answer": 0, "why": "It corrects the cost of earlier movements and posts the difference. It is the most misunderstood job in the product, and it is why inventory value and the account agree after the run."},
    {"type": "tf", "q": "After cost adjustment, the inventory value on the item ledger and the inventory G/L accounts should agree.", "answer": true, "why": "That reconciliation is the proof the valuation is real. If they still disagree, the posting setup is wrong, not the adjustment."},
  ],
  'd73': [
    {"type": "mc", "q": "Where do test cases come from?", "options": ["The requirement IDs from the fit-gap, one case proving each", "The pages the consultant likes", "The client's old spreadsheets", "The number of users"], "answer": 0, "why": "Requirement, test case, sign-off: one thread. A test with no requirement behind it proves the system works in general, which nobody doubted."},
    {"type": "tf", "q": "Page scripting records what the user actually did in the client, so a bug report can be replayed.", "answer": true, "why": "That is what makes it useful for UAT: the client demonstrates the failure instead of describing it."},
  ],
  'd74': [
    {"type": "order", "q": "Put cutover in order.", "steps": ["Freeze the old system and stop new entries", "Extract the balances and open items", "Load them into Business Central", "Verify the reconciliations", "Switch the users over"], "why": "Freeze, extract, load, verify, switch. Switching before the verification is how a company goes live on numbers nobody has checked."},
    {"type": "mc", "q": "What belongs on a go-live readiness list?", "options": ["Users trained, permissions tested, reconciliations agreed, support route known", "A list of every page in the product", "The vendor's marketing deck", "The full chart of accounts printed"], "answer": 0, "why": "The list is the things that must be true before anyone logs in on Monday. Everything else is nice to have."},
  ],
  'd75': [
    {"type": "mc", "q": "The client wants bins, directed put-away and picks. What is the consultant's honest answer?", "options": ["That is advanced warehousing: scope it separately and say what it costs in time and money", "It is a checkbox in the setup", "It comes free with locations", "It cannot be done in Business Central"], "answer": 0, "why": "You are not expected to implement it, but you must recognise it to scope it and to say clearly what is out. Under-scoping it is how a project loses a month."},
    {"type": "tf", "q": "A functional consultant is expected to implement manufacturing end to end without help.", "answer": false, "why": "Recognise, scope, and say what is out. Pretending otherwise is how the client discovers the gap during UAT."},
  ],
  'd76': [
    {"type": "mc", "q": "The order desk works all day in Outlook. What is the cheapest useful integration?", "options": ["The Business Central Outlook add-in, so they can see and create documents without switching apps", "A custom API", "A data warehouse", "A Power BI report"], "answer": 0, "why": "Standard add-in first. Custom integration is the expensive answer to a problem the product already solved."},
    {"type": "tf", "q": "Enabling Copilot in Business Central is a setup decision before it is a development one.", "answer": true, "why": "The capabilities ship with the product; the consultant's job is to enable, govern and teach them. Building a capability is the developer's job, on MB-820."},
  ],
  'd77': [
    {"type": "mc", "q": "The last scenario day mixes all four areas. What is the pace you should practise?", "options": ["About three minutes per scenario, deciding and moving on", "Ten minutes per scenario until perfect", "Skip the ones you know", "Answer only the area you like"], "answer": 0, "why": "The exam does not give you ten minutes. Three minutes forces a decision, which is the skill being measured."},
    {"type": "tf", "q": "A scenario answer is complete when it names the setting and what it prevents.", "answer": true, "why": "That is the shape of a defensible answer: the setting, the effect, the consequence of getting it wrong."},
  ],
  'd78': [
    {"type": "mc", "q": "What matters most from mock exam 1?", "options": ["Which area lost the marks, and which answers were guesses", "The total score alone", "How fast you finished", "The number of questions"], "answer": 0, "why": "The score is a measurement; the pattern is the instruction. Guesses marked as guesses become the repair list."},
    {"type": "tf", "q": "A guess you marked as a guess is more useful than a guess you forgot.", "answer": true, "why": "Marking guesses is the only way to see the difference between knowing and being lucky, which decides what you revise."},
  ],
  'd79': [
    {"type": "mc", "q": "How do you close a line on the gap list?", "options": ["Re-do the Northwind task that exposed it", "Re-read the page that mentions it", "Watch a video about it", "Ask somebody else to explain it"], "answer": 0, "why": "By re-doing, not re-reading. A gap closes when your hands can do it, not when the page looks familiar."},
    {"type": "tf", "q": "The weakest area gets the whole hour on repair day.", "answer": true, "why": "Spreading the hour across four areas moves nothing. One area, one hour, then measure again."},
  ],
  'd80': [
    {"type": "mc", "q": "Mock 2: a previously strong area dropped. What does that usually mean?", "options": ["Fatigue, and the fix is pacing and rest rather than more content", "You forgot the area", "The mock is wrong", "The area got harder"], "answer": 0, "why": "Improvement matters more than the absolute number, and fatigue shows up exactly like that. It is information about stamina, not knowledge."},
    {"type": "tf", "q": "Mock 2 should be sat on the same terms as mock 1 to be comparable.", "answer": true, "why": "Same time, same conditions, same marking. Otherwise you are comparing two different tests and learning nothing."},
  ],
  'd81': [
    {"type": "mc", "q": "After the second repair day, what does more knowledge work cost?", "options": ["Confidence, because the returns flatten and the nerves grow", "Nothing", "Money", "A day of study"], "answer": 0, "why": "At this point the marginal hour is better spent on logistics and sleep than on another topic. That is a decision, not a feeling."},
    {"type": "tf", "q": "Redoing the second-weakest area's Northwind tasks is more useful than starting a new topic.", "answer": true, "why": "New topics at this stage add surface without depth. The weak areas are where the marks are."},
  ],
  'd82': [
    {"type": "mc", "q": "What is the menu-path drill for?", "options": ["Speed: finding pages from memory, then using Tell Me for the rest", "Memorising every field", "Learning shortcuts only", "Testing the licence"], "answer": 0, "why": "The exam assumes you know where things live. Twenty pages from memory is the drill, and Tell Me covers the rest honestly."},
    {"type": "tf", "q": "Tell Me is fine in the job, and the exam still expects you to know that the page exists.", "answer": true, "why": "It is a search box, not a cheat. What the exam punishes is not knowing a page exists at all, which is why the menu-path drill comes before the Tell Me habit."},
  ],
  'd83': [
    {"type": "mc", "q": "The day before the exam, what is the right workload?", "options": ["One light pass over your three weak points, then logistics and rest", "A full mock exam", "A new topic", "Nothing at all"], "answer": 0, "why": "Light review, then the practical facts: appointment, identification, test setup. A full mock the day before buys anxiety, not marks."},
    {"type": "tf", "q": "Checking the identification requirements and the test setup is part of exam preparation.", "answer": true, "why": "People fail on logistics more often than on knowledge. That is a preventable way to lose a month."},
  ],
  'd84': [
    {"type": "mc", "q": "After the exam, what is worth writing down?", "options": ["What you hesitated on, and what Northwind taught you", "The exact questions", "Your score only", "Nothing"], "answer": 0, "why": "What you hesitated on is what a client asks about in your first month. The note is for the job, not for the exam."},
    {"type": "tf", "q": "Passing the exam means you no longer need the Northwind company.", "answer": false, "why": "The company is the practice environment for the work itself. Keep it: the first real project will send you back to it."},
  ],

  /* ---- technical days 5-24 ---- */
  't5': [
    {"type": "mc", "q": "Why put the credit-limit rule in a codeunit instead of a page action?", "options": ["So a page, a job queue and a test can all call the same logic", "Because pages cannot contain code", "Because codeunits run faster", "Because codeunits need no symbols"], "answer": 0, "why": "A codeunit is where behaviour lives. Logic inside a page action cannot be reused or tested, so the second caller copies it and the two copies drift."},
    {"type": "tf", "q": "A procedure in a codeunit can be called from a page, a job queue entry and a test codeunit.", "answer": true, "why": "One implementation, three callers. That is the whole reason the rule lives there."},
  ],
  't6': [
    {"type": "mc", "q": "A bad order must be refused. Error or Message?", "options": ["Error: it stops the transaction and rolls it back", "Message: it shows text and lets the user continue", "Both do the same", "Neither: validate in the UI only"], "answer": 0, "why": "Error stops and rolls back; Message warns and continues. That single choice decides whether a bad document is refused or saved with a warning nobody reads."},
    {"type": "tf", "q": "A Message in the middle of posting still lets the transaction complete.", "answer": true, "why": "That is the difference from Error. Use Message for information, Error for a control."},
  ],
  't7': [
    {"type": "mc", "q": "What does an event subscriber let you do without touching Microsoft's code?", "options": ["React to something the product does, in your own procedure", "Change the base object", "Skip the licence", "Rewrite the posting routine"], "answer": 0, "why": "A subscriber is a procedure with the EventSubscriber attribute naming the object and event. It runs alongside the base code, which keeps receiving Microsoft's updates."},
    {"type": "tf", "q": "A subscriber on a Before event can stop the posting by raising an error.", "answer": true, "why": "Raising an error inside the subscriber rolls the transaction back, so a Before event is a real control point. It is also a real hazard: the base code never sees a chance to clean up. After events cannot stop anything."},
  ],
  't8': [
    {"type": "mc", "q": "Your log write throws an error inside a subscriber on posting. What happens to the invoice?", "options": ["The whole transaction rolls back, so the invoice is not posted either", "The invoice posts and the log is skipped", "The invoice posts twice", "Nothing: subscribers cannot fail"], "answer": 0, "why": "One transaction. A log write that throws takes the document with it, which is why logging inside a subscriber has to be defensive."},
    {"type": "tf", "q": "Making a subscriber fail on purpose is a legitimate way to prove the rollback behaviour.", "answer": true, "why": "The client will ask what happens when something goes wrong. The answer is a demonstration, not an assurance."},
  ],
  't9': [
    {"type": "mc", "q": "What is a query in AL?", "options": ["A read-only, set-based definition with columns, joins, filters and aggregation", "A page that writes to a table", "A report layout", "A scheduled task"], "answer": 0, "why": "No triggers, no writes. It pushes the work to the database instead of looping through records in AL, which is why it is fast on large tables."},
    {"type": "tf", "q": "A query can update the records it reads.", "answer": false, "why": "Queries are read-only by design. That is what makes them safe to expose to a page, an API and a report."},
  ],
  't10': [
    {"type": "mc", "q": "Why keep the query separate from the page that displays it?", "options": ["One definition can feed a page, an API and a report without three copies of the logic", "Because pages cannot read queries", "Because queries are faster than pages", "Because the page would not compile"], "answer": 0, "why": "The query reads, the page displays. Three copies of the same logic is three places to fix the same bug."},
    {"type": "tf", "q": "A page built on a query should reconcile to the same total as the ledger report.", "answer": true, "why": "If it does not, the query's filters are wrong. Reconciling is how you find out before the client does."},
  ],
  't11': [
    {"type": "mc", "q": "You need one more column on an existing Microsoft report. What do you create?", "options": ["A report extension adding the column and data item", "A copy of the base report", "A new report from scratch", "A table extension"], "answer": 0, "why": "A report extension rides along with the base report, which keeps receiving Microsoft's changes. A copy freezes at today's version."},
    {"type": "tf", "q": "A report extension needs the base report to exist at the version you depend on.", "answer": true, "why": "The dependency in app.json is what guarantees it. Without it the extension installs on a version that has no such report and fails at runtime."},
  ],
  't12': [
    {"type": "mc", "q": "The dataset has the new column but the PDF does not show it. Why?", "options": ["The layout was not updated, or a different layout is selected for that report", "The column needs a number series", "The report needs republishing twice", "The user lacks permission"], "answer": 0, "why": "The layout is a separate artefact. A dataset change reaches paper only after the layout carries it and that layout is the selected one."},
    {"type": "tf", "q": "Changing the dataset is enough to change what prints.", "answer": false, "why": "Nothing prints from the dataset directly. Layout first, then the selection, then the proof on a real posted document."},
  ],
  't13': [
    {"type": "mc", "q": "A filter on a field that has no matching key on the table usually costs what?", "options": ["A scan of the table instead of a key lookup", "A compile error", "A FlowField calculation", "A cached read"], "answer": 0, "why": "Keys decide how the database finds rows. Without one that matches the filter, the engine reads the table. On 100 rows that is invisible; on a million it is the whole problem, which is why you measure before and after."},
    {"type": "tf", "q": "SumIndexFields on a key let the database answer a total without reading every row.", "answer": true, "why": "That is what SIFT is for. It is the difference between a card that opens instantly and one that makes the user wait."},
  ],
  't14': [
    {"type": "mc", "q": "A FlowField is fine on a card and expensive on a list of a thousand rows. Why?", "options": ["It is calculated on demand, so a list repeats the calculation for every row unless the page is set up to avoid it", "It stores a copy of the data", "It needs a licence", "It only works on pages"], "answer": 0, "why": "Calculated when read. On one card that is one calculation; on a list it is one per row, unless the page or the code fetches the set in one go, which is the fix the next question is about."},
    {"type": "tf", "q": "Replacing a FlowField on a list with a query can make the page faster.", "answer": true, "why": "One set-based read instead of a thousand per-row calculations. That is the usual fix, and it is why queries are taught before performance."},
  ],
  't15': [
    {"type": "mc", "q": "What does an API page define?", "options": ["The endpoint, the fields and the key", "The report layout", "The permission set", "The number series"], "answer": 0, "why": "In the cloud there is no SQL access, so the API page is the supported integration surface. The fields and the key are what a consumer depends on."},
    {"type": "tf", "q": "An API page works in the cloud where direct database access is not available.", "answer": true, "why": "That is exactly why it exists. Reading a table with a GET is the modern replacement for the old SQL views."},
  ],
  't16': [
    {"type": "mc", "q": "A consumer reads your endpoint. You rename a field. What happens?", "options": ["The consumer breaks: the field names and the key are a contract", "Nothing, the API adapts", "The page recompiles", "The extension uninstalls"], "answer": 0, "why": "Once somebody reads it, names are a contract. The safe change is additive: add the new field, migrate the consumer, then retire the old one."},
    {"type": "tf", "q": "Adding a new field marked as required to an existing API endpoint is a safe change.", "answer": false, "why": "A required field breaks every writer that does not send it. Additive and optional is safe; required is a breaking change that needs a version or a coordinated rollout."},
  ],
  't17': [
    {"type": "mc", "q": "What makes a cue worth putting on a role centre?", "options": ["It answers a question the role acts on today, and it loads fast enough to be seen", "It looks good", "It counts every record in a table", "It is a FlowField"], "answer": 0, "why": "A cue is a count from a query. If nobody acts on the number it is decoration, and if it takes seconds it makes the home page feel broken."},
    {"type": "tf", "q": "An action tile runs something; a cue only displays a count.", "answer": true, "why": "Two different jobs on the same page. Confusing them is why some home pages are full of numbers nobody clicks."},
  ],
  't18': [
    {"type": "mc", "q": "What proves a role centre actually works?", "options": ["Signing in as a user with that profile and using it", "Assigning the profile in setup", "Publishing the extension", "Reading the page definition"], "answer": 0, "why": "Assignment is the deployment step; using it as that user is the proof. A cue that takes seconds to load only shows up when somebody with that profile logs in."},
    {"type": "tf", "q": "A profile can be tested by looking at it from your admin account.", "answer": false, "why": "The admin account has different permissions and a different menu. The only honest test is the user's own login."},
  ],
  't19': [
    {"type": "mc", "q": "What do you need before telemetry is readable?", "options": ["A destination such as Application Insights, and a way to query it", "A licence upgrade", "A new extension", "A job queue entry"], "answer": 0, "why": "Telemetry arrives as events with a signal name and dimensions. Without a destination and a query tool you have nothing to read."},
    {"type": "tf", "q": "Triggering a known event and finding it in the destination is the way to prove telemetry works.", "answer": true, "why": "Known cause, known effect. Otherwise you are guessing whether silence means no events or no pipeline."},
  ],
  't20': [
    {"type": "mc", "q": "Which three signals answer most support conversations?", "options": ["Long-running queries, errors, and extension lifecycle events", "Page views, clicks and scrolls", "Licence use, users and companies", "Backups, restores and upgrades"], "answer": 0, "why": "Slow, broken and changed. Those three cover almost every \"why was it like that yesterday\" question, and knowing the catalogue lets you write the query in advance."},
    {"type": "tf", "q": "You need an Azure subscription to know which telemetry signals exist.", "answer": false, "why": "The catalogue is documentation. You can write the query before you have anywhere to run it, which is what the day asks for."},
  ],
  't21': [
    {"type": "mc", "q": "Where does the debugger belong for day-to-day work?", "options": ["A sandbox, because a breakpoint in production stops real users mid-transaction", "Production, whenever it is technically possible", "Either one, it makes no difference", "Only on-premises installations"], "answer": 0, "why": "Production debugging exists as a controlled exception, not as a habit. A breakpoint holds a live session, and on a busy tenant that is a user waiting."},
    {"type": "tf", "q": "The call stack tells you who called the code you are stopped in.", "answer": true, "why": "Breakpoints, step over, step into and the call stack are the three tools you need. Everything else is convenience."},
  ],
  't22': [
    {"type": "mc", "q": "You throw an error mid-posting in front of the client. What are you proving?", "options": ["That the transaction rolls back and nothing is half-written", "That the code is slow", "That the sandbox is broken", "That the user needs a new licence"], "answer": 0, "why": "A rollback is a feature. Either the whole document exists or none of it does, and the client should see that with their own eyes."},
    {"type": "tf", "q": "A half-posted document is a normal outcome when something fails mid-posting.", "answer": false, "why": "The transaction is all or nothing. A half-written document would mean somebody committed part of the work outside the transaction."},
  ],
  't23': [
    {"type": "mc", "q": "You publish the same version again with no version change. What happens to the installed app?", "options": ["Nothing installs, which looks exactly like a failed deploy", "It upgrades in place", "It uninstalls the old version", "It creates a second app"], "answer": 0, "why": "An upgrade only installs when the incoming version is higher. Bumping the version is the step people forget, and then they debug a deploy that never happened."},
    {"type": "tf", "q": "A higher version number is what makes an upgrade install over the previous build.", "answer": true, "why": "Version is the trigger. That is why shipping 1.0.0.1 and proving the upgrade path is part of the day."},
  ],
  't24': [
    {"type": "mc", "q": "What has to be on the one page the client's IT keeps?", "options": ["Object ranges, dependencies, version, how to uninstall, and what happens to the data", "A screenshot of every page", "The full source code", "The developer's CV"], "answer": 0, "why": "Those five answer the questions IT will actually ask after you leave. A consultant who can read that page can answer the client without a developer."},
    {"type": "tf", "q": "A handover page is optional if the client has the source in a repository.", "answer": false, "why": "Source is not an answer to \"what happens if we uninstall it\". The handover page is what makes the extension supportable by somebody who is not you."},
  ],

  /* ---- MB-820 days 1-21 ---- */
  'm1': [
    {"type": "mc", "q": "What are symbols in an AL project?", "options": ["The compiled definitions of the base application that your code compiles against", "A licence file", "The app's icon set", "The translation file"], "answer": 0, "why": "Without symbols the compiler does not know what Item or Customer is, and every base object shows as an error. You download them from the sandbox, not from the internet."},
    {"type": "tf", "q": "On Business Central online, an extension has to be published as an app.", "answer": true, "why": "There is no direct access to the database or the base objects in the cloud. The extension model is the supported way to change anything."},
  ],
  'm2': [
    {"type": "mc", "q": "What does the idRanges field in app.json protect you from?", "options": ["Object number collisions with another app on the same tenant", "Running out of table fields", "Licence overuse", "Losing the symbols"], "answer": 0, "why": "Two apps cannot both define table 50100. Each app declares the range it owns, and a collision blocks or breaks deployment."},
    {"type": "tf", "q": "Publishing the same version again upgrades the extension.", "answer": false, "why": "An upgrade only installs when the version is higher. The same version republished is ignored, which looks exactly like a failed deploy."},
  ],
  'm3': [
    {"type": "mc", "q": "You need a new table of your own. Which object?", "options": ["table", "tableextension", "pageextension", "enumextension"], "answer": 0, "why": "A tableextension adds to an existing table; it cannot create one. Your own data needs its own table and its own number in your range."},
    {"type": "tf", "q": "A table extension can change the data type of a field that already exists in the base table.", "answer": false, "why": "You add fields and keys; you do not rewrite Microsoft's fields. Anything that needs a different type is a new field next to the old one."},
  ],
  'm4': [
    {"type": "mc", "q": "Which page type shows one record at a time?", "options": ["Card", "List", "Worksheet", "Role Center"], "answer": 0, "why": "Card is one record, List is many. Choosing wrong means either a list of one row or a card the user cannot scan."},
    {"type": "tf", "q": "A page extension can add an action to an existing page.", "answer": true, "why": "Fields, actions and layout all come through a page extension. That is how you add a button to a Microsoft page without touching it."},
  ],
  'm5': [
    {"type": "mc", "q": "What is the difference between publish and install?", "options": ["Publish uploads the package; install runs the install codeunit and makes it active", "They are the same step", "Install uploads, publish activates", "Publish deletes the old data"], "answer": 0, "why": "Publish puts the package on the tenant; install makes it do something. That is why a published extension can sit there doing nothing."},
    {"type": "tf", "q": "Uninstalling an extension deletes the data it stored in its own tables.", "answer": false, "why": "Uninstall removes the functionality and keeps the data, which is why uninstall behaviour has to be written down in the handover page."},
  ],
  'm6': [
    {"type": "mc", "q": "Where do you attach the debugger?", "options": ["A sandbox environment", "Production, if you are quick", "Any environment, it makes no difference", "Only on-premises"], "answer": 0, "why": "Stopping a session in production stops real users mid-transaction. Sandbox is the only place the debugger belongs."},
    {"type": "tf", "q": "Snapshot debugging lets you record what happened and read it later.", "answer": true, "why": "That is what makes it usable for a problem that already passed: you take a snapshot, then step through the recorded calls."},
  ],
  'm7': [
    {"type": "mc", "q": "What does the week 1 review ask you to do with every object you wrote?", "options": ["Say out loud what it is for, and what would break without it", "Delete the ones you cannot explain", "Add a caption to each", "Move them into one file"], "answer": 0, "why": "If you cannot say what an object is for, it is copied code. The review is where the week either makes sense or does not."},
    {"type": "tf", "q": "An object you cannot explain is usually an object you copied.", "answer": true, "why": "That is the signal the review is looking for. It is cheaper to find it now than during a support call in six months."},
  ],
  'm8': [
    {"type": "mc", "q": "What decides whether a variable can be seen outside a procedure?", "options": ["Its scope: local to the procedure, or global to the object", "Its data type", "Its name", "The app.json version"], "answer": 0, "why": "Scope, not type. A global variable lives for the life of the object instance, which is why so much AL keeps state in globals by accident."},
    {"type": "tf", "q": "An Enum is an object you can extend; an Option is declared inline on the field.", "answer": true, "why": "That is why new AL prefers enums: another app can extend an enum, and nobody can extend your inline option."},
  ],
  'm9': [
    {"type": "mc", "q": "Which pair walks a filtered set of records?", "options": ["FindSet and Next", "Get and Modify", "FindFirst and Insert", "Reset and DeleteAll"], "answer": 0, "why": "FindSet positions on the first matching record and Next moves through the set. The filter runs in the database, which is the whole point."},
    {"type": "tf", "q": "Looping through every record and testing a condition in AL is usually slower than filtering the same condition.", "answer": true, "why": "The filter runs in the database; the loop runs row by row across the wire. On a large table the difference is the whole page load."},
  ],
  'm10': [
    {"type": "mc", "q": "What does an internal procedure allow?", "options": ["Calls from inside your own app only", "Calls from any app on the tenant", "No calls at all", "Calls only from pages"], "answer": 0, "why": "Internal keeps the surface inside your app; public is the surface other apps can depend on. Anything public is a contract you now maintain."},
    {"type": "tf", "q": "A public procedure is part of your app's contract with other apps.", "answer": true, "why": "Renaming or removing it breaks whoever calls it. That is why the surface is kept small on purpose."},
  ],
  'm11': [
    {"type": "mc", "q": "A field must never be blank when the record is saved. Which call?", "options": ["TestField in the table's trigger", "Confirm in the page action", "Error in the page's OnOpenPage", "Message in the report"], "answer": 0, "why": "TestField validates the field against its rules and raises the standard error if it fails. Validation belongs at the field, not in whichever page happens to save it."},
    {"type": "tf", "q": "Confirm returns false when the user answers No.", "answer": true, "why": "That return value is what stops the code from continuing. Ignoring it is how a confirmation becomes decoration."},
  ],
  'm12': [
    {"type": "match", "q": "Match each to what it does.", "pairs": [["Key", "Orders the data and makes lookups fast"], ["TableRelation", "Requires the value to exist in another table"], ["SumIndexFields", "Lets the database answer a total from the index"], ["FlowField", "Calculates the value when it is read"]], "why": "Keys and SumIndexFields are about speed, TableRelation about correctness, FlowField about freshness at read time. Confusing the last two is how a list page crawls."},
    {"type": "mc", "q": "SumIndexFields only works on what?", "options": ["A key", "A FlowField", "A page control", "A report dataitem"], "answer": 0, "why": "SIFT is a property of a key. Without the key the database has to read every row to produce the total."},
  ],
  'm13': [
    {"type": "mc", "q": "Where does validation of a field belong?", "options": ["In the field's OnValidate trigger on the table", "In the page's action", "In the report's OnAfterGetRecord", "In a job queue entry"], "answer": 0, "why": "On the table, so every path that sets the field gets the same rule. Validation in a page only protects the page that has it."},
    {"type": "tf", "q": "OnInsert fires before the record is written to the database.", "answer": true, "why": "That is the moment to fill defaults and refuse bad records. After the insert you are cleaning up instead of preventing."},
  ],
  'm14': [
    {"type": "mc", "q": "The review asks you to write the same feature twice. Why?", "options": ["So you can see which construct fits and keep the better one", "To practise typing", "Because AL needs both versions", "To test the compiler"], "answer": 0, "why": "The language is small; the judgement is knowing when to filter, when to validate, and where to fail early. Writing it twice is how that judgement arrives."},
    {"type": "tf", "q": "Failing early with a clear message is usually better than carrying a bad value forward.", "answer": true, "why": "Every step the bad value travels adds a place where it can be blamed on something else."},
  ],
  'm15': [
    {"type": "mc", "q": "What makes a List page show many records?", "options": ["The repeater bound to the source table", "A FactBox part", "The Role Center", "The request page"], "answer": 0, "why": "The repeater is the list. SourceTable says which records, the repeater fields say which columns."},
    {"type": "tf", "q": "Actions on a List page are declared in the page's actions area.", "answer": true, "why": "Actions belong to the page, and what they do belongs in a codeunit. A page full of logic is the thing you cannot test."},
  ],
  'm16': [
    {"type": "match", "q": "Match the page part to its job.", "pairs": [["Part", "Hosts another page inside this page"], ["FactBox", "Shows related facts beside the record"], ["Role Center", "The home page a profile gives the user"], ["Repeater", "Repeats a row per record in a list"]], "why": "A part is the container; a FactBox is one use of it. The Role Center is where a role starts the day, which is why it is a profile decision."},
    {"type": "mc", "q": "What decides which Role Center a user lands on?", "options": ["The user's profile", "The licence", "The company name", "The number series"], "answer": 0, "why": "Profile, not permission. That is why the same permission set can still leave a user staring at the wrong home page."},
  ],
  'm17': [
    {"type": "mc", "q": "What is an assisted setup guide for?", "options": ["Walking a user through the setup steps in order, inside the product", "Replacing the setup tables", "Granting permissions", "Publishing the extension"], "answer": 0, "why": "It is onboarding in the product: the user does the steps and learns them at the same time. That is why it is part of the user assistance model."},
    {"type": "tf", "q": "A view is a saved filter set a profile can add for a user.", "answer": true, "why": "Views are how a profile narrows a page to the rows that role cares about, without a developer and without a new page."},
  ],
  'm18': [
    {"type": "mc", "q": "In a report, what do dataitems and columns do?", "options": ["Dataitems select the records; columns are the fields that reach the layout", "Columns select the records", "Dataitems design the page", "They do the same job"], "answer": 0, "why": "The data model and the layout are separate artefacts. The dataset decides what exists; the layout decides what it looks like."},
    {"type": "tf", "q": "A report with a dataset and no layout prints nothing.", "answer": true, "why": "The layout is what turns the dataset into paper. That is why a dataset change only reaches the client after the layout carries it."},
  ],
  'm19': [
    {"type": "mc", "q": "What is a ProcessingOnly report for?", "options": ["Doing work without printing anything", "Printing without a dataset", "Replacing a codeunit", "Running on a page"], "answer": 0, "why": "It runs the logic and skips the output. It is the old way to make something runnable from the UI before a codeunit and a page action did the same job."},
    {"type": "tf", "q": "The request page is the dialog a user sees before the report runs.", "answer": true, "why": "Filters and options live there. A report with no request page runs on whatever filters the caller set, which is how the wrong data gets printed."},
  ],
  'm20': [
    {"type": "mc", "q": "What is the difference between a report extension and a substituted report?", "options": ["The extension adds to the base report; the substitution replaces it entirely", "They are the same thing", "The extension replaces; the substitution adds", "Only extensions work in the cloud"], "answer": 0, "why": "A substitution is the heavy tool: you own the whole report from then on, including Microsoft's future changes. The extension rides along instead."},
    {"type": "tf", "q": "A substituted report stops receiving improvements made to the base report.", "answer": true, "why": "You replaced it. That is the trade: full control in exchange for owning it forever."},
  ],
  'm21': [
    {"type": "mc", "q": "A page with forty fields on it is best described as what?", "options": ["Unread: the user cannot find the four fields they need", "Thorough", "Fast", "Accessible"], "answer": 0, "why": "Objects exist for a person. Choosing what the user sees is the design work; showing everything is refusing to do it."},
    {"type": "tf", "q": "The week 3 test is whether a colleague can use the screen without you explaining it.", "answer": true, "why": "That is the only honest measure of a page. If it needs a narration, the narration is the missing design."},
  ],

  /* ---- MB-820 days 22-42 ---- */
  'm22': [
    {"type": "mc", "q": "When does an install codeunit run?", "options": ["Once, when the app is installed on the tenant", "Every time a user opens the app", "On every publish, even the same version", "Every night"], "answer": 0, "why": "Subtype Install runs once at install, which is where seed records and setup defaults belong. Code that must run on every upgrade is an upgrade codeunit instead."},
    {"type": "tf", "q": "Seeding default records in a codeunit that runs on page open is the same as using an install codeunit.", "answer": false, "why": "Page-open code runs whenever somebody opens the page. Install code runs once. The first is a performance and duplicate-record bug waiting to happen."},
  ],
  'm23': [
    {"type": "mc", "q": "You want other apps to react when your code finishes something. What do you raise?", "options": ["An IntegrationEvent you publish", "A Message", "An Error", "A page action"], "answer": 0, "why": "IntegrationEvent is the public extension point other apps can subscribe to. BusinessEvent is for a named business moment; both are declared, not invented at the call site."},
    {"type": "tf", "q": "A subscriber must name the object and the event it listens to in its attribute.", "answer": true, "why": "EventSubscriber names the publisher, the event and the target. Without it the procedure is just dead code that never runs."},
  ],
  'm24': [
    {"type": "mc", "q": "What does an interface give you that a base codeunit does not?", "options": ["Procedure signatures without bodies, so several implementations can be swapped by an enum", "Faster execution", "Automatic permissions", "A page"], "answer": 0, "why": "The interface is the contract; the enum picks which implementation runs. That is how you add a second behaviour without editing the caller."},
    {"type": "tf", "q": "An enum can implement an interface by mapping each option to a codeunit.", "answer": true, "why": "That mapping is the runtime choice. It is also why adding a new option means adding the codeunit behind it, not an If statement in the caller."},
  ],
  'm25': [
    {"type": "mc", "q": "A new field was added to a table and existing records need a value. Where does that go?", "options": ["An upgrade codeunit with Subtype Upgrade and the right version list", "An install codeunit", "A page trigger", "A report"], "answer": 0, "why": "Upgrade runs when an installed app is replaced by a higher version. Install only runs on a fresh install, so it will never touch the client's existing data."},
    {"type": "tf", "q": "An upgrade codeunit runs once per version, not on every start.", "answer": true, "why": "The version list is what makes that true. It is also why the version number matters: no higher version, no upgrade."},
  ],
  'm26': [
    {"type": "mc", "q": "What is a query object best at?", "options": ["A read-only, joined and aggregated data model for reporting", "Writing records faster", "Replacing a page", "Holding secrets"], "answer": 0, "why": "Dataitems can be joined, filtered and summed in the database. It is the right tool when the question is a set, not a record."},
    {"type": "tf", "q": "A query can aggregate a Sum across joined tables.", "answer": true, "why": "That is the point: one database call instead of a loop. Which is why a report built on a query stays fast as the data grows."},
  ],
  'm27': [
    {"type": "mc", "q": "Your app adds a table and a page. What must ship with them?", "options": ["A permission set granting the rights, and an entitlement so the objects can be reached", "A second app", "A number series", "A job queue entry"], "answer": 0, "why": "Objects nobody can be granted are objects nobody can use. Permission sets and entitlements are part of shipping, not an afterthought."},
    {"type": "tf", "q": "You can extend an existing permission set instead of creating a parallel one.", "answer": true, "why": "Extending keeps one set per role. A parallel set is how a tenant ends up with two sets that disagree."},
  ],
  'm28': [
    {"type": "mc", "q": "Which of your objects is a contract you now maintain?", "options": ["Anything public that other apps can call", "Every object in the app", "Only the tables", "Only the pages"], "answer": 0, "why": "Public procedures, events, interfaces and API pages are promises. Everything else stays private so you can change it without breaking somebody."},
    {"type": "tf", "q": "Keeping the public surface small is a design decision, not a restriction to work around.", "answer": true, "why": "Every public object is something you cannot change freely later. The review asks you to write down which is which before the client's second app depends on it."},
  ],
  'm29': [
    {"type": "mc", "q": "You call an external REST service. What must the code handle before it reads the body?", "options": ["The status code and the failure case", "The page layout", "The number series", "The permission set"], "answer": 0, "why": "A 200 with a body is the happy path. A 401, a 500 or a timeout is the case the client will call about, and it is the one that has to be handled."},
    {"type": "tf", "q": "HttpClient is the object that sends the request; the response carries the status and content.", "answer": true, "why": "Send, then read status and content. Reading content before checking the status is how an error page gets parsed as if it were data."},
  ],
  'm30': [
    {"type": "mc", "q": "What does ReadFrom do on a JsonObject?", "options": ["Parses a JSON string into the object, and can fail if the text is not valid JSON", "Sends the object to a service", "Deletes the object", "Writes it to a file"], "answer": 0, "why": "Every read can fail, so it belongs in a controlled path with a clear error. A malformed document that throws an untranslated error is a support ticket."},
    {"type": "tf", "q": "A JSON read that fails should surface a message a user can act on, not a raw parser error.", "answer": true, "why": "The parser error tells the user nothing about what to fix. Wrapping it with the field or the document that broke is the difference between a fix and a call."},
  ],
  'm31': [
    {"type": "mc", "q": "Which four properties build the OData URL of an API page?", "options": ["APIPublisher, APIGroup, APIVersion, EntityName", "Name, Caption, SourceTable, PageType", "ID, Name, Publisher, Version", "APIVersion, Caption, Key, Fields"], "answer": 0, "why": "Those four make the endpoint, which is why they are a contract: change one and every consumer's URL breaks."},
    {"type": "tf", "q": "An API page is the supported integration surface in the cloud.", "answer": true, "why": "There is no direct database access there. The API page defines the endpoint, the fields and the key, and other systems read it over OData."},
  ],
  'm32': [
    {"type": "mc", "q": "What is an unbound action?", "options": ["A procedure exposed at the service root and called by name, with no record behind it", "An action on one entity", "A page action", "A scheduled task"], "answer": 0, "why": "Unbound has no entity, bound hangs off one record. Choosing wrong gives the consumer an endpoint that needs an id it does not have."},
    {"type": "tf", "q": "A bound action operates on one specific entity instance.", "answer": true, "why": "That is what makes it useful for something like posting a document: the record is the subject of the action."},
  ],
  'm33': [
    {"type": "mc", "q": "Where does an API key belong in an AL extension?", "options": ["IsolatedStorage, so no page exposes it", "A setup table field", "A label", "app.json"], "answer": 0, "why": "IsolatedStorage keeps per-user or per-company secrets out of any page and any export. A key in a table is a key in every backup and every Excel export."},
    {"type": "tf", "q": "A secret stored in IsolatedStorage can be read from a page without extra code.", "answer": false, "why": "That is the point: no page exposes it. Your code reads it by key and scope, and a user cannot look it up in the UI."},
  ],
  'm34': [
    {"type": "mc", "q": "What does SetLoadFields do?", "options": ["Loads only the fields you name, so the query reads less", "Locks the record", "Creates a key", "Skips validation"], "answer": 0, "why": "Reading fewer columns is the cheapest performance win in AL, and it is measurable. Read Scale-Out is the other lever: read-only queries go to a replica."},
    {"type": "tf", "q": "Read Scale-Out sends read-only queries to a secondary replica.", "answer": true, "why": "That is how heavy reporting stops slowing the users who are writing. It only helps read-only work, which is why the two levers are taught together."},
  ],
  'm35': [
    {"type": "mc", "q": "What is the first thing to document about every external call your app makes?", "options": ["What happens when it fails, times out, or returns an error", "The URL only", "The vendor's name", "The response size"], "answer": 0, "why": "Integration is failure handling. The happy path is the easy ten percent, and the 2am question is always what the app does when the other side is down."},
    {"type": "tf", "q": "A retry loop with no limit is a safe way to handle a failing service.", "answer": false, "why": "It turns one failure into a storm and can get the tenant throttled. Retries need a limit, a delay and a place where the failure is recorded."},
  ],
  'm36': [
    {"type": "mc", "q": "What does the Test Toolkit give you?", "options": ["Test libraries such as Library Assert, so tests can assert instead of print", "A licence", "A production environment", "A page designer"], "answer": 0, "why": "A test codeunit has Subtype Test and each procedure is a test method. Without the libraries you are writing your own assertions, badly."},
    {"type": "tf", "q": "A test codeunit needs Subtype Test to be discovered by the test runner.", "answer": true, "why": "The subtype is what marks it. A codeunit that looks like a test but has no subtype simply never runs."},
  ],
  'm37': [
    {"type": "mc", "q": "Why test through a TestPage instead of calling the table directly?", "options": ["So triggers and validation run the way they do for a user", "Because tables cannot be tested", "Because it is faster", "Because pages are required for tests"], "answer": 0, "why": "A TestPage sets fields and invokes actions as a user does, so the validation path is exercised. Testing around the page tests a system the user never touches."},
    {"type": "tf", "q": "A test that bypasses the page can pass while the real screen is broken.", "answer": true, "why": "That is the failure mode the day is about. The test has to drive the same path the user drives."},
  ],
  'm38': [
    {"type": "mc", "q": "What telemetry does the platform already emit?", "options": ["Errors, long running queries, extension lifecycle events and web service calls", "Only your custom events", "Only page views", "Nothing until you add it"], "answer": 0, "why": "Most of what you need to answer a support question is already there. Knowing the catalogue is what lets you write the query before the call."},
    {"type": "tf", "q": "Telemetry needs a destination such as Application Insights before you can query it.", "answer": true, "why": "Events with a signal name and dimensions have to land somewhere. Without a destination you have silence, which is not the same as no errors."},
  ],
  'm39': [
    {"type": "mc", "q": "What does Session.LogMessage let you do?", "options": ["Write a custom trace with a verbosity, category, event id and dimensions", "Change the database", "Stop the transaction", "Send an email"], "answer": 0, "why": "Use it for decisions your code makes that you will want to explain later. The dimensions are what make the query possible at 2am."},
    {"type": "tf", "q": "A custom telemetry event should carry the dimensions you will filter on later.", "answer": true, "why": "An event with no dimensions tells you something happened but not where or to whom. The dimensions are the whole value."},
  ],
  'm40': [
    {"type": "mc", "q": "What does a pipeline add over publishing from your laptop?", "options": ["The same build and publish, repeatably, on every change", "Faster compiles", "A licence", "Automatic translations"], "answer": 0, "why": "ALM is repeatability: source control, a build, a publish, analyzers that fail the build on rules. A manual publish is a step nobody can reproduce."},
    {"type": "tf", "q": "Code analyzers can be configured to fail a build on a rule violation.", "answer": true, "why": "That is how a team standard stays a standard. A warning nobody reads is a suggestion."},
  ],
  'm41': [
    {"type": "mc", "q": "Which app type adds functionality for a tenant?", "options": ["Add-on app", "Connect app", "Library app", "Dependency app"], "answer": 0, "why": "Add-on adds features, connect integrates an external service, library carries shared code, dependency only exists inside another app. Choosing wrong changes what Marketplace will even accept."},
    {"type": "tf", "q": "A dependency app can be installed on a tenant on its own.", "answer": false, "why": "It only exists inside the app that depends on it. That is the difference from a library app, which can also be installed alone."},
  ],
  'm42': [
    {"type": "mc", "q": "What is the useful output of this review day?", "options": ["Your score per exam area and the three weakest topics, written down with a date", "A certificate", "A new extension", "A list of every page"], "answer": 0, "why": "The six areas have different weights, so the score per area tells you where the next hour goes. Without that, revision is comfort."},
    {"type": "tf", "q": "Revising by comfort is how a weak area stays weak until exam day.", "answer": true, "why": "It feels productive because it is easy. The per-area score is what makes the decision for you."},
  ],
};
