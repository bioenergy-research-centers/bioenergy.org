const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
require("dotenv").config( {path: ['.env','../.env'] } );
const datasetRoutes = require('./app/routes/dataset.routes');
const messageRoutes = require('./app/routes/message.routes');
const schemaRoutes = require('./app/routes/schema.routes');
const validateRoutes = require('./app/routes/validate.routes');

const app = express();

var corsOptions = {
  origin: [process.env.BIOENERGY_ORG_CLIENT_URI, process.env.BIOENERGY_ORG_MCP_URI, "https://api.bioenergy.org", "https://mcp.bioenergy.org", "https://bioenergy.org", "https://www.bioenergy.org"]
};

// Apply global middleware for all routes first
app.use(cors(corsOptions));

// Increase the content length limit (validation endpoint needs this).
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true }));

// force API endpoints to return errors in JSON.
app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  if (req.path.startsWith("/api/")) {
    return res.status(err.status || 500).json({
      error: err.message || "Internal server error",
      code: err.code || "INTERNAL_ERROR"
    });
  }

  return next(err);
});

// parse requests of content-type - application/json
app.use(bodyParser.json());

// parse requests of content-type - application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: true }));

// use sequelize
const db = require("./app/models");
const { assertNoPendingMigrations } = require("./app/db/migrator");

// register routes after global middleware
app.get("/", (req, res) => {
  // add link relation types for web services
  // https://datatracker.ietf.org/doc/html/rfc8631
  // https://datatracker.ietf.org/doc/html/rfc8288
  res.links({ "service-desc": "/openapi.json", "service-doc": "/api-docs/" });
  res.json({ message: "Welcome to bioenergy.org." });
});

// https://expressjs.com/en/guide/routing.html#express-router
app.use('/api/datasets', datasetRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/schema', schemaRoutes);
app.use('/api/validate', validateRoutes);

// Swagger setup

const options = {
  definition: {
    openapi: "3.1.0",
    info: {
      title: "Bioenergy.org API with Swagger",
      version: "0.1.0",
      description:
        "Available API actions are detailed below.",
      contact: {
        name: "Contact us with any questions or suggestions",
        url: "https://bioenergy.org/contact",
      },
    },
    servers: [
      {
        url: process.env.VITE_BIOENERGY_ORG_API_URI,
      },
    ],
  },
  apis: ["./app/routes/*.js"],
};

const specs = swaggerJsdoc(options);
// machine-readable API docs
app.get("/openapi.json", (req, res) => {
  res.json(specs);
});
// human-readable API docs
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(specs, { explorer: true })
);

// set port, listen for requests
const PORT = process.env.PORT || 8080;

// The schema is owned by api/migrations/, which the migrate service applies before this
// server starts (see docker-compose.yml). The server does not change the schema itself; it
// only refuses to start if a migration is still pending.
assertNoPendingMigrations(db.sequelize)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}.`);
    });
  })
  .catch((err) => {
    console.error("Database not ready; not starting server.", err);
    process.exit(1);
  });
