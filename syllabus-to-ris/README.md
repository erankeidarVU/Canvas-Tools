# Syllabus to RIS

*Version 2.20*

A small browser tool that turns a course syllabus into a RIS file that's ready to import into **VU Reading Lists**. Lecturers paste their syllabus or drop the file into the page. The tool splits it into readings, keeps them in order under their week headings, reads each reading's importance and notes, and adds a DOI, ISBN or link wherever one can be found. The result imports straight into VU Reading Lists as a new list.

**Author:** Eran Keidar, Vrije Universiteit Amsterdam
**Contact:** e.keidar@vu.nl

---

## What it does

- **Reads the syllabus.** There is one box: paste the text into it, or drop a PDF, Word (.docx) or text file onto it (or click **Choose a file**). A file's text appears in the box, so you can trim it first. Files are read in the browser and never uploaded to a server.
- **Finds the readings.** It splits the text into separate references, keeps headings as sections, and reads each reading's importance (Required reading, Recommended reading or Optional reading). See [Marking sections and importance](#marking-sections-and-importance-in-your-syllabus).
- **Keeps the notes.** Remarks such as "PDF in Canvas", page counts and "Introduction and Chapter 1" go into each reading's note.
- **Adds identifiers.**
  - It uses DOIs already in the text and converts library proxy links (e.g. `doi-org.vu-nl.idm.oclc.org`) to normal `doi.org` links.
  - It searches **Crossref**, then **OpenAlex**, for missing DOIs. OpenAlex is searched by title first. For papers without a DOI (working papers, reports), it takes the web link OpenAlex has for them.
  - It searches **Google Books**, then **Open Library**, for the ISBN of books and book chapters.
  - Readings with only a web link are typed as web pages or reports, so VU Reading Lists handles them correctly.
- **Lets you check everything.** Each reading has a status:
  - 🟢 **DOI / ISBN**: identified, so the library can link it to its holdings
  - 🔵 **Web link**: imports as a web page or report
  - 🟠 **Needs a look**: no identifier found, or an uncertain match (for example a different edition) for you to accept or reject

  Every field can be edited. You can merge two lines that belong together, add readings, and retry all amber readings with one click.
