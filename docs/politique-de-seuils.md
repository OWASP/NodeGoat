# Politique de seuils DevSecOps — Portail RH Orvane Mobilité

## 1. Principes directeurs
Conformément aux hypothèses d'Orvane Mobilité (4 développeurs par application, 2 administrateurs système, aucun profil sécurité dédié, mises en production hebdomadaires), les équipes refusent tout outil qui bloquerait leurs livraisons sans justification. La politique est donc **progressive** : mode **audit (alerte)** au démarrage, puis passage en mode **bloquant** sur les défauts critiques et avérés.

## 2. Matrice des seuils par contrôle et par branche

| Contrôle | Outil | Branche `feature/*` / PR | Branche `master` | Justification |
| :--- | :--- | :--- | :--- | :--- |
| **Secrets** | Gitleaks | **Bloquant** sur tout nouveau secret détecté | **Bloquant** (exit code 1) | Un secret exposé dans le dépôt est immédiatement exploitable (suite à l'incident d'API d'Orvane). |
| **SAST** | Semgrep | **Bloquant** sur `ERROR` (règles maison `nodegoat-no-eval` & `nodegoat-hardcoded-secret` testées) ; Alerte sur `WARNING` | **Bloquant** sur `ERROR` | Évite les faux positifs bloquants tout en stoppant les injections et secrets en dur. |
| **SCA** | Trivy `fs` | Alerte sur `HIGH`, **Bloquant** sur `CRITICAL` (en phase 2) | Alerte sur `HIGH`, **Bloquant** sur `CRITICAL` (avec SBOM CycloneDX archivé) | Permet aux 4 devs de traiter la dette sans geler les MEP hebdomadaires. |
| **Conteneur** | Trivy `config` & `image` | Alerte sur `HIGH`, **Bloquant** sur `CRITICAL` (`exit-code 0` en phase d'initialisation, `1` en phase bloquante) | **Bloquant** sur `CRITICAL` et image en fin de vie | L'image `node:12-alpine` a été remplacée par `node:20-alpine`. |
| **DAST** | OWASP ZAP Baseline | Non exécuté (ou informatif) | **Alerte** (rapport HTML/JSON en artifact) | Analyse dynamique de surface ; ne bloque pas les déploiements tant que les faux positifs ne sont pas triés. |
| **Mises à jour** | Renovate | PR groupées (lundi matin, `minimumReleaseAge: 3 days`) | Validation humaine requise (PR) | Évite le bruit et protège contre les paquets compromis fraîchement publiés. |

## 3. Gestion des exceptions
Toute exception (`.trivyignore`, `.gitleaks.toml`, `nosemgrep`) doit obligatoirement être :
1. **Ciblée** (un fichier, une règle ou une CVE précise, jamais globale).
2. **Justifiée** (risque résiduel expliqué).
3. **Datée** (date d'ajout et date de revue, maximum 3 mois).
