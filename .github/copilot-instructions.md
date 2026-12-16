# Hinweise für Beiträge (auch für KI-Agenten)

## Code-Stil

- **Jede Klasse in eine eigene Datei.** Jede Klasse und jeder eigene Typ (auch `record`, `struct`, `enum`, `interface`)
  bekommt eine eigene Quelldatei mit passendem Namen; keine Sammeldateien mit mehreren Typen.

## Proposals

- **Proposals sind immer auf Englisch.**
- Geplante Sprachfeatures liegen im Ordner `planned/`, mit `Status: Draft`.
- Sobald ein Feature vollständig implementiert ist, wandert sein Proposal aus `planned/` in den Ordner der
  entsprechenden Sprachversion (zum Beispiel `1.0/`) - oder in den ordner "experimental" und erhält `Status: Accepted`.
- Wird ein Feature abgelehnt, bleibt sein Proposal in `planned/`, bekommt `Status: Rejected` und einen Abschnitt
  `## Decision` mit Datum und Begründung. Das Feature wird zusätzlich aus der ROADMAP entfernt.