- **Exports RIS.** Download one file for the whole list, or one file per week.
- **Learns from corrections, if you allow it.** Tick **Help improve this tool** to share the syllabus and your corrections, so the tool gets better at reading syllabi. See [Help improve the tool](#help-improve-the-tool-optional).

## How to use it

1. Open `syllabus-to-ris.html` in Chrome, Edge, Firefox or Safari. Double-clicking the file is enough; an internet connection is needed for the lookups.
2. Paste the reading list (or the whole syllabus) into the box, or drop the file onto it. Check the text and remove anything you don't need.
3. Fill in your email address. Crossref and OpenAlex answer faster and more reliably when it's included, and it is only sent to them.
4. Click **Find readings** and wait for the searches to finish (about 1–3 minutes for 20–30 readings).
5. Check the amber readings. Accept or reject suggested matches, or paste a DOI or ISBN under **Edit**.
6. **Step 3 – Import into VU Reading Lists.** The page walks you through it:
   1. Download the .ris file.
   2. Click **Open VU Reading Lists** and sign in with your VUnet-ID (it opens in a new tab).
   3. Import the file into a new list (the important tick is highlighted).
   4. Publish the list.
   5. Paste the list's address in the field. The tool checks it's a list link and, when it can, shows the list's name.
7. **Step 4 – Add it to Canvas.** Choose one or both:
   - **Course menu, nothing to install:** click **VU Reading Lists** in the course menu, search for your list and click **Embed list**.
   - **Links per week in modules, or replacing PDFs:** click **Download canvas_reading_list_links.py** on the page to get the [Canvas Reading List Links](../canvas-reading-list-links/) tool. It needs Python 3 (free from python.org, installed once). On Windows, double-click the file; on a Mac, open Terminal, type `python3 `, drag the file in and press Enter. It asks for three things: the course address, a Canvas access token, and the list link. **Copy list link** copies the right link to paste into the tool.

Why two tools? A web page isn't allowed to change a Canvas course or start a program on your computer, so the Canvas step is a small program you run yourself.

## How links to the full text are found

- **Readings with a DOI or ISBN** link to the library's holdings. With your email address filled in, the tool also asks [Unpaywall](https://unpaywall.org) for a free, legal full-text copy and adds it as a second link.
- **Readings without a DOI or ISBN** (working papers, reports, policy briefs) are looked up in OpenAlex. The tool then picks the best link it can find, in this order:
  1. **Open full text**: a copy OpenAlex marks as openly available.
  2. **Archived copy of the full text**: a copy of the original PDF saved by the Internet Archive's Wayback Machine. Older working papers often move or disappear from their publisher's site, but the archived copy stays available.
  3. **PDF link (not checked)**: a PDF address the tool couldn't check.
  4. **Record page**: a catalogue or repository page, which may not include the full text.
- **Each reading shows its link type.** For a PDF link or record page, a **Replace with a better link** field appears.
- **Google Scholar fallback.** Google Scholar can't be searched automatically. If the tool finds nothing at all, the reading gets a **Google Scholar search link** for its main title (in quotes, the part before any colon) and first author, as an extra online link.
  - VU Reading Lists also tries to link every reading through the library after import: it matches ISBNs against the catalogue and, for journal articles, uses DOIs or the library's link service (OpenURL). Students then see buttons such as **Check availability** or **Check for full text**. Talis doesn't document what happens to readings without any identifier, so check those in your list after importing.
  - It's on by default; turn it off under **Import settings** if you'd rather leave such readings without a link.
  - A direct link is better for students, so paste one when you can.

## Marking sections and importance in your syllabus

VU Reading Lists has three importance levels:

- **Required reading**
- **Recommended reading**
- **Optional reading**

The tool reads them from the syllabus, so lecturers only need to write their syllabus in a recognisable way.

### Importance: the options

| Where | How to write it | Example |
|---|---|---|
| One reading, label at the start | Start with a label and a colon | `Required: Putnam, R. D. (1995). Bowling alone…` |
| One reading, tag anywhere | Add the label in square or round brackets | `Anderson, B. (2006). Imagined Communities. Verso. [optional]` |
| A group of readings | A heading on its own line; it applies to the readings below it until the next section or group heading | `Required readings`, `Recommended reading`, `Further reading` |
| Readings with no label | In the check step, choose a level and click **Set for all unmarked** | e.g. set them all to Required reading |

Words that are recognised:

| Level | English | Dutch |
|---|---|---|
| Required reading | Required, Essential, Core, Compulsory, Mandatory, Obligatory | Verplicht, Verplichte literatuur |
| Recommended reading | Recommended, Suggested | Aanbevolen, Aanbevolen literatuur |
| Optional reading | Optional, Further reading, Additional reading, Background reading, Extra reading | Optioneel, Facultatief |

In the check step you can change the importance of any reading with the menu on its card. **Set for all unmarked** gives every reading without importance the same level in one click.

### Sections: the options

Write each heading on its own line:

| Kind | Example |
|---|---|
| Numbered sessions | `Week 2: Social capital`, `Session 3`, `Lecture 4`, `Seminar 1`, `Tutorial 2`, `College 5`, `Bijeenkomst 6` |
| Named themes | `Section: Theories of capital`, `Theme: Inequality`, `Thema: Ongelijkheid` |
| Markdown headings | `## Global goals` |

### Example

This example uses every way of marking importance. It's also the list that **Load example** puts into the tool.

```
Week 1: Introduction
Required: Putnam, R. D. (1995). Bowling alone: America's declining social capital. Journal of Democracy, 6(1), 65–78.
Recommended: Granovetter, M. S. (1973). The strength of weak ties. American Journal of Sociology, 78(6), 1360–1380.
Optional: Anderson, B. (2006). Imagined Communities: Reflections on the Origin and Spread of Nationalism. Verso. Introduction (12 pages)

Week 2: Forms of capital
Required readings
Bourdieu, P. (1986). The forms of capital. In J. Richardson (Ed.), Handbook of Theory and Research for the Sociology of Education (pp. 241–258). Greenwood. (PDF in Canvas)
Coleman, J. S. (1988). Social capital in the creation of human capital. American Journal of Sociology, 94, S95–S120.
Further reading
Lin, N. (2001). Social Capital: A Theory of Social Structure and Action. Cambridge University Press.

Week 3: Global goals
United Nations (2015). Transforming our world: the 2030 Agenda for Sustainable Development. https://sdgs.un.org/2030agenda [recommended]
```

What the tool makes of it:

| Reading | Section | Importance | Why |
|---|---|---|---|
| Putnam (1995) | Week 1: Introduction | Required reading | starts with `Required:` |
| Granovetter (1973) | Week 1: Introduction | Recommended reading | starts with `Recommended:` |
| Anderson (2006) | Week 1: Introduction | Optional reading | starts with `Optional:` |
| Bourdieu (1986) | Week 2: Forms of capital | Required reading | below the heading `Required readings` |
| Coleman (1988) | Week 2: Forms of capital | Required reading | below the heading `Required readings` |
| Lin (2001) | Week 2: Forms of capital | Optional reading | below the heading `Further reading` |
| United Nations (2015) | Week 3: Global goals | Recommended reading | tag `[recommended]` at the end |

### What reaches VU Reading Lists

- **Importance is imported.** It's written to the RIS field `U1`, using VU Reading Lists' exact labels: `Required reading`, `Recommended reading` and `Optional reading`. A list exported from VU Reading Lists uses the same field and wording. The label must match exactly, or the reading arrives with "Importance not set", so the tool doesn't let you change it.
- **Sections are not imported, but headings are.**
  - VU Reading Lists can't create real sections from a RIS file.
  - The tool writes each section heading as a *paragraph* (the Talis RIS record `TY - NOTE`) placed above that section's readings. Imported into a new list, the list arrives in order with its week headings.
  - To turn the headings into real sections, use **Add section** at each heading and move the readings into it.
  - Each reading's note also starts with its section, and you can download one file per section.
- **Creating sections automatically** would need the Talis Reading Lists API. It requires credentials that Talis issues to the institution, a server to run on, and a Talis user account to act as. That's a project for the library or IT, not something a page like this can do.

## Importing into VU Reading Lists

1. Sign in to VU Reading Lists and open **My Bookmarks**.
2. Choose **Add → Import citations** and select the .ris file.
3. Tick **Add imported resources to a new list** and click **Import**. The readings keep their order, and each week heading appears as a paragraph above its readings. (Without the tick, the readings only go to My Bookmarks, and the order and headings are lost.)
4. To create real sections, use **Add section** at each heading paragraph and move that week's readings into it.

A few things to know about the import:

- Readings with a DOI or ISBN are matched to the library's holdings. Their details may be updated from the catalogue.
- A file can hold up to 300 readings.
- For readings marked "PDF in Canvas", upload the file or request a digitisation from the list item.

### Import settings (in the tool)

Under **Import settings** (closed by default) there are four switches. All are on by default, and most lecturers can leave them as they are:

- **Headings as paragraphs:** add each section heading to the list as a paragraph above its readings.
- **Google Scholar fallback:** link readings with no DOI, ISBN or other link to a Google Scholar search.
- **Section in the note:** start each reading's *note for students* with its section.
- **Importance:** set the importance level. When off, the level is added to the note instead.

The importance labels can't be changed: they are VU Reading Lists' fixed wording (Required reading, Recommended reading, Optional reading).

See also the [Manual VU Reading Lists](https://maken.wikiwijs.nl/218892/Manual_VU_Reading_Lists).

## Good to know

- **Searches are paced on purpose.** The free services limit how many searches they accept per minute. If some readings show "Couldn't reach …", wait a minute and click **Search again for amber readings**.
- **Free allowances are shared.**
  - OpenAlex gives one small free daily allowance to everyone on the same network, such as the VU network. If its searches start failing, get a free personal key at openalex.org/settings/api and paste it under **OpenAlex API key** in the tool. The key is kept only in that browser.
  - Google Books also has a shared daily limit. When it's reached, the tool uses Open Library instead.
- **Check ISBNs for the right edition.** ISBNs found through Google Books or Open Library are the best match for the year, language and publisher in the syllabus; translations are skipped. Confirm it's the edition students should use.
- **Some readings have no identifier.** Working papers, reports, policy briefs and dissertation summaries often have no DOI or ISBN. The tool then looks them up in OpenAlex, which lists many of them with a web link, and adds that link. Google Scholar can't be searched automatically (it offers no public search service), so if OpenAlex doesn't have it, you can copy a link from Google Scholar into the **Paste a link, DOI or ISBN** field on an amber reading. With a link, the reading imports as a report or web page.
- **Unusual layouts may need a manual fix.** The syllabus parser handles common citation styles (APA, Harvard, Chicago, Vancouver). For unusual layouts, use **Edit → Original text → Read original text again**, or **Merge up**.

## Privacy

The tool runs in your browser and your syllabus file is never uploaded. Its text is only shared if you tick **Help improve this tool**. The tool does need an internet connection.

- To find identifiers and full-text links, it sends the title, authors and DOI of each reading to Crossref, OpenAlex, Google Books, Open Library, Unpaywall and the Internet Archive.
- If you fill in your email address, it goes to Crossref, OpenAlex and Unpaywall.
- Fonts and the PDF and Word readers are loaded from Google Fonts and cdnjs.
- Nothing is stored or sent anywhere else, unless you tick **Help improve this tool** (below).

## Help improve the tool (optional)

Under the syllabus box there is a tick box: **Help improve this tool: share this syllabus and my corrections**. It's off unless you tick it, and the tool remembers your choice in that browser.

When it's on and you download or copy the RIS file, the tool sends one record to the tool's maker:

- **The syllabus text** from the box. Email addresses, phone numbers and contact lines (such as "Coordinator: …" or "Office hours: …") are removed first, in your browser.
- **For each reading:**
  - its original text;
  - what the tool read: authors, title, year, journal or book, pages, publisher, notes and importance;
  - the version you exported.
- **What you changed:** which fields you edited, and which readings you removed, merged, added or read again. What the online search changed is recorded separately, so the two aren't mixed up.
- **The tool version and a random session number.** A later download from the same session replaces the earlier record. A download made while the online searches are still running is shared once they have finished.

**Never sent:** your email address, your OpenAlex key, your name, the list link, or anything about your computer.

The records are stored in a Google Sheet and Drive folder in the tool maker's VU Google account, which only he can open. They are used only to find the syllabi the tool reads wrongly and to improve it. To have your submission removed, contact Eran Keidar.

For the maker: how to set up the collection and review the records is described in [learning/README.md](learning/README.md). The option stays hidden until the collection address (`LEARN_URL`) is filled in.

The README is also available inside the tool: click **Read the README** in the footer.

## Technical details

- A single, self-contained HTML file with no installation and no server.
- Libraries are loaded from cdnjs: mammoth.js for Word files and pdf.js for PDFs.
- Services queried from the browser:
  - `api.crossref.org`
  - `api.openalex.org`
  - `www.googleapis.com/books`
  - `openlibrary.org`
  - `api.unpaywall.org` (free full-text copies of readings with a DOI; only when an email address is filled in)
  - `archive.org/wayback/available` (archived copies of PDFs whose original address may no longer work)
- The only data sent to these services is reading titles, authors and DOIs, plus the email address if one is filled in.
- With **Help improve this tool** ticked, one record (described above) is also sent to a Google Apps Script web app; its address is the `LEARN_URL` setting at the top of the script.
- RIS fields follow Talis Aspire's [Mapping RIS fields to Talis Aspire](https://support.talis.com/hc/en-gb/articles/17338816364189-Mapping-RIS-fields-to-Talis-Aspire):
  - Types: `JOUR` article, `CHAP` chapter, `BOOK` book, `ELEC` web page, `RPRT` report, `THES` thesis, `CONF` proceedings, `ABST` document. `GEN` isn't used, because Talis rejects records with it.
  - `TI` title; `T2` journal or book title; `AU` authors; `A2` editors of the book a chapter is in; `ED` editors of a whole book.
  - `PY` year; `VL`, `IS`, `SP`, `EP` for volume, issue and pages; `PB` publisher.
  - `SN` ISBN; `DO` DOI; `UR` link; `U1` importance; `N1` Study Note.
  - Tags Talis ignores (`KW`, `JO`, `T3`, `CY`) aren't written.
- **Hosting:** the file can be put on any static web host (for example a faculty site or GitHub Pages) so lecturers can use a link instead of a file. Canvas file previews usually block scripts, so link to the hosted page from Canvas rather than uploading the file there.

## Messy references are corrected automatically

You don't need to clean up your syllabus first. The examples below are invented; they show the kinds of text the tool reads.

**Layout of the list**

- bullets of any kind: any symbol that starts two or more readings counts as a bullet, including Word bullets that arrive as odd symbols;
- one reading per line or wrapped over several lines, in any citation style (APA, Harvard, Chicago, MLA, Vancouver);
- a label in front of each reading ("week 1: Smith (1985) …", "Theory: …"), which becomes the section;
- headings of many kinds: "Week Three", "Session 2", "Class #4", "6. Literature", headings in capitals, a heading on the same line as its first reading, and headings in Dutch, German and French ("Bijeenkomst 3", "Sitzung 4", "Séance 2");
- a date on its own line ("October 20", then "th") followed by the topic, which becomes the heading;
- letter-spaced text from PDFs ("O c t o b e r 2 0");
- a theme or description under a heading ("Theme: Cities"), which stays with the heading; course descriptions, page headers and footers, "Due:" lines and items under "Video:" or "In class:" are left out;
- importance labels in English, Dutch, German and French ("Recommended:", "Aanbevolen literatuur", "Zum Weiterlesen", "Lectures complémentaires").

**Names and dates**

- names written family name first or first name first, initials or full first names, and long author lists ("Smith, Anna, Ben Jones, Carla Diaz, … and Eva Fischer. 2021.");
- a surname alone before the title ("Smith, “A Chapter Title,” A Book Title, 12-30." or "Smith, A Book Title (Example Press, 2001), Chap. 1-2.");
- the title first and the authors after it ("A Paper Title, Smith et al., Journal of Examples, 2024");
- Dutch name particles after the initials ("Jansen, P. van" becomes "van Jansen, P.") and organisations as authors;
- years in any form: "(2020)", "2020.", "(n.d.)", "(in press)", "(1983 [1959])", "c. 350 BCE", and a year glued to the title ("2020The Title");
- "— Name" or "———" for "same author as above".

**Books, chapters and journals**

- any "Place: Publisher", also Dutch, German and French publishers and cities ("Amsterdam: Boom", "Frankfurt am Main: Campus");
- "Title. A subtitle (p. 1-50)" as a book with the pages to read; editions in any language ("(3rd ed.)", "(vierde druk)", "2. Aufl.") as notes;
- chapters written in many ways: "In A. Editor (Ed.), Book (pp. 10-20)", "In Book, ed. A. Editor (2005). Pp. 10-20. Publisher.", "Chapter 3 in Book", "“Chapter Title,” Book Title, 12-30";
- journal numbers in many forms: "12(3), 45-67", "12.3: 45-67", "vol. 12, no. 3, 2020, pp. 45-67", "12, 3 (2020), 45-67", article numbers ("e0123456") and a journal line on its own line;
- course-book abbreviations: "[Smith] = Smith, Anna. A History of Cities. …" followed later by "[Smith] pp. 19–64";
- short references to an edited book elsewhere in your list ("In A. Editor (Ed.), 518-520"), which get that book's details.

**Notes and repairs**

- your comments after a reference ("Older editions are fine", "Recommended if you want more practice"), which become the note for students;
- "(see also …)", "(2013, Chapter 3)", "NB: …" and comment lines starting with Ø, ➢ or →, which become notes;
- text from PDFs where letters went wrong ("Introducton", "hkps://doi.org/…", "Ɵ" for "ti") or accents broke ("Jos´e"), so DOIs are found again;
- words and links broken over two lines (a hyphen inside a link is kept when it belongs to the link);
- page ranges that can't be right, such as 579-383, which become 579-583;
- a DOI with a typo, or one that belongs to another publication: the reading keeps its own details and the correct DOI is used.

A "*" (or other mark) before a reading is kept: the note says "Marked * in the syllabus", so students see it too.

Each correction is shown on the reading's card under "Corrected automatically", so you can check it.

## Changelog

| Version | Changes |
|---|---|
| 2.20 | Repairs text from Word PDFs where letter pairs became one odd letter (such as "Ɵ" for "ti"), so titles are right and DOIs are found. Reads DOI links with "%2F", "Publisher: selected chapters: 4, 5" or ": Ch.5" after the publisher (becomes a note), and "Title. Subtitle. 2nd edition." for books. |
| 2.19 | Fixes from the first shared records: DOIs are no longer removed by the privacy filter; organisations as authors ("Raad voor …", "Ministry of …") start a new reading; "…" in long author lists, titles ending in "?", supplement issues ("51(1 suppl)"), journals named without a volume, and "(alleen pp. 11-46)" are read correctly. The online search keeps the syllabus title when it only differs in capitals or quotes, and uses the year of the publication the DOI leads to; when that differs from the syllabus, the reading's card says so. |
| 2.18 | ISBNs are taken in the language of the reading, so a translation's ISBN (for example the German edition of an English book) is no longer used; the publisher in the syllabus is preferred. **Help improve this tool**: a download during the online searches is shared once they have finished, and each record shows separately what the online search changed and what the lecturer changed. |
| 2.17.1 | The **Help improve this tool** option is switched on: shared records go to the collector in the maker's VU Google account. |
| 2.17 | **Help improve this tool** (off unless ticked): when you download or copy the RIS file, the syllabus text and your corrections are shared with the tool's maker, so the tool can learn from them. Email addresses, phone numbers and contact lines are removed first, and your email address and API key are never sent. |
| 2.16 | One input box instead of the **Paste text** and **Upload file** tabs. Paste text, drop a PDF, Word or text file onto the box, click **Choose a file**, or paste a copied file. A file's text appears in the box, so it can be checked and trimmed before **Find readings**. |
| 2.15 | Tested on more syllabi, including German, French and Dutch lists and new syllabi that hadn't been seen before. Recognises German, French and Dutch publishers, cities, importance words and headings; a date on its own line followed by the topic as a heading; letter-spaced PDF text; long author lists with full first names; a surname alone before the title; the title before the authors; chapters with the editors after the book title; article numbers; "Title. Subtitle (p. 1-50)" as a book; editions in any language; Dutch name particles after the initials; comments after the publisher as notes. Hyphens inside links are kept when they belong to the link, and a journal line on its own line stays with its reading. The examples in this README are now all invented. |
| 2.14 | Recognises one reading per line in any style, Chicago author-date and bibliography styles, first names first, course-book abbreviations, chapters and editors written in many ways, more journal number formats, newspaper and magazine dates, and more kinds of headings and labels. Course descriptions, page footers and video/in-class items are left out. |
| 2.13 | Importance headings with extra words apply to every reading under them. New readings are also found at surnames followed by "(year)" in any form. Surnames joined by "&" are separate people. Cleaner results from the online search. |
| 2.12 | Finds new readings from the structure of the list, whatever the style. Reads first-name-first styles with the year at the end, headings glued to the first reading, Dutch "en" between names and surname prefixes. |
| 2.11 | Long headings in capitals, "— Name" as "same author as above", "Jr.", roles after the year ("ed.", "trsl."), "2 Vols", a place and year without publisher, and an organisation as publisher. |
| 2.10 | A label in front of each reading ("week 1: Smith (1985) …") becomes the section. |
| 2.9 | Bullets are recognised from the list itself: any symbol that starts two or more readings counts as a bullet. |
| 2.8 | Themes and descriptions under a heading, links broken over two lines, editors named before a book without "In", quotes inside titles, podcasts, "(forthcoming)", article numbers and season issues. |
| 2.7 | Full first names, MLA style and first names first; editions at the end of a title, supplement issues and editors after a book title. A DOI that leads to a different publication is no longer applied. |
| 2.6 | Repairs text copied from PDFs that lost letter combinations, so DOIs are found again. Handles "(2013, Chapter 3)", editions, comment lines starting with Ø and a mistyped DOI. A "*" before a reading is kept as a note. |
| 2.5 | Corrects messy references automatically and shows each correction on the reading's card. |
| 2.4 | **Paste** button next to the list-link field removed (Ctrl+V / Cmd+V does the same). Carries Canvas Reading List Links 1.1.1. |
| 2.3 | Guided steps from syllabus to Canvas. Step 3 walks through download, **Open VU Reading Lists** (sign in with VUnet-ID), the import with the new-list tick highlighted, publishing, and a field for the list link that checks it. New step 4 **Add it to Canvas**: the course-menu option, and a download button for the Canvas Reading List Links tool (a Python file stored inside the page, so no hosting is needed), with how to start it on Windows and Mac, the three fields to fill in and a **Copy list link** button. |
| 2.2 | Importance labels fixed to VU Reading Lists' wording; the collapsed Import settings keep their four switches. |
| 2.1 | **Set for all unmarked** gives every reading without importance the chosen level in one click. |

The full history is at the top of `syllabus-to-ris.html`.

## Questions and feedback

Contact Eran Keidar at **e.keidar@vu.nl**.
