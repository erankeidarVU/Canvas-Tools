# Learning from corrections: setup and use

Syllabus to RIS has an option that lecturers can tick: **Help improve this tool: share this syllabus and my corrections**. It is off unless the lecturer ticks it. When it's on and the lecturer downloads or copies the RIS file, the page sends one record to a small Google Apps Script web app. The web app stores it in your VU Google account, so the syllabi the tool reads wrongly can be reviewed and the parser improved.

The option stays hidden in the tool until the web app address is filled in (step 4).

**Author:** Eran Keidar, Vrije Universiteit Amsterdam
**Contact:** e.keidar@vu.nl

## What is collected

One record per session (a later download from the same session replaces the earlier one):

- the text in the syllabus box. Email addresses, phone numbers and contact lines ("Coordinator: …", "Office hours: …", "Docent: …") are removed in the browser before sending;
- for each reading:
  - its original text (`raw`);
  - what the tool read from the syllabus (`parsed`);
  - the reading after the online search (`afterLookup`);
  - the version the lecturer exported (`final`);
  - two summaries: `changedByLookup` (fields the online search filled in or changed) and `changedByLecturer` (fields the lecturer edited, for example `authors`, `title`, `type`, `accepted-match` or `rejected-match`);
- removed readings, merges and "read again" actions;
- the tool version, the date and a random session number. A download made while the online searches are still running is sent once they have finished.

Never sent: the lecturer's email address, OpenAlex key or name, the Reading List link, or anything about their computer.

## Setup (about 10 minutes)

Use your **VU Google account**, so the data stays within VU.

1. **Create the spreadsheet.** In Google Drive, create a new Google Sheet and call it, for example, *Syllabus to RIS – corrections*.
2. **Add the script.**
   1. In the sheet, choose **Extensions → Apps Script**.
   2. Delete the example code and paste in the whole of [`Code.gs`](Code.gs). Save.
   3. In the function menu at the top, choose **setup** and click **Run**. Google asks for permission to manage the sheet and to create a Drive folder; allow it.
   4. This creates the **Submissions** sheet and a Drive folder called *Syllabus to RIS – corrections*.
   5. Optional: run **testRecord** once. A test row and file should appear.
3. **Publish it as a web app.**
   1. Click **Deploy → New deployment**, and choose the type **Web app**.
   2. Set **Execute as** to **Me** and **Who has access** to **Anyone**.
   3. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
4. **Connect the tool.**
   1. Open `syllabus-to-ris/syllabus-to-ris.html` in this repository and click the pencil (Edit).
   2. Find the line `const LEARN_URL = "";` and paste the URL between the quotes, for example `const LEARN_URL = "https://script.google.com/macros/s/…/exec";`.
   3. Commit the change.
5. **Check it.**
   1. Open the tool, tick the option and run the example (**Load example → Find readings**).
   2. Change one title and click **Download** for the whole list.
   3. A row should appear in the sheet within a few seconds.

**If "Anyone" isn't offered under Who has access:** VU's Google settings may only allow sharing within VU. In that case the browser of a lecturer who isn't signed in to Google can't reach the web app, and nothing is collected. Ask VU's Google Workspace administrators whether web apps may be published to "Anyone", or tell me and I'll switch the tool to another way of collecting the records.

**Changing the script later:** use **Deploy → Manage deployments → Edit (pencil) → Version: New version**. The URL then stays the same.

### Updating from collector 1.0 to 1.1

Version 1.1 adds bundling and the weekly email.

1. In the spreadsheet, open **Extensions → Apps Script**.
2. Replace all the code with the new [`Code.gs`](Code.gs) and save.
3. Run **setup** once. Google asks for two new permissions: to send email to you and to run on a schedule. Allow them.
4. Click **Deploy → Manage deployments**, then the pencil. Set **Version** to **New version** and click **Deploy**. The web app address stays the same, so nothing changes in the tool.
5. Reload the spreadsheet. A **Syllabus to RIS** menu appears, and the sheet gets two new columns: **Lecturer changes** and **Bundled**.

## Passing the records on for review

You don't need to download files one by one.

- **One file with everything new:** in the spreadsheet, choose **Syllabus to RIS → Bundle new records**.
  - All records that haven't been bundled yet go into one file in the *Bundles* subfolder, with a download link.
  - The rows get today's date in **Bundled**, so you can see what has already been passed on.
  - Upload that one file in the chat with Claude.
- **Or by email, every week:** choose **Syllabus to RIS → Turn on the weekly email**.
  - Every Monday around 8:00 you get an email with the bundle attached, but only when there are new records.
  - Drag the attachment into the chat. Turn it off in the same menu.
- **A record that changes again** (the lecturer downloads again after more corrections) loses its **Bundled** date and goes into the next bundle.
- **Bundle ALL records again** makes one file with every record, for example for a full review.
- The **Lecturer changes** column counts the readings a lecturer corrected, removed or merged. High numbers show the syllabi the tool read worst.

## Reviewing the records

- The **Submissions** sheet has one row per session: the date, the tool version, the number of readings, how many the lecturer edited, added or removed, and a link to the full record.
- The full record is a JSON file in the Drive folder. For each reading, `changedByLecturer` shows where the lecturer had to step in. Those are the parser's mistakes: compare `parsed` with `final` for those fields. `changedByLookup` shows what the online search added, which is mostly identifiers and fuller names, and isn't a parser mistake.
- Rows with many edits, removals or merges are the syllabi the tool reads worst, so start there. Most useful for improving the tool are the `raw` text and the fields in `edited`.
- To add a case to the tool's tests, save its `syllabus` text as a test syllabus and write down the expected readings.

## Privacy and deletion

- Only you can open the sheet and folder unless you share them.
- The data is used only to improve how the tool reads syllabi.
- If a lecturer asks for their submission to be removed, find their row by date and delete the row and its JSON file.
- Keep the records only as long as they're useful. Deleting old files from the folder is enough.
