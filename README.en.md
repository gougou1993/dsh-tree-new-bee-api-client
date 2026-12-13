# Tree New Bee API Client (dsh-tree-new-bee-api-client)

A Postman-like HTTP API tester inside DSH. Build requests, save them in collections, manage environments, and inspect responses and logs — all in one panel. You can also import endpoints from a Swagger document in one click.

## Installation

### Option 1: Search & install in dsh-market (recommended)

If you already have the **dsh-market** plugin installed and configured, this is the easiest way:

1. Open DSH's **Plugins** page and go to **dsh-market** (the **Discover** tab).
2. Type the plugin name **Tree New Bee API Client** (or `dsh-tree-new-bee-api-client`) in the search box.
3. Find the matching card, click **Install**, and confirm the source shown in the dialog.
4. Once installed, open its entry from the left sidebar.

> If the Discover tab has no plugin index yet, add one first: **Plugins** page → **Experimental plugins** → turn on **Custom plugin index** → **Discover** tab (next to **Installed**) → **Add index source**, then enter:
> ```
> https://gougou1993.github.io/gougou1993-dsh-plugin-index-repo/index.json
> ```
> An index source belongs to the current profile. Only use URLs you trust; the confirmation dialog shows the version's source (npm package and registry).

### Option 2: Command line (CLI / source environment)

If you run DSH from the command line, install it as a bundle into a profile (pnpm does the work under the hood):

```sh
dsh plugin --profile desktop add @oakzhong/dsh-tree-new-bee-api-client
```

- Replace `desktop` with your profile name.
- For a specific version: `dsh plugin --profile desktop add @oakzhong/dsh-tree-new-bee-api-client@1.3.12`.
- Then start with `dsh --profile desktop`; uninstall with `dsh plugin --profile desktop remove @oakzhong/dsh-tree-new-bee-api-client`.

> Requires Node.js 24.22.3+ and DSH 0.2.x. The package declares `dsh.bundle`, so installation adds it to the profile's bundle list automatically.

## What you can do

- **Send requests**: pick a method, enter a URL, set Params / Headers / Body, hit Send and see the result.
- **All body types**: form-data, x-www-form-urlencoded, raw (Text / JSON / JavaScript / HTML / XML), and binary file uploads — as flexible as Postman.
- **Environments & variables**: define variables and reference them as `{{name}}` in URLs, params, headers and bodies; they're substituted when you send.
- **Collection tree**: save frequently used requests in nested folders; double-click to load one back, with move / rename / search to stay organized.
- **Inspect responses**: status code, duration and size at a glance; format JSON with one click, plus a response-headers tab.
- **History & logs**: every send is recorded and searchable by URL / method / status; the log keeps the full request and response (last 200) for troubleshooting.
- **Import / export**: back up collections or the whole workspace as JSON; bulk-import endpoints from Swagger 2.0 / OpenAPI 3.x docs (JSON or URL).
- **No external tools**: requests are sent by the DSH Host — just `http://` and `https://` URLs, nothing to install locally.

## Getting started

1. Open **Tree New Bee API Client** from the DSH left sidebar.
2. Pick a method (GET/POST/etc.) and enter a URL (e.g. `https://api.example.com/users`).
3. Fill in Params / Headers / Body as needed and click **Send**.
4. Check the status code, response body and duration below; save useful requests to the collection tree and double-click to reuse them.

## Building a request

- **Params**: key-value pairs appended to the URL query string.
- **Headers**: key-value pairs, with a library of common headers, multi-select bulk add, and custom header definitions (name, default value, description).
- **Body** (selecting a type sets the matching Content-Type automatically):
  - none — no body
  - form-data — key-value pairs, each row switchable between text and file
  - x-www-form-urlencoded — serialized as `k=v`
  - raw — text editor with Text / JSON / JavaScript / HTML / XML formatting
  - binary — a single binary file as the body

## Environments & variables

- Create environments and define variables (e.g. `baseUrl`), referenced anywhere as `{{baseUrl}}`.
- Variables are substituted at send time, so you can switch between local / staging / production without editing requests.

## Collections & history

- Requests are saved in a nested folder tree; double-click to load, with search and "Move to" for organizing.
- **History**: each send records URL, method, status and time; click an entry to reload it.
- **Logs**: the last 200 full request/response records; open details to see headers, body, response, with copy buttons on each section (file uploads record only the filename).

## Swagger / OpenAPI import

- Click **Import Swagger**, paste a Swagger 2.0 / OpenAPI 3.x JSON doc or enter a URL to fetch it.
- Endpoints are grouped by tag into requests (one per HTTP method); `{id}` path params become `:id`; query params and body examples are filled in automatically.
- Set a baseUrl (leave blank to use the doc's servers/host) and a target folder; re-importing the same doc replaces old content instead of piling up.


## Let AI do it

Just describe what you want in chat to send requests or inspect your collection and environments — or name the tool explicitly. Collections and environments live on the Host, shared with the panel.

| Say this | Under the hood |
| --- | --- |
| "GET https://api.example.com/users" | `tree_new_bee_request` |
| "Send the saved request called 'login'" | `tree_new_bee_send_saved` (applies the active environment's `{{variables}}`) |
| "List my saved requests" | `tree_new_bee_list_requests` |
| "Show my environments and variables" | `tree_new_bee_list_envs` |

Or type a slash command:

| Command | Purpose |
| --- | --- |
| `/tree request GET https://api.example.com/users` | Send a request (uses the active environment's variables) |

> Agent tools support any HTTP method (GET/POST/PUT/DELETE, etc.) and only `http://` / `https://` URLs. You are responsible for the target of write requests. If AI doesn't see these tools right after installation, start a new chat.
