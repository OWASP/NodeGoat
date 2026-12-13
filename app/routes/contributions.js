const ContributionsDAO = require("../data/contributions-dao").ContributionsDAO;
const {
    environmentalScripts
} = require("../../config/config");

/* The ContributionsHandler must be constructed with a connected db */
function ContributionsHandler(db) {
    "use strict";

    const contributionsDAO = new ContributionsDAO(db);

    this.displayContributions = (req, res, next) => {
        const {
            userId
        } = req.session;

        contributionsDAO.getByUserId(userId, (error, contrib) => {
            if (error) return next(error);

            contrib.userId = userId; //set for nav menu items
            return res.render("contributions", {
                ...contrib,
                environmentalScripts
            });
        });
    };

    this.handleContributionsUpdate = (req, res, next) => {

        // Safely parse contribution percentages without evaluating code.
        const parsePercentage = (value) => {
        if (typeof value !== "string") {
            return NaN;
        }

        const normalized = value.trim();

        // Accept ordinary decimal numbers only.
        if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
            return NaN;
        }

        return Number(normalized);
        };

        const preTax = parsePercentage(req.body.preTax);
        const afterTax = parsePercentage(req.body.afterTax);
        const roth = parsePercentage(req.body.roth);

        const {
            userId
        } = req.session;

        //validate contributions
        const validations = [
    !Number.isFinite(preTax),
    !Number.isFinite(afterTax),
    !Number.isFinite(roth),
    preTax < 0,
    afterTax < 0,
    roth < 0
];
        const isInvalid = validations.some(validation => validation);
        if (isInvalid) {
            return res.render("contributions", {
                updateError: "Invalid contribution percentages",
                userId,
                environmentalScripts
            });
        }
        // Prevent more than 30% contributions
        if (preTax + afterTax + roth > 30) {
            return res.render("contributions", {
                updateError: "Contribution percentages cannot exceed 30 %",
                userId,
                environmentalScripts
            });
        }

        contributionsDAO.update(userId, preTax, afterTax, roth, (err, contributions) => {

            if (err) return next(err);

            contributions.updateSuccess = true;
            return res.render("contributions", {
                ...contributions,
                environmentalScripts
            });
        });

    };

}

module.exports = ContributionsHandler;
