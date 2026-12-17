/* Community questions: quoted from ExamTopics with links back to the source. Community-voted answers, not official.
   Only the questions ExamTopics shows to a visitor without an account are included.
   Delete this file and its script tag to remove the section completely.

   ADDING QUESTIONS LATER: put the new ones in a JSON file and run
     node /downloads/report/add-question.js new-questions.json --exam mb-800
   The script checks every field, numbers them on from the last one, refuses a link that is
   already in the file, and leaves the questions already here untouched.
   One question is:
     n        number, filled in by the script
     topic    string, e.g. "Question Set 1"
     q        string, the full question text as the source shows it, images kept as markdown
     options  array of option strings; [] for drag drop and case study questions
     answers  array of option strings that are correct; [] when the source answer is an image
     url      link to the question on ExamTopics
     answerNote  string, only when the answer on the source is an image: what the visitor sees instead
     explain  string, only when the source itself prints an explanation; otherwise null
*/
var EXTQ = {
 "source": "ExamTopics",
 "note": "Third-party material. The answers are the community vote on ExamTopics, not Microsoft's official answer. Nothing here is part of your own mock score. Explanations live in the discussions on ExamTopics and need an account there, so they are not reproduced here.",
 "exams": {
  "mb-800": {
   "listUrl": "https://www.examtopics.com/exams/microsoft/mb-800/",
   "questions": [
    {
     "n": 1,
     "topic": "Question Set 1",
     "q": "DRAG DROP A company adds a user to Microsoft 365. Existing user groups do not have the required permission sets for newly added users. You need to assign a Dynamics 365 Business Central user group and permissions to the user and the company. Which five actions should you perform in sequence? To answer, move the appropriate actions from the list of actions to the answer area and arrange them in the correct order. NOTE: More than one order of answer choices is correct. You will receive credit for any of the correct orders you select. Select and Place: ![](https://www.examtopics.com/assets/media/exam-media/04328/0000200001.png) Correct Answer: ![](https://www.examtopics.com/assets/media/exam-media/04328/0000300001.png)",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq1",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 2,
     "topic": "Question Set 1",
     "q": "A company uses Dynamics 365 Business Central. When users create sales documents, the system must display an alert that shows the customer's remaining credit. The alert must also notify the user if the customer has any overdue payments. You need to configure a credit limit and overdue payment warning. What should you do?",
     "options": [
      "Configure the Block Customer field.",
      "Configure the Late Payment Predict extension.",
      "Select Both Warnings in the Credit Warnings field.",
      "Enable the Exact Cost Reversing Mandatory field."
     ],
     "answers": [
      2
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq2",
     "explain": null
    },
    {
     "n": 3,
     "topic": "Question Set 1",
     "q": "You configure a cloud-based printer in Dynamics 365 Business Central. Purchase orders printed by users must automatically print to the cloud-based printer. You need to create a setup record for the user, report, and printer combination. On which page should you create the setup record?",
     "options": [
      "Printer Selections",
      "Printer Management",
      "Report Layout Selection",
      "Report Selection ג€\" Purchase",
      "Document Sending Profiles"
     ],
     "answers": [
      0
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq3",
     "explain": null
    },
    {
     "n": 4,
     "topic": "Question Set 1",
     "q": "You are implementing Dynamics 365 Business Central Online. Users must be added to Business Central for the first time. You need to add the users. Which action should you use?",
     "options": [
      "Get New Users from Microsoft 365",
      "Create a new entry on the User Setup page",
      "Update Users from Microsoft 365",
      "Import User Groups"
     ],
     "answers": [
      2
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq4",
     "explain": null
    },
    {
     "n": 5,
     "topic": "Question Set 1",
     "q": "DRAG DROP You set up a new company for a customer. The customer provides you with a Microsoft Excel file that contains master data. You need to import the master data by using configuration packages. Which four actions should you perform in sequence? To answer, move the appropriate actions from the list of actions to the answer area and arrange them in the correct order. Select and Place: ![](https://www.examtopics.com/assets/media/exam-media/04328/0000700001.jpg) Correct Answer: ![](https://www.examtopics.com/assets/media/exam-media/04328/0000800001.jpg)",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq5",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 6,
     "topic": "Question Set 1",
     "q": "DRAG DROP You are setting up approval workflows in Dynamics 365 Business Central. You need to configure approver limits. Which approver limit types should you use? To answer, drag the appropriate approver limit types to the correct requirements. Each approver limit type may be used once, or not at all. You may need to drag the split bar between panes or scroll to view content. NOTE: Each correct selection is worth one point. Select and Place: ![](https://www.examtopics.com/assets/media/exam-media/04328/0000900001.png) Correct Answer: ![](https://www.examtopics.com/assets/media/exam-media/04328/0000900002.png)",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq6",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 7,
     "topic": "Question Set 1",
     "q": "A company uses Dynamics 365 Business Central. The company wants to print financial statements by using a cloud-based printer. You need to recommend the type of printer the customer should install. Which type of printer should you recommend?",
     "options": [
      "Email",
      "System",
      "Client default",
      "Server default"
     ],
     "answers": [
      0
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq7",
     "explain": null
    },
    {
     "n": 8,
     "topic": "Question Set 1",
     "q": "You create a test instance of Dynamics 365 Business Central and enter transactions for testing purposes. You create a production company instance in the same Business Central environment. You need to copy the setup and master data from the test instance to the production instance without copying transaction data. What are two possible ways to achieve the goal? Each correct answer presents a complete solution. NOTE: Each correct selection is worth one point.",
     "options": [
      "Use the Run Migration Now function from Cloud Migration Management",
      "Create and export a configuration package from the source company. Next, import into the destination company",
      "Use the Copy Data from Company function from the Configuration Worksheet page",
      "Use the Copy function from the Companies page"
     ],
     "answers": [
      1,
      2
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq8",
     "explain": null
    },
    {
     "n": 9,
     "topic": "Question Set 1",
     "q": "DRAG DROP You are creating companies for multiple customers in the cloud-based version of Dynamics 365 Business Central by using the assisted setup guide. You need to create new companies. Which templates should you use? To answer, drag the appropriate templates to the correct requirements. Each template may be used once, more than once, or not at all. You may need to drag the split bar between panes or scroll to view content. NOTE: Each correct selection is worth one point. Select and Place: ![](https://www.examtopics.com/assets/media/exam-media/04328/0001100001.png) Correct Answer: ![](https://www.examtopics.com/assets/media/exam-media/04328/0001100002.png)",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq9",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 10,
     "topic": "Question Set 1",
     "q": "You are implementing Dynamics 365 Business Central for a customer. The customer wants to upload starting entries for all master data through a general journal on the last day of the current month. You need to upload the data according to this requirement. Which three functions should you select? Each correct answer presents a complete solution. NOTE: Each correct selection is worth one point.",
     "options": [
      "Vendors Opening balance",
      "G/L Accounts Opening balance",
      "Calculate Inventory",
      "Get Standard Journals",
      "Customers Opening balance"
     ],
     "answers": [
      0,
      1,
      4
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-800/view/1/#qqq10",
     "explain": null
    }
   ]
  },
  "mb-820": {
   "listUrl": "https://www.examtopics.com/exams/microsoft/mb-820/",
   "questions": [
    {
     "n": 1,
     "topic": "Topic 1",
     "q": "A company is deploying Business Central on-premises. The company plans to use a single-tenant deployment architecture. You need to describe how the data is stored and how the Business Central Server is configured. In which two ways should you describe the single-tenant architecture? Each correct answer presents a complete solution. NOTE: Each correct selection is worth one point.",
     "options": [
      "Each customer has their own Business Central Server.",
      "The application and the business data are stored in the same database.",
      "Multiple customers share a single Business Central Server.",
      "The application and business data are stored in separate databases.",
      "Multiple customers share multiple Business Central Server instances."
     ],
     "answers": [
      0,
      1
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq1",
     "explain": null
    },
    {
     "n": 2,
     "topic": "Topic 1",
     "q": "DRAG DROP A company plans to deploy Business Central. The company has the following deployment requirements: Use the company hardware architecture to run the deployment. Use sandbox environments to develop extensions. Allow tenants to connect to Shopify with the standard connector. Use Microsoft Power Automate to create a workflow that calls a business event. You need to identify the deployment type for each requirement. Which deployment types should you use? To answer, move the appropriate deployment types to the correct requirements. You may use each deployment type once, more than once, or not at all. You may need to move the split bar between panes or scroll to view content. NOTE: Each correct selection is worth one point. ![](https://img.examtopics.com/mb-820/image1.png \"image1\")",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq2",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 3,
     "topic": "Topic 1",
     "q": "DRAG DROP Case study This is a case study. Case studies are not timed separately. You can use as much exam time as you would like to complete each case. However, there may be additional case studies and sections on this exam. You must manage your time to ensure that you are able to complete all questions included on this exam in the time provided. To answer the questions included in a case study, you will need to reference information that is provided in the case study. Case studies might contain exhibits and other resources that provide more information about the scenario that is described in the case study. Each question is independent of the other questions in this case study. At the end of this case study, a review screen will appear. This screen allows you to review your answers and to make changes before you move to the next section of the exam. After you begin a new section, you cannot return to this section. To start the case study To display the first question in this case study, click the Next button. Use the buttons in the left pane to explore the content of the case study before you answer the questions. Clicking these buttons displays information such as business requirements, existing environment, and problem statements. If the case study has an All Information tab, note that the information displayed is identical to the information displayed on the subsequent tabs. When you are ready to answer a question, click the Question button to return to the question. Background Contoso, Ltd. is a sales company in the manufacturing industry. It has subsidiaries in multiple countries/regions, each with its own localization. The subsidiaries must be data-independent from each other. Contoso. Ltd. uses an external business partner to manage the subcontracting of some manufacturing items. Contoso, Ltd. has different sectors with data security between sectors required. Current environment Contoso, Ltd. uses Business Central online as the main ERP for financials, sales, purchase, warehouse, and manufacturing processes. It has employees that use the Business Central web application and external applications. The company has a custom external mobile app under development. The IT department and its partners installed custom extensions to satisfy the company's requirements where the functionality is not available natively. Contoso, Ltd. interacts with external services provided by customers and partners. Different applications interact with SOAP and OData endpoints exposed from Business Central. An external business partner of Contoso, Ltd. exposed a REST API for receiving details about new subcontracting orders and for sending the planned release date of each subcontracting order received. Contoso, Ltd. has not activated the monitoring of the tenant and has no internal telemetry for its apps. Custom reporting must be created to meet the requirements of the different departments. Tenant management Contoso, Ltd. has the following tenant management considerations: IT department The IT department requires the ability to monitor the tenant to prevent performance problems and detect possible anomalies. The IT department plans to use Azure Application Insights and Log Analytics to inspect the ingested telemetry signals. All tenant upgrades are automatically handled by Microsoft. The IT department does not check for update availability or for tenant-related notifications. The IT department has not configured the receipt of tenant-related notifications from the Business Central admin center. External business partner The external business partner must add custom telemetry to an application created for Contoso, Ltd. to monitor a business process. Custom telemetry signals for the application must be visible only on the partner's telemetry. SOAP Contoso, Ltd. plans to dismiss using the SOAP protocol for integrations. Contoso, Ltd. must be able to detect if external applications are using its Business Central SOAP endpoints. Issue The Business Central tenant is upgraded by Microsoft to a new major version during the night. Users report that one of the Contoso, Ltd. extensions disappeared from the tenant. The IT department confirms that the extension is still published. Custom mobile application requirements Contoso, Ltd. plans to create a custom mobile application that has the following requirements: The app must be used by employees to check item details from the ERP in real time and to report issues that occur during the manufacturing process. An AL extension must be created for handling archived issues. Business Central development guidelines must be followed when implementing modules. A module must be implemented for the reporting and tracking of issues information. You plan to call this module Issue Management. The module must expose a method named PostIssue. Code modifications will be required over time. The Issue Management process must be split into two extensions: ISSUE BASE: main extension ISSUE EXT: second extension with dependency from ISSUE BASE In the version 1.0.0.0 of the ISSUE BASE extension, you plan to create an Issue table that contains a global Decimal variable named IssueTotal. In the version 1.0.0.0 of the ISSUE BASE extension, you plan to define a table named Issue Category with a Description field defined as follows: ![](https://img.examtopics.com/mb-820/image3.png \"image4\") The Issue table defined in ISSUE BASE extension contains a Clone procedure defined as follows: ![](https://img.examtopics.com/mb-820/image4.png \"image5\") In the ISSUE EXT extension, you create a tableextension object of the Issue table. The tableextension object of the Issue table must access the IssueTotal: Decimal variable. After weeks of usage, you discover that you must remove the Description field and the Clone procedure because they are no longer required. In a new version of the ISSUE BASE extension, you create a new Issue Type table. You must move data row by row from a previously obsolete Issue Category table to the new Issue Type table. Because a large amount of data must be moved, you must write an Upgrade codeunit by using the DataTransfer object. The IT department creates a custom API for exposing the custom Issue table. The API provides an action for copying an issue to a new table. The action is defined as follows: ![](https://img.examtopics.com/mb-820/image5.png \"image6\") Contoso, Ltd. must create an API in Business Central to expose item details to the mobile application. The API must have the lowest possible impact on the production environment when used during working hours. The API must only support Get operations. Debugging problems A user of the ISSUE BASE extension in Business Central reports a problem. To debug the problem, snapshot debugging with the following configuration was activated: ![](https://img.examtopics.com/mb-820/image6.png \"image7\") You discover that the debugging is not triggering. Integration with business partner for subcontracting Contoso, Ltd. must connect Business Central to the external API provided by the business partner. This will be used for the partner to send the details of new subcontracting orders to fulfill the sales demand, and for receiving the planned release date of each order sent. The integration requirements are as follows: The business partner will provide a REST API secured with basic authentication. Credentials to access the API will be shared with Contoso, Ltd. The API for sending subcontracting orders must be called by sending an authenticated POST request to the given endpoint. The API for retrieving the order no. and planned release date of each subcontracting order responds with the following JSON: ![](https://img.examtopics.com/mb-820/image7.png \"image8\") Each order no. must be retrieved. You need to handle the removal of the Description field and the Clone procedure without breaking other extensions. Which three actions should you perform in sequence? To answer, move the appropriate actions from the list of actions to the answer area and arrange them in the correct order. NOTE: More than one order of answer choices is correct. You will receive credit for any of the correct orders you select. ![](https://img.examtopics.com/mb-820/image8.png \"image9\") Correct Answer: ![](https://img.examtopics.com/mb-820/image9.png \"image10\")",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq3",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 4,
     "topic": "Topic 1",
     "q": "Case study This is a case study. Case studies are not timed separately. You can use as much exam time as you would like to complete each case. However, there may be additional case studies and sections on this exam. You must manage your time to ensure that you are able to complete all questions included on this exam in the time provided. To answer the questions included in a case study, you will need to reference information that is provided in the case study. Case studies might contain exhibits and other resources that provide more information about the scenario that is described in the case study. Each question is independent of the other questions in this case study. At the end of this case study, a review screen will appear. This screen allows you to review your answers and to make changes before you move to the next section of the exam. After you begin a new section, you cannot return to this section. To start the case study To display the first question in this case study, click the Next button. Use the buttons in the left pane to explore the content of the case study before you answer the questions. Clicking these buttons displays information such as business requirements, existing environment, and problem statements. If the case study has an All Information tab, note that the information displayed is identical to the information displayed on the subsequent tabs. When you are ready to answer a question, click the Question button to return to the question. Background Contoso, Ltd. is a sales company in the manufacturing industry. It has subsidiaries in multiple countries/regions, each with its own localization. The subsidiaries must be data-independent from each other. Contoso. Ltd. uses an external business partner to manage the subcontracting of some manufacturing items. Contoso, Ltd. has different sectors with data security between sectors required. Current environment Contoso, Ltd. uses Business Central online as the main ERP for financials, sales, purchase, warehouse, and manufacturing processes. It has employees that use the Business Central web application and external applications. The company has a custom external mobile app under development. The IT department and its partners installed custom extensions to satisfy the company's requirements where the functionality is not available natively. Contoso, Ltd. interacts with external services provided by customers and partners. Different applications interact with SOAP and OData endpoints exposed from Business Central. An external business partner of Contoso, Ltd. exposed a REST API for receiving details about new subcontracting orders and for sending the planned release date of each subcontracting order received. Contoso, Ltd. has not activated the monitoring of the tenant and has no internal telemetry for its apps. Custom reporting must be created to meet the requirements of the different departments. Tenant management Contoso, Ltd. has the following tenant management considerations: IT department The IT department requires the ability to monitor the tenant to prevent performance problems and detect possible anomalies. The IT department plans to use Azure Application Insights and Log Analytics to inspect the ingested telemetry signals. All tenant upgrades are automatically handled by Microsoft. The IT department does not check for update availability or for tenant-related notifications. The IT department has not configured the receipt of tenant-related notifications from the Business Central admin center. External business partner The external business partner must add custom telemetry to an application created for Contoso, Ltd. to monitor a business process. Custom telemetry signals for the application must be visible only on the partner's telemetry. SOAP Contoso, Ltd. plans to dismiss using the SOAP protocol for integrations. Contoso, Ltd. must be able to detect if external applications are using its Business Central SOAP endpoints. Issue The Business Central tenant is upgraded by Microsoft to a new major version during the night. Users report that one of the Contoso, Ltd. extensions disappeared from the tenant. The IT department confirms that the extension is still published. Custom mobile application requirements Contoso, Ltd. plans to create a custom mobile application that has the following requirements: The app must be used by employees to check item details from the ERP in real time and to report issues that occur during the manufacturing process. An AL extension must be created for handling archived issues. Business Central development guidelines must be followed when implementing modules. A module must be implemented for the reporting and tracking of issues information. You plan to call this module Issue Management. The module must expose a method named PostIssue. Code modifications will be required over time. The Issue Management process must be split into two extensions: ISSUE BASE: main extension ISSUE EXT: second extension with dependency from ISSUE BASE In the version 1.0.0.0 of the ISSUE BASE extension, you plan to create an Issue table that contains a global Decimal variable named IssueTotal. In the version 1.0.0.0 of the ISSUE BASE extension, you plan to define a table named Issue Category with a Description field defined as follows: ![](https://img.examtopics.com/mb-820/image3.png \"image13\") The Issue table defined in ISSUE BASE extension contains a Clone procedure defined as follows: ![](https://img.examtopics.com/mb-820/image4.png \"image14\") In the ISSUE EXT extension, you create a tableextension object of the Issue table. The tableextension object of the Issue table must access the IssueTotal: Decimal variable. After weeks of usage, you discover that you must remove the Description field and the Clone procedure because they are no longer required. In a new version of the ISSUE BASE extension, you create a new Issue Type table. You must move data row by row from a previously obsolete Issue Category table to the new Issue Type table. Because a large amount of data must be moved, you must write an Upgrade codeunit by using the DataTransfer object. The IT department creates a custom API for exposing the custom Issue table. The API provides an action for copying an issue to a new table. The action is defined as follows: ![](https://img.examtopics.com/mb-820/image5.png \"image15\") Contoso, Ltd. must create an API in Business Central to expose item details to the mobile application. The API must have the lowest possible impact on the production environment when used during working hours. The API must only support Get operations. Debugging problems A user of the ISSUE BASE extension in Business Central reports a problem. To debug the problem, snapshot debugging with the following configuration was activated: ![](https://img.examtopics.com/mb-820/image6.png \"image16\") You discover that the debugging is not triggering. Integration with business partner for subcontracting Contoso, Ltd. must connect Business Central to the external API provided by the business partner. This will be used for the partner to send the details of new subcontracting orders to fulfill the sales demand, and for receiving the planned release date of each order sent. The integration requirements are as follows: The business partner will provide a REST API secured with basic authentication. Credentials to access the API will be shared with Contoso, Ltd. The API for sending subcontracting orders must be called by sending an authenticated POST request to the given endpoint. The API for retrieving the order no. and planned release date of each subcontracting order responds with the following JSON: ![](https://img.examtopics.com/mb-820/image7.png \"image17\") Each order no. must be retrieved. You need to determine why the extension does not appear in the tenant. What are two possible reasons for the disappearance? Each correct answer presents a complete solution. NOTE: Each correct selection is worth one point.",
     "options": [
      "The extension was published as a DEV extension.",
      "The extension was not compatible with the new version within 60 days of the first notification.",
      "The extension was published as PTE, and the Platform parameter was not updated in the app.json file.",
      "The extension was published as PTE, and the Platform and Runtime parameters were not updated in the app.json file.",
      "The extension was not compatible with the new version within 90 days of the first notification."
     ],
     "answers": [
      0,
      4
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq4",
     "explain": null
    },
    {
     "n": 5,
     "topic": "Topic 1",
     "q": "DRAG DROP A company is examining Connect apps and Add-on apps for use with Business Central. You need to describe the development language requirements for Connect apps and Add-on apps. How should you describe the app language requirements? To answer, move the appropriate app types to the correct descriptions. You may use each app type once, more than once, or not at all. You may need to move the split bar between panes or scroll to view content. NOTE: Each correct selection is worth one point. ![](https://img.examtopics.com/mb-820/image10.png \"image18\") Correct Answer: ![](https://img.examtopics.com/mb-820/image11.png \"image19\")",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq5",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 6,
     "topic": "Topic 1",
     "q": "HOTSPOT You develop a test application. You must meet the following requirements: Roll back changes to a test method after run time. Run an approve action on a test page named TestPageA. You need to implement the given requirements on the test codeunit. Which actions should you perform? To answer, select the appropriate options in the answer area. NOTE: Each correct selection is worth one point. ![](https://img.examtopics.com/mb-820/image12.png \"image20\") Correct Answer: ![](https://img.examtopics.com/mb-820/image13.png \"image21\")",
     "options": [],
     "answers": [],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq6",
     "answerNote": "The answer on the source is an image (drag and drop or case study). Open the question on ExamTopics to see it.",
     "explain": null
    },
    {
     "n": 7,
     "topic": "Topic 1",
     "q": "You are cleaning up sandbox environments for a company. The company requires data to be cleared from the environments each time an extension is published. You need to configure the launch.json file. Which schemaUpdateMode property should you set?",
     "options": [
      "ForceUpgrade",
      "ForceSync",
      "Synchronize",
      "Recreate"
     ],
     "answers": [
      3
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq7",
     "explain": null
    },
    {
     "n": 8,
     "topic": "Topic 1",
     "q": "You need to allow debugging in an extension to view the source code. In which file should you specify the value of the allowDebugging property?",
     "options": [
      "settings.json",
      "rad.json",
      "app.json",
      "launch.json"
     ],
     "answers": [
      2
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq8",
     "explain": null
    },
    {
     "n": 9,
     "topic": "Topic 1",
     "q": "A company uses Business Central. The company plans to use a translation file in an extension. The extension has a caption that should not be translated. You need to prevent the caption from being translated. What should you do?",
     "options": [
      "Use the CaptionML property and copy the same caption for each language used.",
      "Set the GenerateLockedTranslations feature in the app.json file.",
      "Add the Locked = true parameter to the Caption.",
      "Delete the Caption property.",
      "Copy the same caption for each language in the translation file."
     ],
     "answers": [
      2
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq9",
     "explain": null
    },
    {
     "n": 10,
     "topic": "Topic 1",
     "q": "A company plans to set up a local Business Central Development Docker container. The environment will be used for testing new project ideas. You need to ensure that the most recent Business Central artifact URL has been selected. Which command should you use?",
     "options": [
      "Get-BcArtifactUrl -type sandbox -select Current",
      "Get-BcArtifactUrl -type sandbox -select Closest",
      "Get-BcArtifactUrl -type sandbox -select NextMinor",
      "Get-BcArtifactUrl -type sandbox -select NextMajor"
     ],
     "answers": [
      0
     ],
     "url": "https://www.examtopics.com/exams/microsoft/mb-820/view/1/#qqq10",
     "explain": null
    }
   ]
  }
 }
};
