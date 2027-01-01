# Note de synthèse DevSecOps — Portail RH d'Orvane Mobilité

**Auteur :** Consultant DevSecOps (Projet certifiant RNCP Bloc 1)  
**Cible auditée :** Portail RH « Orvane Avantages » (fork local d'OWASP NodeGoat, Node.js / MongoDB)  
**Dépôt GitHub :** `https://github.com/Svmybe/NodeGoat`  
**Date :** Janvier 2027  

---

## Volet A — Modéliser l'architecture métier (C1.1)

### 1. Cartographie du SI d'Orvane Mobilité
Orvane Mobilité (180 salariés) exploite 5 applications exposées sur Internet, gérées chacune par 4 développeurs, avec 2 administrateurs système pour tout le SI et aucun profil sécurité dédié :
1. **Portail RH « Orvane Avantages »** (Node.js, MongoDB) : salariés & RH — données personnelles et salariales (périmètre audité en profondeur).
2. **Boutique en ligne** : clients — comptes, commandes, paiements.
3. **Plateforme du véhicule connecté (API)** : clients, véhicules — localisation et état des véhicules.
4. **API de l'application mobile conducteur** : clients — comptes conducteurs.
5. **Extranet historique des garages partenaires** (PHP) : garages — rendez-vous, factures (n'évolue presque plus).

### 2. Processus métier & Architecture du portail RH
* **Parcours principaux** : authentification salarié/admin, consultation et mise à jour du profil, gestion des contributions et allocations épargne, mémos RH.
* **Architecture & flux** : navigateur client → conteneur `web` (Express.js sur le port 4000) → conteneur `mongo` (MongoDB sur le port 27017, réseau Docker interne).
* **Frontières de confiance** :
  * Externe → `web` (toutes les entrées utilisateur HTTP sont non fiables).
  * `web` → `mongo` (requêtes base de données sans authentification MongoDB par défaut).
  * Forge GitHub → Pipeline CI/CD (artifacts, image Docker).

### 3. Veille technologique justifiant nos choix
1. **Changement de licence des règles Semgrep (décembre 2024)** : restriction d'usage commercial des règles officielles, justifiant l'écriture et le test (`ruleid`/`ok`) de **règles maison** versionnées dans notre dépôt (`semgrep/regles-maison.yml`).
2. **Attaque de la chaîne d'approvisionnement Trivy (mars 2026)** / risques liés à la *supply chain* (cas d'école Log4Shell) : justifie l'épinglage des versions dans le pipeline, la génération systématique d'un **SBOM CycloneDX**, et l'ajout d'un délai de stabilité (`minimumReleaseAge: "3 days"`) dans `renovate.json`.

---

## Volet B — Auditer : technique, organisation, coûts (C1.2)

### 1. Tableau des 8 constats qualifiés

| # | Constat | Emplacement | Risque & Gravité (Impact / Facilité) | OWASP Top 10 2025 / CWE | Piste de correction | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Image de base en fin de vie (`node:12-alpine`)** *(chaîne d'appro / conteneur)* | `Dockerfile` | **CRITIQUE** (Fort / Facile) — nombreuses CVE OS & runtime non corrigées | A06 / A03 — CWE-1104 | Passer à `node:20-alpine` (LTS maintenue) | **Corrigé (`9e327e8`)** |
| 2 | **Secrets codés en dur (`cookieSecret`, `cryptoKey`)** *(chaîne d'appro / code)* | `config/env/all.js` | **HAUTE** (Fort / Facile) — falsification de session & déchiffrement | A02 — CWE-798 | Externaliser vers `process.env` | **Corrigé (`9e327e8`)** |
| 3 | **En-tête `X-Powered-By: Express` exposé** | `server.js` | **MOYENNE** (Faible / Facile) — divulgation de la stack serveur | A05 — CWE-200 | `app.disable("x-powered-by")` | **Corrigé (`9e327e8`)** |
| 4 | **MongoDB sans authentification activée** | Logs `docker compose` (`mongo-1`) | **HAUTE** (Fort / Moyen) — lecture/écriture libre en base | A01 / A05 — CWE-306 | Activer l'auth MongoDB + compte dédié | Planifié (0-3 mois) |
| 5 | **Utilisation potentielle d'`eval()` sur des entrées** | Code applicatif (règle Semgrep maison) | **HAUTE** (Fort / Moyen) — injection de code côté serveur (RCE) | A03 — CWE-94 | Supprimer `eval()`, valider/parser strictement | Détecté par Semgrep |
| 6 | **Comptes de démo & mots de passe en clair dans les logs** | `server.js` / init DB | **HAUTE** (Fort / Facile) — fuite d'identifiants (`Admin_123`, etc.) | A07 / A09 — CWE-532 | Ne jamais journaliser de mots de passe ni de clés | Planifié (0-3 mois) |
| 7 | **Clé `zapApiKey` exposée dans la configuration par défaut** | `config/env/development.js` | **MOYENNE** (Moyen / Facile) — compromission de l'outil de scan | A02 — CWE-798 | Retirer la clé statique du dépôt | Détecté / Gitleaks |
| 8 | **Absence de politique de mise à jour des dépendances** | `package.json` | **MOYENNE** (Moyen / Moyen) — dérive et dette de CVE | A06 — CWE-1104 | Configurer `renovate.json` | **En place** |

### 2. Preuves par l'exécution
* Démarrage local sur VM Ubuntu (`docker compose up --build`) : les logs confirment `Access control is not enabled for the database`, l'utilisation de `node:12-alpine`, et l'affichage en clair de `cookieSecret`, `cryptoKey` et `zapApiKey`.
* Exécution du pipeline GitHub Actions : run **#4** (`5125d1d`) avant corrections, run **#5** (`9e327e8`) après corrections, avec artefacts téléchargeables (Gitleaks, Semgrep SARIF/JSON, SBOM CycloneDX, Trivy image, ZAP HTML/JSON).

### 3. Comparaison manuel vs outillé
* **Audit manuel** : ~3 à 4 h — indispensable pour comprendre la logique métier, les logs de démarrage et l'architecture (ex. absence d'authentification MongoDB).
* **Audit outillé (CI/CD)** : ~2 min 34 s par run — exhaustif sur les CVE (`Trivy`), l'historique Git (`Gitleaks`), les patterns de code (`Semgrep`) et les en-têtes HTTP (`ZAP`), mais génère du bruit/faux positifs sur les fichiers de test (ex. `semgrep/test-regles.js` exclu proprement via `.gitleaks.toml`).

### 4. Organisation et coûts
* **Acteurs** : 4 devs (écriture + revue de PR), 2 admins sys (infrastructure, CI/CD, validation des exceptions critiques).
* **Coût d'un audit manuel répété** : ~1 jour-homme / MEP × 52 semaines → intenable sans automatisation.
* **Options outillage** : GitHub Actions + outils open source (**Gitleaks**, **Trivy**, **ZAP**, **Semgrep CE**) = 0 € de licence logicielle (temps d'ingénierie uniquement) ; **Renovate** (SaaS gratuit pour dépôts ou auto-hébergé en phase ultérieure).

---

## Volet C — Bonnes pratiques et normes (C1.3)

Les 7 contrôles du socle sont intégrés dans `.github/workflows/devsecops.yml` :
* **Gitleaks** : historique complet (`fetch-depth: 0`), rapport JSON en artifact, allowlist justifiée et datée dans `.gitleaks.toml`.
* **Semgrep** : image officielle `semgrep/semgrep`, tests unitaires (`semgrep scan --test semgrep/`) sur 2 règles maison (`nodegoat-no-eval`, `nodegoat-hardcoded-secret`), export SARIF et JSON.
* **Trivy `fs`** : scan des dépendances + génération du **SBOM CycloneDX** (`sbom-cyclonedx.json`).
* **Trivy `config` & `image`** : scan du `Dockerfile`, build de l'image Docker puis scan de l'image construite.
* **Renovate** : `renovate.json` avec 3 règles (`npm` minor/patch groupés, `major` isolées, `dockerfile`/`docker-compose`) + `minimumReleaseAge: "3 days"`.
* **OWASP ZAP** : scan `baseline` contre l'instance locale lancée dans le runner CI, rapports HTML et JSON en artifact.
* **Gouvernance** : branche `master` protégée sur GitHub (PR obligatoire, force push bloqué, 5 status checks requis).

Référentiels mobilisés : **OWASP Top 10 2025**, **CWE**, **CVSS**, **SBOM CycloneDX**, **SARIF**, principe de **moindre privilège** (`USER node`).

---

## Volet D — Schéma directeur 12 mois (C1.4)

### 1. Plan à 3 horizons
* **0 – 3 mois (Sécuriser l'existant)** : correction des failles critiques du portail RH, déploiement du pipeline CI/CD (mode audit puis bloquant) sur les 3 applis les plus exposées (Portail RH, Boutique en ligne, API véhicule connecté).
* **3 – 6 mois (Durcir & industrialiser)** : gestion centralisée des secrets (coffre-fort type Vault / Secrets Manager), activation de Renovate sur tout le SI, sensibilisation/formation des développeurs, traitement de la dette technique.
* **6 – 12 mois (Gouverner à l'échelle)** : *Policy as Code* (OPA/Conftest), couverture des 5 applications, décision sur l'**extranet historique des garages (PHP)** : isolation réseau/WAF puis planification de son remplacement.

### 2. Indicateurs de pilotage (KPI)
1. Nombre de vulnérabilités `HIGH` et `CRITICAL` ouvertes par application.
2. Délai moyen de correction comparé à la politique (cible : **7 jours** pour `HIGH`, **30 jours** pour `MEDIUM`).
3. Pourcentage d'applications couvertes par la chaîne CI/CD (cible : 100 % à 12 mois).
4. Taux de faux positifs remontés et traités par mois.

### 3. Plan de réponse à incident
Voir l'annexe dédiée : `docs/plan-reponse-incident.md`.
