var WHY_820_EXT = {
 "43": {
  "p": "A client who cannot read the screens cannot use the system, and a hard-coded string turns every language request into a code change and a new deployment.",
  "n": "The Arabic user works in English, or works around the system with a spreadsheet, and the next language is quoted as a project.",
  "w": "Always: labels from the first line of code. The extra language is a translation file, and that is the whole point.",
  "ar": [
   "كل نص في الكود يبقى Label، والترجمة ملف مش تعديل كود.",
   "لو النص متكتوب جوه الكود، العميل اللي مش بيفهم إنجليزي هيشتغل على Excel."
  ]
 },
 "44": {
  "p": "The invoice and the statement leave the building, so their text is read by a customer who never sees the screen. Untranslated layout text makes the whole translation look unfinished.",
  "n": "An Arabic invoice with English headings gets printed, sent, and comes back as a complaint about the project, not about the layout.",
  "w": "Every report the client sends out: invoice, statement, reminder, delivery note. Keep the words in labels and the shape per language.",
  "ar": [
   "الفاتورة بتطلع للعميل، فهو بيقرا اللّايوت مش الشاشة.",
   "كل كلام في اللّايوت يتحوّل Label، والشكل العربي يبقى layout لوحده."
  ]
 },
 "45": {
  "p": "The standard client covers the standard job. A map, a chart, a signature pad or a partner's web app has to live inside the page, and that is what a control add-in is for.",
  "n": "The client is told no, or the feature is built outside Business Central and the data is typed twice.",
  "w": "When the requirement is visual or comes from a third-party widget. Not for data entry the standard client already does.",
  "ar": [
   "الـcontrol add-in بيدخل UI جاهز جوه الصفحة: map، chart، أو أداة شريك.",
   "متستخدمهوش في حاجة الصفحة العادية بتعملها أصلاً."
  ]
 },
 "46": {
  "p": "Recurring work that waits for a person is work that happens late. The system has to run it on time and tell somebody when it failed.",
  "n": "The sync runs when someone remembers, the month-end posting waits for an evening, and a failure surfaces as a wrong balance weeks later.",
  "w": "Recurring or long work with no user in front of it. Keep interactive work interactive.",
  "ar": [
   "الشغل المتكرر بيتعمل في الخلفية بمعاده، والفشل بيتكتب في الـentry.",
   "لو مستني حد يفتكر يشغّله، هيشتغل متأخر أو ما يشتغلش."
  ]
 },
 "47": {
  "p": "A model can draft, summarise and classify faster than a person, but only if the extension sends the right data with the right instructions and stores the credentials safely.",
  "n": "Somebody wires a key into a codeunit, the prompt is three words long, and the output is unusable text that nobody trusts twice.",
  "w": "Where the work is language: drafting, summarising, matching text to a record. Not where the answer has to be a hard rule.",
  "ar": [
   "الكابابيليتي بتوصل الـextension بـAzure OpenAI بطريقة آمنة ومنظمة.",
   "الموديل بيقترح، والمستخدم بيقرر، ومفيش ترحيل أوتوماتيك."
  ]
 },
 "48": {
  "p": "An AI feature without a flow leaves the user staring at a spinner with no way to stop it and no place to fix the result. The prompt dialog gives the same shape to every Copilot feature.",
  "n": "Users press generate, get something wrong, cannot edit it, and stop using the feature; support gets the ticket instead.",
  "w": "Every Copilot feature the user triggers. The page type, not a custom page with a text box.",
  "ar": [
   "المستخدم لازم يشوف، يعدّل، ويقرر. الـPromptDialog هو اللي بيعمل ده.",
   "من غير flow واضح، الفيتشر بيتقفل بعد أول أسبوع."
  ]
 },
 "49": {
  "p": "Some work is a task rather than a transaction: read the invoice, propose the lines, chase the missing data. An agent can carry that between sessions and ask when it is stuck.",
  "n": "The feature is a button that does one step, the user still does the thinking, and nothing improves.",
  "w": "Where a task has steps, judgement, and a clear point to escalate. Preview, so sandbox first.",
  "ar": [
   "الـagent بيمسك مهمة كاملة ويسأل لما يحتار، مش زرار بيعمل خطوة.",
   "دي preview: جرّب في sandbox، وproduction خطوة بعدين."
  ]
 }
};
