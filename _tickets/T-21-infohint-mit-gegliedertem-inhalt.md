# T-21 · UxInfoHint mit gegliedertem Inhalt

| Repo | Status | Time-box | Scope | GH-Issue |
|---|---|---|---|---|
| ux-foundation (Deliverable) + StockPortfolio (Konsument) | ready | — | `UxInfoHint` | — |

**Löst:** `UxInfoHint` zeigt nur einen einzigen Text (`text`-Prop, gerendert
als `{{ text }}`). Zeilenumbrüche fallen weg, Listen oder Hervorhebungen sind
nicht möglich. Eine Erklärung mit mehreren gleichrangigen Wegen wird dadurch
zu einem schwer überfliegbaren Satzblock.

**Anlass aus StockPortfolio** (T-91, Mike, 2026-10-03): Das Fragezeichen am
Einrichtungscode erklärt, wo der Code steht — unter Unraid in der Log-Ansicht
des Containers, mit Docker über `docker logs`. Mike wünscht dafür eine kurze
Liste:

> Den Code findest du im Log von StockPortfolio in der Zeile „StockPortfolio setup code: …“.
> - **Unraid:** Reiter „Docker“, auf das StockPortfolio-Symbol klicken, „Logs“ wählen.
> - **Docker:** `docker logs <Containername>`, zum Beispiel `docker logs stockportfolio`.
>
> Solange es kein Admin-Konto gibt, entsteht bei jedem Neustart ein neuer Code. …

Bis dahin steht der Text in StockPortfolio als Fließtext.

**Auswirkung beim Konsumenten:** Wer den Hinweis liest, sucht den einen für
ihn passenden Weg. Im Fließtext muss er den ganzen Absatz lesen.

Über die Lösung (Slot, Absätze, Listenformat, Zugänglichkeit des
`aria-label`, das heute den ganzen `text` enthält) entscheidet das Fundament.

---

## Verify

| # | Where | Look for | AI | Human |
|---|---|---|:--:|---|
| 1 | — | vom Fundament festzulegen | ➖ | |

## Side-Effects

Betrifft jede App, die `UxInfoHint` nutzt; der bisherige `text`-Weg sollte
weiter funktionieren.
