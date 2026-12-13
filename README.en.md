# Tree New Bee API Client (dsh-tree-new-bee-api-client)

A Postman-like HTTP API tester inside DSH. Build requests, save them in collections, manage environments, and inspect responses and logs — all in one panel. You can also import endpoints from a Swagger document in one click.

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
