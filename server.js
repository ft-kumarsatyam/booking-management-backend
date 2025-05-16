import express from "express";
import cookieParser from "cookie-parser";
import requestLanguage from "express-request-language";
import i18n from "./i18n.js";

const app = express();

app.use(cookieParser());
app.use(requestLanguage({
  languages: ["en", "hi", "sa"], // Supported languages
  cookie: { name: "lang", options: { maxAge: 900000 } }
}));

app.use(i18n.init);

// Route to change language
app.get("/set-language/:lang", (req, res) => {
  res.cookie("lang", req.params.lang);
  res.send(`Language set to ${req.params.lang}`);
});

// Routes with translations
app.get("/", (req, res) => {
  res.send(req.__("welcome")); // Translated message
});

app.get("/greet", (req, res) => {
  res.send(req.__("hello", { name: "Amit" })); // Translated greeting
});

// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
