// ruleid: nodegoat-no-eval
const userInput = "2 + 2";
eval(userInput);

// ok: nodegoat-no-eval
const safeResult = parseInt("42", 10);

// ruleid: nodegoat-hardcoded-secret
const badConfig = {
  cookieSecret: "super_secret_en_dur",
  port: 4000
};

// ok: nodegoat-hardcoded-secret
const goodConfig = {
  cookieSecret: process.env.COOKIE_SECRET,
  port: 4000
};
