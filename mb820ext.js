var MB820EXT = [
 {
  "n": 43,
  "w": 7,
  "wt": "Multilanguage, Copilot and agents",
  "area": "Multilanguage",
  "topic": "Manage multilanguage development",
  "nw": "NorthwindExt that ships English and Arabic: every string is a label, and the .xlf carries the translation.",
  "concept": "Business Central shows one set of data in many languages. The words on screen come from captions and labels, and the translations live in XLIFF files (.xlf), one per language. You turn generation on with \"features\": [\"TranslationFile\"] in app.json, build, and the Translations folder fills with an .xlf holding every label, label property and report label. You translate the .xlf, not the AL code, and the platform picks the language from the user's setting.",
  "example": "NorthwindExt ships en-US and ar-EG. The warehouse lead switches his language in My Settings and the captions, the tooltips and the error messages come out in Arabic while the item descriptions stay English.",
  "say": "We do not hard-code text anywhere. Every string is a label or a caption, so a new language is a translation file, not a code change.",
  "do": [
   "Add \"features\": [\"TranslationFile\"] to app.json, build, and open the generated .xlf in Translations.",
   "Translate a handful of strings in the .xlf, save the file under the target language, and rebuild.",
   "Switch the user's language in My Settings and check captions, tooltips and error messages in the second language."
  ],
  "qa": [
   {
    "q": "Where does the translatable text of your extension actually live, and what do you edit to translate it?",
    "a": "In labels and in caption and tooltip properties in the AL code. The build exports them into XLIFF files under Translations once the TranslationFile feature is on, and you translate the .xlf. The language shown comes from the user's setting, not from the code.",
    "must": [
     "labels and caption/tooltip properties",
     "exported to .xlf by the build",
     "you edit the .xlf, not the AL source",
     "language comes from the user's setting"
    ]
   },
   {
    "q": "The client asks for Arabic. What breaks first if you wrote the Arabic text straight into the AL code?",
    "a": "Nothing is translatable any more: there is no label for the build to export, so the Arabic is one fixed string for every user, and adding a second language becomes a code change and a republish.",
    "must": [
     "the text is fixed for every user",
     "no label means nothing exported",
     "a new language becomes a code change"
    ]
   }
  ],
  "links": [
   {
    "title": "Work with XLIFF translation files",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-work-with-translation-files"
   },
   {
    "title": "Translations overview: which translation wins",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-translations-overview"
   }
  ],
  "ar": "الترجمة مش شغل كود. أي نص بيتكتب Label أو Caption، والبيلد بيطلّع ملف .xlf فيه كل النصوص، والمترجم يشتغل في الملف ده. لو كتبت العربي جوه الكود، النص بقى ثابت للكل، وأي لغة جديدة تبقى تعديل كود وdeploy من الأول.",
  "proc": "dev"
 },
 {
  "n": 44,
  "w": 7,
  "wt": "Multilanguage, Copilot and agents",
  "area": "Multilanguage",
  "topic": "Implement multilanguage reports",
  "nw": "The Northwind sales invoice: headings from labels, so the Arabic customer gets an Arabic invoice.",
  "concept": "A report has two halves: the AL report object and the layout. Text that lives in the report object as labels or captions is translated through the same .xlf as the rest of the app. Text typed inside an RDLC or Word layout is static: it is not in the .xlf, so it prints exactly as written whatever the user's language is. Put the layout text in labels, and when the layout itself has to change shape, ship a second layout and check in a sandbox which one the platform picks before you promise it.",
  "example": "Northwind's invoice has a title, a column heading per amount and a footer note. As labels they come out in Arabic for the Arabic user; typed straight into the layout they stay English on an otherwise Arabic document.",
  "say": "The document the customer receives is part of the product. If the layout text is hard-coded, the translation stops at the screen and the customer reads English.",
  "do": [
   "Open the sales invoice report, move one typed layout heading into a Label in the report object, and reference it from the layout.",
   "Translate that label in the .xlf, rebuild, publish and run the report as an Arabic user.",
   "Note which layout Business Central picks when the language changes, and write the answer in your notes."
  ],
  "qa": [
   {
    "q": "Why does a translated extension still print English headings on a report?",
    "a": "Because only labels and captions are exported for translation. Text typed directly into the RDLC or Word layout has no entry in the .xlf, so it prints as written no matter what language the user chose.",
    "must": [
     "only labels and captions are translated",
     "layout text is static",
     "the .xlf has no entry for it"
    ]
   },
   {
    "q": "The layout has to change shape for Arabic, not only the words. What do you do?",
    "a": "Keep the report object and ship a second layout for that language, then verify in a sandbox which layout the platform selects for an Arabic user before telling the client it is done.",
    "must": [
     "a second layout per language",
     "verify the selection in a sandbox",
     "do not promise before testing"
    ]
   }
  ],
  "links": [
   {
    "title": "Working with labels in AL",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-using-labels"
   },
   {
    "title": "Work with XLIFF translation files",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-work-with-translation-files"
   }
  ],
  "ar": "الريبورت نصّه في الكود ونصّه في اللّايوت. الكود بيترجم، واللّايوت لأ: أي كلام مكتوب جوه RDLC أو Word بيفضل زي ما هو. فحط العناوين Labels، ولو الشكل نفسه لازم يتغير للعربي، اعمل layout تاني واتأكد في sandbox مين اللي بيتاخد.",
  "proc": "dev"
 },
 {
  "n": 45,
  "w": 7,
  "wt": "Multilanguage, Copilot and agents",
  "area": "UI",
  "topic": "Develop control add-ins",
  "nw": "A map of delivery stops on the Northwind customer card, built as a control add-in and raised back to AL as an event.",
  "concept": "A control add-in is your own UI inside a Business Central page: a chart, a map, a small web app in an iframe. You declare it in AL with a controladdin object that names the scripts, stylesheets and images, then place it on a page as a control of that type. AL exposes events the JavaScript raises and procedures the JavaScript implements, and the script calls back through the platform's invoke method. Files can sit inside the package or come from an HTTPS URL.",
  "example": "Northwind wants the delivery stops on a map. The controladdin loads the map script, raises StopClicked when a pin is pressed, and AL opens the sales order behind that stop.",
  "say": "Anything the standard client cannot show, we can host in a control add-in. It is still an extension: nothing in the base application changes.",
  "do": [
   "Create a controladdin object with Scripts and a StartupScript that writes one line into the control.",
   "Put it on a page as a control, publish, and open the page in the sandbox.",
   "Add one event raised from JavaScript and one procedure called from AL, and prove both directions work."
  ],
  "qa": [
   {
    "q": "How does a control add-in talk to AL, in both directions?",
    "a": "AL calls JavaScript through the procedures the script implements, and JavaScript raises AL events through the platform's invoke method. Both sides are declared on the controladdin object.",
    "must": [
     "AL to JavaScript: procedures",
     "JavaScript to AL: events",
     "declared on the controladdin object"
    ]
   },
   {
    "q": "A control add-in works in your sandbox but not for the client on Business Central online. What do you check first?",
    "a": "Whether the scripts are packaged with the extension or reachable over HTTPS, because plain HTTP is blocked online, and whether the version actually published contains the add-in.",
    "must": [
     "HTTPS or packaged files",
     "online blocks plain HTTP",
     "the deployed version has the add-in"
    ]
   }
  ],
  "links": [
   {
    "title": "Control add-in object",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-control-addin-object"
   },
   {
    "title": "Scripts property of a control add-in",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/properties/devenv-scripts-property"
   }
  ],
  "ar": "الـcontrol add-in هو UI بتاعك جوه الصفحة: map أو chart أو صفحة ويب في iframe. AL بينادي JavaScript بالـProcedures، وJavaScript بترفع Events للـAL. الملفات يا جوه الباكدج يا من HTTPS، وHTTP العادي ممنوع على online.",
  "proc": "dev"
 },
 {
  "n": 46,
  "w": 7,
  "wt": "Multilanguage, Copilot and agents",
  "area": "Codeunits",
  "topic": "Create and manage scheduled tasks: job queue codeunits",
  "nw": "A nightly Northwind sync that runs at 02:00 from a job queue entry, and leaves its failure on the entry for the morning.",
  "concept": "Some work should not make a user wait: recurring journals, a sync with another system, a cleanup. There are two tools. A scheduled task, created from AL through the task scheduler, is for work your code decides to run. A job queue entry is for work the customer should see and control: it points at a codeunit and a recurrence, and each run starts a background session. Either way the codeunit has to run with nobody in front of it: no dialogs, no reliance on the session that created it, and its own error handling.",
  "example": "Northwind's nightly sync is a job queue entry at 02:00 pointing at the NW Sync codeunit. The entry keeps the last run time and the error, so the admin reads the failure in the morning instead of hearing about it from the warehouse.",
  "say": "If a job fails at two in the morning, nobody is watching. The codeunit has to log enough that the morning tells you what happened.",
  "do": [
   "Write a codeunit with one OnRun that logs a line and writes a record you can check afterwards.",
   "Add a job queue entry for it with a recurrence, run it, and read the status and error fields on the entry.",
   "Force an error, let the job fail, and confirm the failure is visible on the entry."
  ],
  "qa": [
   {
    "q": "When do you choose a job queue entry over a scheduled task you create from AL?",
    "a": "When the customer must see and change the schedule. The job queue is the user-managed layer over the task scheduler: it shows status, recurrence and the error on the entry. The task scheduler is for work your code decides to run.",
    "must": [
     "a schedule the user can see and edit",
     "the entry shows status and errors",
     "task scheduler for code-initiated work"
    ]
   },
   {
    "q": "What has to be true of a codeunit before it is safe to run from the job queue?",
    "a": "It must run with no user present: no dialogs or confirmations, no dependency on the company or filters of the session that created it, and it must handle and log its own errors so a failure is visible afterwards.",
    "must": [
     "no user interaction",
     "do not rely on the creating session",
     "handle and log errors"
    ]
   }
  ],
  "links": [
   {
    "title": "Job queue",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-job-queue"
   },
   {
    "title": "Task scheduler",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-task-scheduler"
   }
  ],
  "ar": "الشغل اللي مش محتاج حد قدامه بيتعمل في الخلفية: TaskScheduler من الكود، أو Job Queue Entry لما العميل عايز يشوف الميعاد ويغيّره. الكوديونت لازم يشتغل من غير مستخدم: مفيش رسايل، ومش معتمد على الشركة اللي اتشغل منها، وبيعمل log للأخطاء.",
  "proc": "dev"
 },
 {
  "n": 47,
  "w": 7,
  "wt": "Multilanguage, Copilot and agents",
  "area": "Copilot",
  "topic": "Build Copilot capability",
  "nw": "A payment-reminder draft for a Northwind customer, generated from the balance and the tone the user picked.",
  "concept": "A Copilot capability is your extension using a large language model from Azure OpenAI through the System.AI module. You register the capability so it appears beside the others, store the endpoint, deployment name and key securely, set the chat parameters, send a system message (the metaprompt) and a user message, and read structured output. The module brings guard rails, transparency and telemetry; the prompt and the data you send are yours to get right.",
  "example": "Northwind wants a first draft of a payment reminder. The capability sends the customer balance and the tone the user chose, asks for three sentences, and shows the result for the user to accept or rewrite.",
  "say": "The model never writes to the database. It proposes text, a person accepts it, and the posting is still the user's action.",
  "do": [
   "Register a capability in AL with an id, a name and its availability, then find it in the Copilot capabilities list.",
   "Store the endpoint, deployment and key where the module expects them, send one system message and one user message, and read the response.",
   "Change the temperature and the token limit and observe what changes in the output."
  ],
  "qa": [
   {
    "q": "What does registering a Copilot capability give you that calling an HTTP endpoint yourself would not?",
    "a": "It appears with the other Copilot capabilities, the Azure OpenAI credentials are stored securely, the module applies its guard rails and governance, and usage shows up in telemetry.",
    "must": [
     "appears with the other capabilities",
     "secure credential storage",
     "guard rails and governance",
     "telemetry on usage"
    ]
   },
   {
    "q": "The client asks who is responsible for what the model writes. What is the correct answer?",
    "a": "The extension owner is: the metaprompt, the data sent, the guard rails and the review step are all your design. The model proposes text, the user decides whether to use it, and nothing posts without them.",
    "must": [
     "the developer owns prompt and data",
     "the user reviews before use",
     "nothing posts automatically"
    ]
   }
  ],
  "links": [
   {
    "title": "Build the Copilot capability in AL",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/ai-build-capability-in-al"
   },
   {
    "title": "Create a prompt dialog page for a Copilot feature",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/copilot-create-promptdialog"
   }
  ],
  "ar": "الكابابيليتي بتخلي الـextension بتاعك يستخدم Azure OpenAI من خلال System.AI: بتسجّل capability، بتخزن المفاتيح في مكان آمن، وبتحدد الـmetaprompt. الموديل بيقترح كلام وخلاص؛ المستخدم هو اللي بيقبل، ومفيش حاجة بتترحّل لوحدها.",
  "proc": "dev"
 },
 {
  "n": 48,
  "w": 7,
  "wt": "Multilanguage, Copilot and agents",
  "area": "Copilot",
  "topic": "Build Copilot user experiences",
  "nw": "The reminder draft as a PromptDialog: pick the tone, generate, edit the text, keep it.",
  "concept": "The Copilot experience in the client is the PromptDialog page type. One page object runs the whole flow: prompt mode where the user gives input, generate mode that the platform shows while the model works, and content mode where the result appears for the user to revise, regenerate or keep. You design the modes, the labels and the suggestions; the platform owns the waiting state, the terms link and the stop action.",
  "example": "Northwind's reminder opens as a prompt dialog: the user picks the tone, presses Generate, watches generate mode, then edits the text in content mode and presses Keep.",
  "say": "The user must be able to see what the model produced, change it, and decide. That flow is the page type, not something we invent per feature.",
  "do": [
   "Create a page of type PromptDialog and open it from an action on the customer card.",
   "Fill prompt mode with one field, run generate mode, and show the response in content mode.",
   "Add a regenerate action and a keep action, and confirm the user's edit survives."
  ],
  "qa": [
   {
    "q": "What are the three modes of a PromptDialog page, and who controls each?",
    "a": "Prompt mode is yours: the input the user or the code provides. Generate mode belongs to the platform: progress, the terms link and the stop action. Content mode is yours: the generated result the user can revise, regenerate or keep.",
    "must": [
     "prompt mode: your input design",
     "generate mode: platform-owned",
     "content mode: your result and actions"
    ]
   },
   {
    "q": "Why is a plain page with a text box and a button the wrong shape for a Copilot feature?",
    "a": "Because it drops the flow the platform expects: no generate state, no stop, no terms link, and no place to revise the result before it is used. The PromptDialog page type keeps every Copilot feature behaving the same way.",
    "must": [
     "no generate or stop state",
     "no transparency or terms",
     "no revise step before use"
    ]
   }
  ],
  "links": [
   {
    "title": "Build a Copilot user experience with the PromptDialog page",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/ai-build-experience"
   },
   {
    "title": "The PromptDialog page type",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-page-type-promptdialog"
   }
  ],
  "ar": "شكل الكوبايلوت في BC هو صفحة من نوع PromptDialog: انت بتبني الـprompt mode والـcontent mode، والمنصة هي اللي بتدير الـgenerate mode (الانتظار، لينك الشروط، وزرار الوقف). المستخدم لازم يشوف النتيجة ويعدّلها ويقرر.",
  "proc": "dev"
 },
 {
  "n": 49,
  "w": 7,
  "wt": "Multilanguage, Copilot and agents",
  "area": "Copilot",
  "topic": "Create agents",
  "nw": "A vendor-invoice agent for Northwind that proposes the vendor and the lines, and stops to ask when the match is not clean.",
  "concept": "An agent takes a task and works it over time instead of answering one prompt: it analyses the request, acts, and asks the user when it is unsure. In AL you extend the enum of agent types and implement three interfaces. IAgentFactory decides how instances are created and configured. IAgentMetadata supplies runtime metadata such as initials, setup and summary pages. IAgentTaskExecution decides how tasks are analysed and executed, including when the user has to step in. This is a preview capability, so build and test in a sandbox first.",
  "example": "Northwind's vendor-invoice agent reads an incoming invoice, proposes the vendor and the lines, and stops for the user when the three-way match is not clean instead of guessing.",
  "say": "An agent is a colleague with a narrow job and an escalation path. If it cannot say it is not sure, it is a script, not an agent.",
  "do": [
   "Create an AL project from the Agent template and read the three interfaces it stubs out.",
   "Extend the agent-type enum and implement IAgentMetadata with initials and a summary page.",
   "Run it in a sandbox on one task, then make it stop and ask on an unclear case."
  ],
  "qa": [
   {
    "q": "What are the three core interfaces of an agent in AL, and what does each decide?",
    "a": "IAgentFactory decides how instances are created and configured, including setup pages and creation rules. IAgentMetadata gives runtime metadata such as initials, setup and summary pages. IAgentTaskExecution decides how tasks are analysed and executed, including user intervention.",
    "must": [
     "IAgentFactory: creation and setup",
     "IAgentMetadata: metadata and pages",
     "IAgentTaskExecution: analysis and execution"
    ]
   },
   {
    "q": "What separates an agent from a scheduled job that runs the same logic?",
    "a": "The agent takes a task in natural language, decides what to do with it, and asks the user when it is not sure. A job runs fixed logic on a schedule and cannot escalate. The agent also carries user-facing metadata and a place where the user can see and steer it.",
    "must": [
     "takes a task and decides",
     "escalates when unsure",
     "a job runs fixed logic and cannot escalate"
    ]
   }
  ],
  "links": [
   {
    "title": "Coding agents in AL (preview)",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/ai/ai-agent-sdk-overview"
   },
   {
    "title": "Define and register an agent programmatically (preview)",
    "url": "https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/ai/ai-agent-sdk-define-register"
   }
  ],
  "ar": "الـagent بيمسك task ويشتغل عليها ويسأل المستخدم لما يبقى مش متأكد. في AL بتعمل 3 حاجات: IAgentFactory (إزاي يتعمل وsetup)، IAgentMetadata (الاسم والحروف وصفحات الملخص)، IAgentTaskExecution (إزاي يحلل المهمة وينفذها). ودي preview: جرّب في sandbox الأول.",
  "proc": "dev"
 }
];
(MB820DATA.days = MB820DATA.days || []).push.apply(MB820DATA.days, MB820EXT);
