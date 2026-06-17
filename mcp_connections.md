# MCP Connections Reference

Feed this file to a new Claude agent to help it understand and reconnect the same MCP servers used in this project. Each section includes what the server does, the tools it provides, and how to configure it.

---

## 1. GitHub MCP

**Purpose:** Interact with GitHub repositories — read/write files, manage branches, create PRs, search code, manage issues, trigger Actions.

**How to connect:** In Claude Code on the web, go to Settings → MCP Servers → Add and search for "GitHub". Authorize with your GitHub account. The server is maintained by Anthropic/GitHub.

**Key tools available:**
- `mcp__github__get_file_contents` — read any file or directory in a repo
- `mcp__github__create_or_update_file` — write/update a file with a commit
- `mcp__github__push_files` — push multiple files in one commit
- `mcp__github__list_branches` / `mcp__github__create_branch`
- `mcp__github__create_pull_request` / `mcp__github__merge_pull_request`
- `mcp__github__list_issues` / `mcp__github__issue_write`
- `mcp__github__search_code` / `mcp__github__search_repositories`
- `mcp__github__actions_list` / `mcp__github__actions_run_trigger` — trigger GitHub Actions workflows
- `mcp__github__subscribe_pr_activity` — watch a PR for CI results and review comments

**Scope restriction:** In this project the GitHub MCP is restricted to `aaegea123/agent_projects02`. For a new project, update the allowed repository in the MCP server settings.

---

## 2. Gmail MCP

**Internal ID in this session:** `4837bc3e-fce8-4823-b059-a2f4f0a5871a`

**Purpose:** Read, search, draft, and label Gmail messages and threads.

**How to connect:** In Claude Code settings, add the Gmail MCP server and authorize with your Google account (OAuth). Uses the Gmail API under the hood.

**Key tools available:**
- `mcp__...__search_threads` — search Gmail threads by query (same syntax as Gmail search)
- `mcp__...__get_thread` — read full thread with all messages
- `mcp__...__create_draft` — create a draft email
- `mcp__...__list_drafts` — list existing drafts
- `mcp__...__list_labels` / `mcp__...__create_label` / `mcp__...__update_label` / `mcp__...__delete_label`
- `mcp__...__label_message` / `mcp__...__unlabel_message`
- `mcp__...__label_thread` / `mcp__...__unlabel_thread`

**Typical use in this project:** Sending lead outreach emails, reading replies, managing follow-up labels.

---

## 3. Microsoft 365 / Outlook MCP

**Internal ID in this session:** `8f3303d5-6a6b-49fe-84f0-08bcbe4ce5fc`

**Purpose:** Search Outlook email, calendar, SharePoint, OneDrive, and Teams chat. Find meeting availability and read documents.

**How to connect:** In Claude Code settings, add the Microsoft 365 MCP server and authorize with your Microsoft/work account (OAuth). Uses Microsoft Graph API.

**Key tools available:**
- `mcp__...__outlook_email_search` — search email by query, sender, date range
- `mcp__...__outlook_calendar_search` — search calendar events, supports natural language dates
- `mcp__...__find_meeting_availability` — find open slots across multiple participants
- `mcp__...__sharepoint_search` — full-text search across SharePoint sites
- `mcp__...__sharepoint_folder_search` — browse SharePoint folder contents
- `mcp__...__chat_message_search` — search Teams chat messages
- `mcp__...__read_resource` — read full content of any resource by URI (emails, files, events, pages, transcripts)

**Typical use in this project:** Reading meeting notes, checking calendar for client availability, searching SharePoint for documents.

---

## 4. Google Drive MCP

**Internal ID in this session:** `914d5c8c-b519-414a-b078-a1748f72af84`

**Purpose:** Create, read, search, copy, and manage files in Google Drive (Docs, Sheets, Slides, folders).

**How to connect:** In Claude Code settings, add the Google Drive MCP server and authorize with your Google account (OAuth). Uses the Google Drive API.

**Key tools available:**
- `mcp__...__search_files` — search Drive files by name or content
- `mcp__...__read_file_content` — read a file's text content
- `mcp__...__create_file` — create a new file or upload content (supports Docs, Sheets, Slides, folders, plain text, CSV)
- `mcp__...__copy_file` — duplicate a file
- `mcp__...__download_file_content` — download file as bytes (base64)
- `mcp__...__get_file_metadata` — get file name, size, owner, modified date, mime type
- `mcp__...__get_file_permissions` — see who has access to a file
- `mcp__...__list_recent_files` — list recently modified files

**Typical use in this project:** Storing lead lists as Google Sheets, sharing reports with clients, reading uploaded data files.

---

## 5. Cal.com MCP (optional — add for booking features)

**Purpose:** Create and manage event types, bookings, and availability on Cal.com for client appointment scheduling.

**How to connect:** In Claude Code settings, add the Cal.com MCP server. Provide your **Cal.com API key** (cal.com → Settings → Developer → API Keys). 

**Key tools (once connected):**
- Create/update event types (e.g. "30-min Demo", "1-hour Strategy Call")
- List upcoming bookings
- Check availability
- Cancel or reschedule bookings

**Alternative (no MCP needed):** Embed the Cal.com booking widget in any HTML page with:
```html
<!-- Cal.com embed widget -->
<script type="text/javascript">
  (function (C, A, L) {
    let p = function (a, ar) { a.q.push(ar); };
    let d = C.document;
    C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; typeof namespace === "string" ? (cal.ns[namespace] = api) && p(api, ar) : p(cal, ar); return; } p(cal, ar); };
  })(window, "https://app.cal.com/embed/embed.js", "init");
  Cal("init", {origin:"https://app.cal.com"});
  Cal("ui", {"theme":"light","styles":{"branding":{"brandColor":"#000000"}},"hideEventTypeDetails":false});
</script>
<button data-cal-link="YOUR_CAL_USERNAME/demo" data-cal-config='{"layout":"month_view"}'>
  Book a Demo
</button>
```
Replace `YOUR_CAL_USERNAME/demo` with your Cal.com username and event slug.

---

## Quick-start prompt for a new Claude agent

Paste the following into a new Claude Code session to get it oriented:

```
I'm working on a project that uses these MCP servers:
1. GitHub MCP — for repo aaegea123/agent_projects02 (or a new repo)
2. Gmail MCP — for email drafts and lead follow-up labeling  
3. Google Drive MCP — for storing processed data as Sheets
4. Microsoft 365 MCP — for calendar/SharePoint access
5. Cal.com MCP — for managing booking event types (needs API key)

Please check which of these are connected by running a ToolSearch for each, 
then tell me which are available and which I need to reconnect.
```
