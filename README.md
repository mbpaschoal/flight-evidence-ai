# Flight Evidence AI · DEMO-01 1.3.0

If the July 1 cancellation ends up in the June 30 case file, the record of a 71-minute delay is lost. In this browser simulation, a legal analyst checks two tickets for flight SIM 4120, recovers the queue after a feed outage, and hands each match to a lawyer for review.

[Open the simulation](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-3/) · [Português](README.pt-BR.md) · [Case and video](demo/CASE.md)

## Try the insurer scenario

1. Select **Open insurer queue**. As **Analyst**, pause the feed and process the queue. Both cases stay on hold. Restore the feed and process the same two IDs.
2. On case 1, check ticket T-801. The flight leaves Rio Branco on June 30 at 23:00 local time, which is July 1 at 04:00 UTC. Select June 30 as the local departure date, cite the ticket, and correct the match.
3. As **Lawyer**, confirm each match. Reference 11 supports the delay claim. Reference 12 confirms the cancellation for case 2. The cause of either disruption remains undetermined. Weather is contextual evidence, and a record’s observation time does not prove when it became available.
4. In the flight queue, compare retrospective weather with observations at or before the scheduled times. Read each UTC observation time and its distance from the flight. A previous observation more than 60 and up to 120 minutes away is shown as extra context when the standard window has no match. It does not fill the original gap. Then open **Impact**, try the **Optimistic** preset and decide whether to expand, adjust or stop the exercise. Download the JSON summary of both claims and the session history before you reset.

The exercise runs in the browser without an account or installation. The feed, tickets, roles and financial projections are fictional. Confirming a match records the review of the flight evidence. It leaves the cause and any entitlement open.

[Operations guide, architecture and local setup](demo/README.md#english) · [Queue on a phone](demo/queue-en-390.png) · [Release notes](CHANGELOG.md) · [Credits and licenses](CREDITS.md)

## Project decisions

Maria Beatriz Paschoal approved the Onda design system and required human review of matches and a clear limit on causal conclusions. Codex implemented the simulation, wrote the documentation and ran the tests.

## Earlier editions

- [DEMO-01 1.2.0](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-2/) · [Code and documentation](https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01-v1-2)
- [DEMO-01 1.1.0](https://mbpaschoal.github.io/flight-evidence-ai/demo-01-v1-1/) · [Code and documentation](https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01-v1-1)
- [DEMO-01 1.0.0](https://mbpaschoal.github.io/flight-evidence-ai/demo-01/) · [Code and documentation](https://github.com/mbpaschoal/flight-evidence-ai/tree/demo-01)
- [Historical flight archive 2.1](https://mbpaschoal.github.io/flight-evidence-ai/) · [Data, methodology and FastAPI setup](https://github.com/mbpaschoal/flight-evidence-ai/tree/main)
