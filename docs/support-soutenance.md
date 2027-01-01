# Support de soutenance — Sécuriser le portail RH d'Orvane Mobilité (15 min)

* **Slide 1 — Titre & Mission** (0:00–1:00) : Contexte Orvane (180 salariés, fuite d'une clé API, exigence client), mes 3 missions et hypothèses.
* **Slide 2 — Volet A : Cartographie du SI** (1:00–2:00) : Les 5 applications d'Orvane, exposition Internet, place du portail RH.
* **Slide 3 — Volet A : Architecture & Flux du portail RH** (2:00–3:00) : Docker (`web` / `mongo`), frontières de confiance, veille (Semgrep déc. 2024, Trivy mars 2026).
* **Slide 4 — Volet B : Méthodologie d'audit** (3:00–3:45) : Grille en 7 sections + 4 outils automatisés, vue d'ensemble des 8 constats.
* **Slide 5 — Volet B : 3 constats majeurs prouvés** (3:45–5:15) : (1) `node:12-alpine` fin de vie, (2) secrets codés en dur (`cookieSecret`/`cryptoKey`), (3) MongoDB sans authentification (preuve logs `docker compose`).
* **Slide 6 — Volet B : Manuel vs Outillé & Coûts** (5:15–6:30) : Temps passé, complémentarité, faux positifs, coûts outils open source vs licences.
* **Slide 7 — Volet C : Architecture du pipeline CI/CD** (6:30–7:30) : Schéma des 5 jobs GitHub Actions (`devsecops.yml`) + protection de la branche `master`.
* **Slide 8 — Volet C : Démonstration / Preuve pipeline** (7:30–9:30) : Capture du run **#4** au vert (2 min 34 s), artifacts téléchargeables (SBOM CycloneDX, SARIF, ZAP), tests Semgrep `ruleid`/`ok`.
* **Slide 9 — Volet C : Politique de seuils & Exceptions** (9:30–10:00) : Mode audit → bloquant, exceptions ciblées/datées (`.gitleaks.toml`, `.trivyignore`).
* **Slide 10 — Volet C : Avant / Après (3 corrections)** (10:00–10:30) : Commit `9e327e8` (`node:20-alpine`, `process.env`, `disable x-powered-by`).
* **Slide 11 — Volet D : Schéma directeur 12 mois** (10:30–11:45) : 3 horizons (0-3, 3-6, 6-12 mois), priorisation des 5 applis, sort de l'extranet PHP.
* **Slide 12 — Volet D : Ressources, coûts & KPI** (11:45–12:45) : Organisation (référents sécu), budget jours-homme, 4 indicateurs mesurables.
* **Slide 13 — Volet D : Plan de réponse à incident** (12:45–14:00) : Fuite de clé API (dans l'heure / journée / semaine) et prévention.
* **Slide 14 — Conclusion & Limites** (14:00–15:00) : Ce que le pipeline ne prouve pas (logique métier, zéro-day), et la suite.
