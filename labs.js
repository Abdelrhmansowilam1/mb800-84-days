/* The four labs that close the partial objectives in the audit:
   d76 Copilot and agent capabilities (MB-800), m4 user assistance + master data,
   m15 document patterns (MB-820). Each one is a task done in the sandbox, not a survey. */
var EXTRALAB = {
  d76: {
    title: 'The lab that closes it: turn Copilot and the agents on, then use one',
    why: 'The exam lists "Enable Copilot and agent capabilities" and the day until now only described it. This is the hour that makes it real: you enable it, you use one capability, and you write down what the agent did and what it refused to do.',
    steps: [
      'In your sandbox, open Copilot & AI capability setup and turn on the capabilities the tenant allows. Write down which ones were available and which were not.',
      'Use one capability on real Northwind data: the bank reconciliation assist on one statement line, or the sales line suggestion on a new order. Note what it proposed and whether you accepted it.',
      'Open the Copilot and agent settings again and find the switch that stops the feature for a company or a user. Turn it off, confirm the feature disappears, turn it back on.',
      'Write three lines in your notes: what it did well, where it was wrong, and what a client must review before trusting it.'
    ],
    proof: 'You can answer "is it on, who can use it, what does it touch, and what did it get wrong" without opening the product.'
  },
  m4: {
    title: 'The lab that closes it: user assistance and master data standards in your own app',
    why: 'The exam asks for the user assistance model and for master data standards. Both are things you build into an extension, not things you read about.',
    steps: [
      'Add a tooltip and a clear caption to the field you created on technical day 3, in the table extension.',
      'Create a teaching tip object in your extension: a title, two steps, and a Learn more link. Attach it to the page so it appears the first time the page opens in the sandbox.',
      'Add a second field that is required by design: validate it in the table (OnValidate) with a clear error message, so bad master data cannot be saved.',
      'Publish, open the page as a user, and confirm: the tip appears once, the tooltip reads well, and an empty required value is refused with your message.'
    ],
    proof: 'A colleague can use your page without asking you what a field means, and the data cannot be saved half-right.'
  },
  m15: {
    title: 'The lab that closes it: the document pattern, end to end',
    why: 'The exam asks for document patterns. A document pattern is the shape every Business Central document already has: a draft you can edit, a released state you cannot, a posted record that never changes, and a number series for each.',
    steps: [
      'Create a header table with a status enum: Draft, Released, Posted. Add a number series for the document number.',
      'Add a page for the draft and released states where fields are editable only in Draft, and a separate posted table that is written once and never edited.',
      'Write the posting routine: check the status, assign the posted number, copy the header and lines into the posted tables, set the status to Posted, and raise an error if anything is missing.',
      'Test all three refusals: edit after release, post twice, post with no lines. Each one must produce your own error message, not a crash.'
    ],
    proof: 'You can explain why the posted record is separate, and you have watched your own code refuse the three edits that would break an audit trail.'
  }
};
