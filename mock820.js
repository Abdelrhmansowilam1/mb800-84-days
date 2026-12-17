/* MB-820 mock bank. Original questions written from Microsoft's published objectives. */
var MB820MOCK = {
 "questions": [
  {
   "type": "single",
   "area": "Design",
   "q": "A customer needs three extra fields on the Item table that only their tenant uses. The base application must stay upgradable. What do you build?",
   "options": [
    "A table extension in an AL extension",
    "A new table that copies the Item fields",
    "A SQL trigger on the Item table",
    "A page personalization that adds the fields"
   ],
   "answer": 0,
   "why": "A table extension adds fields to an existing table without touching base code, so the base app can still be upgraded."
  },
  {
   "type": "single",
   "area": "Design",
   "q": "An ISV wants one app that any Business Central customer can install from Microsoft's marketplace. Which distribution model must the app meet the rules for?",
   "options": [
    "AppSource app",
    "Per-tenant extension",
    "On-premises customisation",
    "A Power BI template app"
   ],
   "answer": 0,
   "why": "AppSource apps are validated against Microsoft's technical and business rules and are built for many tenants; a per-tenant extension is for one customer."
  },
  {
   "type": "single",
   "area": "Design",
   "q": "Power BI must read sales header and sales line data joined together. The data will be pulled on a schedule by an external tool. Which object exposes that shape?",
   "options": [
    "A query object published as a web service",
    "A card page",
    "A report request page",
    "A permission set"
   ],
   "answer": 0,
   "why": "A query defines joined dataitems and columns and can be published as an OData web service, which is what Power BI consumes."
  },
  {
   "type": "single",
   "area": "Design",
   "q": "A list page takes 20 seconds to open because it shows a FlowField over thousands of rows. Which design change fixes the cause?",
   "options": [
    "Remove the FlowField from the list and show it on the card",
    "Add a second FlowField beside it",
    "Turn on the cache for the list",
    "Change the page type to a worksheet"
   ],
   "answer": 0,
   "why": "A FlowField in a list is calculated for every row; moving it to the card means it is calculated once, for one record."
  },
  {
   "type": "single",
   "area": "Design",
   "q": "A user must be able to post sales invoices but must not change the general ledger setup. What is the correct design?",
   "options": [
    "A custom permission set with only the permissions the job needs",
    "Give the user the SUPER permission set",
    "Remove the user's profile",
    "Hide the setup pages with page personalization only"
   ],
   "answer": 0,
   "why": "Least privilege: a purpose-built permission set grants what the job needs. Personalization hides screens but does not stop access."
  },
  {
   "type": "multi",
   "area": "Design",
   "q": "Which two are valid reasons to build an extension instead of changing base application code?",
   "options": [
    "The base application stays upgradable",
    "The customisation is supported by Microsoft's extensibility model",
    "The extension always runs faster than base code",
    "Extensions remove the need for testing"
   ],
   "answer": [
    0,
    1
   ],
   "pick": 2,
   "why": "Extensibility keeps the base app upgradable and supported. It says nothing about speed, and it does not replace testing."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "Which app.json property is the app's permanent identity and must never change once the app is published?",
   "options": [
    "id (the GUID)",
    "name",
    "publisher",
    "version"
   ],
   "answer": 0,
   "why": "The id GUID is how Business Central recognises the app across upgrades; changing it makes it a different app."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "Which app.json property limits the object numbers your extension may use?",
   "options": [
    "idRanges",
    "dependencies",
    "platform",
    "resourceExposurePolicy"
   ],
   "answer": 0,
   "why": "idRanges declares the object number range the app owns, and the compiler rejects objects outside it."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "Your project uses a table from another extension and the build fails saying the name does not exist. What is missing?",
   "options": [
    "A dependency on that extension in app.json, plus its symbols",
    "A second app.json",
    "A permission set",
    "A launch configuration for production"
   ],
   "answer": 0,
   "why": "The compiler needs the other app declared as a dependency and its symbols downloaded before it can resolve the object."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "Which file tells Visual Studio Code which environment to publish to and how to authenticate?",
   "options": [
    "launch.json",
    "app.json",
    "settings.json",
    "ruleset.json"
   ],
   "answer": 0,
   "why": "launch.json holds the environment name, type (Sandbox or Production) and authentication settings used for publish and debug."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "What are symbols used for in an AL project?",
   "options": [
    "They let the compiler resolve objects that live in the base app and in dependencies",
    "They compress the .app file",
    "They store the app's licence",
    "They generate the page layouts"
   ],
   "answer": 0,
   "why": "Symbols are the downloaded metadata of the apps you depend on, so your code can reference their objects and fields."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "You must put a per-tenant extension into a customer's online environment. Where does it go?",
   "options": [
    "Uploaded as an .app in the Business Central admin center for that environment",
    "Copied into the SQL database",
    "Imported through a configuration package",
    "Pasted into the customer's OneDrive"
   ],
   "answer": 0,
   "why": "Online environments take extensions as .app files through the admin center (or an automation pipeline that calls the same APIs)."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "Two developers must work on the same extension without overwriting each other. Which practice is required?",
   "options": [
    "Source control with branches, and a build that compiles every change",
    "One shared folder on a network drive",
    "Emailing the .app back and forth",
    "Editing the same sandbox at the same time"
   ],
   "answer": 0,
   "why": "Branches isolate work and a CI build catches what merges break; a shared sandbox gives no history and no isolation."
  },
  {
   "type": "single",
   "area": "Install & deploy",
   "q": "After an upgrade you must fill a new field on existing records once. Where does that code belong?",
   "options": [
    "An upgrade codeunit (Subtype = Upgrade) that runs once per company",
    "An OnInsert trigger on the table",
    "A page trigger on the list",
    "A scheduled report"
   ],
   "answer": 0,
   "why": "Upgrade codeunits run during the extension upgrade, once per company, which is exactly the once-only moment for data fixes."
  },
  {
   "type": "order",
   "area": "Install & deploy",
   "q": "Put the steps for getting a new AL extension into a sandbox in the right order.",
   "options": [
    "Create the project and fill in app.json",
    "Download symbols for the dependencies",
    "Compile the extension",
    "Publish and install the extension to the sandbox",
    "Run the tests against the published extension"
   ],
   "answer": [
    0,
    1,
    2,
    3,
    4
   ],
   "why": "app.json first, then symbols, then a compile, then publish and install, and only then can tests run against it."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which object stores data in Business Central?",
   "options": [
    "Table",
    "Codeunit",
    "Query",
    "XMLport"
   ],
   "answer": 0,
   "why": "Tables hold the data; the other objects read it, move it or hold logic."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which object adds a field to the standard Customer table?",
   "options": [
    "tableextension",
    "pageextension",
    "reportextension",
    "enumextension"
   ],
   "answer": 0,
   "why": "A table extension adds fields and triggers to an existing table; a page extension only changes how it is shown."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which AL statement adds a field to an existing page's layout?",
   "options": [
    "addlast(General) { field(MyField; Rec.MyField) } inside a pageextension layout",
    "a field added to the table",
    "a new card page",
    "a page customization"
   ],
   "answer": 0,
   "why": "Page extensions place controls with addlast, addfirst or addafter inside the named area of the base page."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which object defines a joined data set that can be published for OData and used by reporting tools?",
   "options": [
    "Query",
    "Codeunit",
    "Page",
    "Report extension"
   ],
   "answer": 0,
   "why": "A query declares dataitems and columns and can be published as a web service."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which object imports and exports files such as XML and CSV?",
   "options": [
    "XMLport",
    "Query",
    "Table extension",
    "Permission set"
   ],
   "answer": 0,
   "why": "XMLports move data between Business Central and files, in either direction."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which page type shows one record at a time, such as a single customer?",
   "options": [
    "Card",
    "List",
    "Worksheet",
    "RoleCenter"
   ],
   "answer": 0,
   "why": "A Card page shows one record; a List shows many; a Worksheet is a journal-style editable list."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "A page must be the entry point that shows cues and activities for a role. Which page type is it?",
   "options": [
    "RoleCenter",
    "Document",
    "Card",
    "API"
   ],
   "answer": 0,
   "why": "RoleCenter pages are the home pages for profiles and show cues, activities and charts."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which page property defines the URL segment that names the entity for an API page?",
   "options": [
    "EntitySetName",
    "SourceTable",
    "ApplicationArea",
    "PageType"
   ],
   "answer": 0,
   "why": "EntitySetName is the collection name in the URL, for example /api/v2.0/companies(...)/customers."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "You need a fixed list of values that other extensions are allowed to extend. What do you define?",
   "options": [
    "An enum",
    "A text field with a lookup",
    "A separate table with one row per value",
    "A hard-coded Option string"
   ],
   "answer": 0,
   "why": "An enum is the extensible value list in AL; enumextension adds values from another app."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which table field property makes a value validate against the key of another table?",
   "options": [
    "TableRelation",
    "CalcFormula",
    "DataClassification",
    "Editable"
   ],
   "answer": 0,
   "why": "TableRelation declares the lookup and the validation against the related table's key."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which property on a FlowField says how the value is calculated?",
   "options": [
    "CalcFormula",
    "TableRelation",
    "SumIndexFields",
    "FieldClass"
   ],
   "answer": 0,
   "why": "CalcFormula holds the Sum, Count, Exist or Lookup formula the FlowField uses."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which table property lets a FlowField that sums amounts be calculated by SQL rather than in AL?",
   "options": [
    "SumIndexFields on the key",
    "DataClassification",
    "Lookup on the field",
    "Caption ML"
   ],
   "answer": 0,
   "why": "A key with SumIndexFields keeps a maintained sum, so the FlowField is a fast read instead of a scan."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which object gives users access to the objects in your extension?",
   "options": [
    "permissionset with Assignable = true",
    "Profile",
    "Page extension",
    "Enum extension"
   ],
   "answer": 0,
   "why": "Permission sets carry the object permissions; making it assignable is what allows it to be given to users or groups."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "You must add permissions to a permission set that another app owns. Which object do you use?",
   "options": [
    "permissionsetextension with AddPermissions",
    "A new permissionset with the same name",
    "A table extension",
    "A page extension"
   ],
   "answer": 0,
   "why": "A permission set extension adds permissions to an existing permission set without owning it."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "How do you provide captions in more than one language?",
   "options": [
    "Caption ML on the object plus XLF translation files generated and translated",
    "Separate objects per language",
    "A text field with the translations",
    "One extension per language"
   ],
   "answer": 0,
   "why": "AL keeps one object with Caption ML, and the XLF files carry the translations for each language."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which field property is required for an AppSource app to pass validation?",
   "options": [
    "DataClassification",
    "TableRelation",
    "CalcFormula",
    "SumIndexFields"
   ],
   "answer": 0,
   "why": "Every field that reaches AppSource must declare its data classification."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "Which object produces a printable or exported document from a data set?",
   "options": [
    "Report",
    "Query",
    "XMLport",
    "Codeunit"
   ],
   "answer": 0,
   "why": "A report defines the data set and renders it through an RDLC or Word layout."
  },
  {
   "type": "single",
   "area": "AL objects",
   "q": "You must add a column to a report that belongs to another app, without copying the report. What do you create?",
   "options": [
    "A report extension",
    "A second report with the same name",
    "A page extension",
    "A query"
   ],
   "answer": 0,
   "why": "Report extensions add columns and triggers to an existing report, which keeps the base report intact."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "When does a field's OnValidate trigger run?",
   "options": [
    "When the field is validated, either by user input or by a Validate call in code",
    "Only when the record is inserted",
    "Only when the page opens",
    "Every time the record is read"
   ],
   "answer": 0,
   "why": "OnValidate fires on validation of that field, which is how defaults and cross-field rules are enforced."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which record method writes the current record's changes to the database?",
   "options": [
    "Modify",
    "Get",
    "SetRange",
    "CalcFields"
   ],
   "answer": 0,
   "why": "Modify updates the existing row; Insert creates one."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which pattern walks a filtered set of records efficiently?",
   "options": [
    "FindSet, then repeat with Next until it returns 0",
    "Find('-') in a loop with Get",
    "CalcFields on every record in the table",
    "A nested loop over the whole table"
   ],
   "answer": 0,
   "why": "FindSet reads the filtered set once and Next moves through it, so the server does one read instead of one per record."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which method limits the columns read from SQL when you only need a few fields?",
   "options": [
    "SetLoadFields",
    "SetRange",
    "SetFilter",
    "CalcFields"
   ],
   "answer": 0,
   "why": "SetLoadFields tells the server to fetch only the named fields, which cuts the data moved and the time taken."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which statement stops the current transaction and shows a message to the user?",
   "options": [
    "Error",
    "Message",
    "Notification",
    "Confirm"
   ],
   "answer": 0,
   "why": "Error rolls the transaction back and shows the message; Message only shows text."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which statement returns the user's yes or no answer so your code can act on it?",
   "options": [
    "Confirm",
    "Error",
    "Message",
    "TestField"
   ],
   "answer": 0,
   "why": "Confirm returns a Boolean; you decide what happens on no, which is why it does not stop anything by itself."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "You must run your code inside a base posting routine without changing base code. What do you do?",
   "options": [
    "Subscribe to the event the base codeunit publishes",
    "Copy the base codeunit into your app",
    "Change the base codeunit",
    "Add a SQL trigger"
   ],
   "answer": 0,
   "why": "Event subscribers add behaviour to a published event, so the base routine stays untouched and upgradable."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which attribute marks a procedure as a subscriber to an event?",
   "options": [
    "[EventSubscriber]",
    "[Test]",
    "[IntegrationEvent]",
    "[EventPublisher]"
   ],
   "answer": 0,
   "why": "EventSubscriber names the object, the event and whether it is skipped when the target is missing."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which page trigger runs when a user creates a new record on a page, before anything is typed?",
   "options": [
    "OnNewRecord",
    "OnAfterGetRecord",
    "OnInsert",
    "OnModify"
   ],
   "answer": 0,
   "why": "OnNewRecord is the page-level moment to set defaults for a fresh record."
  },
  {
   "type": "single",
   "area": "AL logic & UX",
   "q": "Which statement shows a non-blocking message that can carry an action, such as a link to a page?",
   "options": [
    "Notification",
    "Error",
    "TestField",
    "FieldError"
   ],
   "answer": 0,
   "why": "Notifications appear in the client without stopping the user, and can carry actions and context."
  },
  {
   "type": "single",
   "area": "Test & monitor",
   "q": "Which codeunit subtype marks a codeunit as a test codeunit?",
   "options": [
    "Subtype = Test",
    "Subtype = Upgrade",
    "Subtype = Install",
    "Subtype = Normal"
   ],
   "answer": 0,
   "why": "Test codeunits declare Subtype = Test and hold [Test] procedures."
  },
  {
   "type": "single",
   "area": "Test & monitor",
   "q": "Which attribute marks a procedure as a test method?",
   "options": [
    "[Test]",
    "[EventSubscriber]",
    "[TestPage]",
    "[TransactionModel]"
   ],
   "answer": 0,
   "why": "[Test] is what the test runner discovers and executes."
  },
  {
   "type": "single",
   "area": "Test & monitor",
   "q": "Which object lets a test open a page, fill fields and press actions like a user would?",
   "options": [
    "TestPage",
    "TestRequestPage",
    "A record variable",
    "A query"
   ],
   "answer": 0,
   "why": "TestPage drives the page through its fields and actions, which is how you test page logic without a human."
  },
  {
   "type": "single",
   "area": "Test & monitor",
   "q": "Which function checks that an actual value matches what the test expects?",
   "options": [
    "Assert.AreEqual",
    "Message",
    "Confirm",
    "TestField"
   ],
   "answer": 0,
   "why": "Assert.AreEqual fails the test with both values when they differ."
  },
  {
   "type": "single",
   "area": "Test & monitor",
   "q": "Why wrap a test in [TransactionModel(TransactionModel::AutoRollback)]?",
   "options": [
    "So the data the test writes is rolled back and does not stay in the database",
    "So the test runs faster",
    "So the test can post documents",
    "So the test skips validation"
   ],
   "answer": 0,
   "why": "AutoRollback undoes the test's writes, which keeps the test repeatable and the data clean."
  },
  {
   "type": "single",
   "area": "Test & monitor",
   "q": "Which AL statement sends a custom telemetry trace with your own dimensions?",
   "options": [
    "Session.LogMessage with the dimensions and a TelemetryScope",
    "Message",
    "Error",
    "Codeunit.Run"
   ],
   "answer": 0,
   "why": "Session.LogMessage writes to the environment's telemetry, and the dimensions become filterable properties."
  },
  {
   "type": "single",
   "area": "Test & monitor",
   "q": "A problem only appears in a customer's environment and you cannot attach a debugger. Which feature captures the AL call stack and variables at the moment of the error?",
   "options": [
    "Snapshot debugging",
    "A message box",
    "A test codeunit",
    "A page customization"
   ],
   "answer": 0,
   "why": "Snapshot debugging records the session so you can download and inspect the call stack and values afterwards."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "Which built-in API version should a new integration use for Business Central entities?",
   "options": [
    "v2.0",
    "v1.0",
    "beta",
    "The internal ODataV4 endpoint only"
   ],
   "answer": 0,
   "why": "API v2.0 is the current supported version of the standard API pages."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "Which page type exposes a table as an entity in the Business Central API?",
   "options": [
    "API",
    "Card",
    "List",
    "Document"
   ],
   "answer": 0,
   "why": "API pages, with APIPublisher, APIGroup, APIVersion and EntitySetName, define the REST entities."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "Which AL types read a JSON response body?",
   "options": [
    "JsonObject and JsonArray",
    "XmlDocument and XmlElement",
    "Record and RecordRef",
    "Text and Code"
   ],
   "answer": 0,
   "why": "System.Json gives JsonObject and JsonArray for reading and writing JSON."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "Which codeunit sends an HTTP request from AL?",
   "options": [
    "HttpClient",
    "OAuth2",
    "IsolatedStorage",
    "Session"
   ],
   "answer": 0,
   "why": "HttpClient does the HTTP call; OAuth2 gets the token; IsolatedStorage keeps the secret."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "Where should an extension keep an API key it needs at runtime?",
   "options": [
    "Isolated storage",
    "A field on a setup table",
    "A hard-coded text constant",
    "The page caption"
   ],
   "answer": 0,
   "why": "Isolated storage is designed for secrets and is not readable through the UI or a table export."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "An external system must be told when a record changes in Business Central, without polling. Which feature is for that?",
   "options": [
    "Webhooks through the subscriptions API",
    "A scheduled report",
    "A configuration package",
    "A page customization"
   ],
   "answer": 0,
   "why": "Webhooks register a subscription and Business Central notifies the endpoint when the entity changes."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "Which standard connector lets Power Automate act on Business Central records?",
   "options": [
    "The Business Central connector",
    "The SQL Server connector",
    "The SharePoint connector",
    "The Dataverse connector only"
   ],
   "answer": 0,
   "why": "The Business Central connector exposes the API and the approval actions to Power Automate and Power Apps."
  },
  {
   "type": "single",
   "area": "Integrate",
   "q": "You must keep a subset of Business Central records visible inside Dataverse. Which feature is built for that?",
   "options": [
    "Virtual tables through the Dataverse integration",
    "A configuration package",
    "An XMLport",
    "A report extension"
   ],
   "answer": 0,
   "why": "Virtual tables surface Business Central data in Dataverse without copying it into Dataverse tables."
  },
  {
   "type": "single",
   "area": "AL objects",
   "case": "case820",
   "q": "Which object holds the return condition on each rental line?",
   "options": [
    "A new field on a table extension of the rental line table",
    "A page customization",
    "A query column",
    "A report layout field"
   ],
   "answer": 0,
   "why": "Data lives in tables, so a new field on a table extension of the rental line table is where the value is stored."
  },
  {
   "type": "single",
   "area": "Integrate",
   "case": "case820",
   "q": "Which approach gives Power BI the joined rental and customer data with the least work?",
   "options": [
    "Publish a query object as an OData web service and point Power BI at it",
    "Export the tables to Excel each night by hand",
    "Build a card page for the data",
    "Give Power BI a database login"
   ],
   "answer": 0,
   "why": "A published query gives exactly the joined shape over OData, which Power BI refreshes on a schedule."
  },
  {
   "type": "single",
   "area": "AL objects",
   "case": "case820",
   "q": "How does your app add a permission to the partner's \"Rental - Edit\" permission set?",
   "options": [
    "A permission set extension with AddPermissions",
    "A new permission set with the same name",
    "A table extension",
    "A page extension"
   ],
   "answer": 0,
   "why": "Permission set extensions add permissions to a set owned by another app."
  }
 ],
 "cases": {
  "case820": {
   "title": "Case study: Northwind Bike Rentals",
   "scenario": "Northwind Bike Rentals runs Business Central online. They rent bikes and sell parts. The rental desk needs to record a return condition (Good, Damaged, Lost) on each rental line, and they want the value kept on the rental document. Their finance team wants a Power BI dashboard that reads rentals joined to customers, refreshed every night. An existing extension from another partner already owns permission set \"Rental - Edit\", and Northwind wants your app to add one permission to it. Northwind also runs an older version of your app in a second company that must be upgraded without losing rental history."
  }
 }
};
