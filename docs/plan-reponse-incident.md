# Plan de réponse à incident — Fuite d'une clé d'API d'Orvane

**Scénario :** Une clé d'API d'Orvane Mobilité apparaît dans un dépôt public (ex. GitHub).

## 1. Dans l'heure (Contenir)
* **Confirmation & périmètre** : Identifier la clé exposée (service cible, environnement prod/staging, droits associés, dépôt et commit concernés).
* **Révocation immédiate** : Révoquer et régénérer la clé auprès du fournisseur / service concerné sans attendre la fin de l'analyse.
* **Mise en sécurité** : Vérifier les journaux d'accès (logs API, adresses IP inhabituelles, pics d'appels) depuis la date du commit.
* **Alerte interne** : Prévenir le responsable SI (admin sys) et la direction.

## 2. Dans la journée (Éradiquer & Communiquer)
* **Nettoyage du dépôt** : Supprimer le secret de la branche et **réécrire l'historique Git** (`git filter-repo` ou BFG), puis contacter le support de la forge si le dépôt a été forké ou mis en cache.
* **Mise à jour des environnements** : Déployer la nouvelle clé via les **variables protégées / secrets de la forge** (ou coffre-fort de secrets), jamais dans le code.
* **Évaluation juridique & client** : Si des données personnelles (RH, clients) ont pu être consultées, évaluer avec le DPO / la direction l'obligation de notification **CNIL (72 h)** et l'information du client exigeant des preuves de sécurité.

## 3. Dans la semaine (Rétablir & Prévenir la récidive)
* **Post-mortem sans blâme** : Rédiger un compte rendu court (cause racine, délai de détection, actions correctives).
* **Contrôles préventifs** :
  * Activer le scan **Gitleaks** en pré-commit local et en **bloquant** sur la CI/CD (historique complet).
  * Activer la détection native de secrets de la forge (*Secret Scanning / Push Protection* sur GitHub).
  * Former les développeurs à l'usage des variables d'environnement et du coffre-fort de secrets.
