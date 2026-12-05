# Forward exactly two original Casetta reports

## Verified, read-only
The connected mailbox is `natale@crimonza.org`; Gmail has granted read and send permissions. Both originals have the SENT label and were sent on December 5, 2026 at approximately 19:00 Europe/Rome:

| Original subject | Gmail provider ID |
|---|---|
| CRI Monza · Casetta 2026-12-05 · Riepilogo Presidenza | `1a2475cf51222c69` |
| CRI Monza · Casetta 2026-12-05 · Riepilogo economico | `1a2475cefde80d39` |

No forwards have been sent. The current plan-mode restriction requires approval before sending, despite the explicit authorization in the request.

## One-time operation after approval
1. Retrieve these two exact originals in raw message format through the existing Gmail connection.
2. Forward each separately from the verified mailbox to **federico.rossi@crimonza.org only**, with no CC or BCC. Attach each untouched original as `.eml` to preserve its HTML, original headers and any attachments. No previews, sample data or invented report content.
3. Send exactly two forwards and report the original subjects, original Gmail IDs and Gmail IDs returned for the successful sends. If retrieval or sending fails, stop and report the precise blocker without retrying an uncertain send.

## Boundaries
No website/source edits, deployments, database changes, configuration/access changes, scheduled jobs, original-report resends or other recipients. No message bodies, report links or credentials in the final report.
