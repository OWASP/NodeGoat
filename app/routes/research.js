const {
    environmentalScripts
} = require("../../config/config");

const STOCK_QUOTE_BASE_URL = "https://finance.yahoo.com/quote/";
const STOCK_SYMBOL_PATTERN = /^[A-Za-z0-9.^_=-]{1,20}$/;

function ResearchHandler() {
    "use strict";

    this.displayResearch = (req, res) => {
        const symbol = req.query.symbol;

        if (symbol === undefined || symbol === "") {
            return res.render("research", {
                environmentalScripts
            });
        }

        if (
            typeof symbol !== "string" ||
            !STOCK_SYMBOL_PATTERN.test(symbol)
        ) {
            return res.status(400).send("Invalid stock symbol.");
        }

        // The destination is fixed and controlled by the application.
        const stockUrl =
            STOCK_QUOTE_BASE_URL + encodeURIComponent(symbol) + "/";

        return res.render("research", {
            environmentalScripts,
            stockSymbol: symbol,
            stockUrl
        });
    };
}

module.exports = ResearchHandler;
