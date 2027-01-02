# Hinweise für Beiträge (auch für KI-Agenten)

## Code-Stil

- **Jede Klasse in eine eigene Datei.** Jede Klasse und jeder eigene Typ (auch `record`, `struct`, `enum`, `interface`)
  bekommt eine eigene Quelldatei mit passendem Namen; keine Sammeldateien mit mehreren Typen.

## Proposals

- **Proposals sind immer auf Englisch.**
- Geplante Sprachfeatures liegen in einem thematischen Unterordner von `planned/` (z. B. `planned/mixins/`), mit `Status: Draft`. Beim Verschieben bleibt die thematische Gruppierung erhalten.
- Solange an einem Feature gearbeitet wird, bleibt sein Proposal in `planned/` und erhält `Status: In Progress`. So sieht man, dass jemand daran arbeitet. Wird die Arbeit eingestellt, geht der Status zurück auf `Draft`.
- Sobald ein Feature vollständig implementiert ist, wandert sein Proposal aus `planned/` in den Ordner der
  entsprechenden Sprachversion (zum Beispiel `1.0/`) - oder in den ordner "experimental" und erhält `Status: Accepted`.
- Ein Proposal in einem Versionsordner (zum Beispiel `1.0/`), dessen Feature vollständig implementiert ist, erhält
  `Status: Implemented`. `Accepted` bleibt für Features, die beschlossen, aber noch nicht vollständig umgesetzt sind,
  und für Features im Ordner "experimental".
- Wird ein Feature abgelehnt, bleibt sein Proposal in `planned/`, bekommt `Status: Rejected` und einen Abschnitt
  `## Decision` mit Datum und Begründung. Das Feature wird zusätzlich aus der ROADMAP entfernt.
