const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const compression = require("compression");

const app = express();
app.use(cors({ origin: "*" }));
app.use(morgan("combined"));
app.use(express.json({ strict: false }));
app.use(express.urlencoded({ extended: false }));
app.use(compression());

app.use("/api/health", (req, res) => res.sendStatus(200));
app.use("/api", require("./routes"));

app.use(require("./middlewares/errorHandler"));

module.exports = app;
