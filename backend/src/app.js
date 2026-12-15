const express = require("express");
const cors = require("cors");
const healthRoutes = require("./routes/healthRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const betRoutes = require("./routes/betRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/protected", protectedRoutes);
// Must come after every route, so Express passes errors (like a malformed JSON body) to it.
app.use(errorHandler);
app.use("/api/bets", betRoutes);

app.use((err, req, res, next) => {
    if (err && err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: "invalid_request",
            message: "Request body must be valid JSON.",
        });
    }
    if (err && err.type === "entity.too.large") {
        return res.status(413).json({
            error: "payload_too_large",
            message: "Request body is too large.",
        });
    }
    return next(err);
});

module.exports = app;