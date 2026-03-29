import express, { type Application } from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { envVar } from "./constants/env-var.js";

import authRoutes from "./routes/auth.js";
import journeyRoutes from "./routes/journey.js";
import taskRoutes from "./routes/task.js";
import notesRoutes from "./routes/notes.js";
import dashboardRoutes from "./routes/dashboard.js";
import portfolioRoutes from "./routes/portfolio.js";
import bookmarkRoutes from "./routes/bookmark.js";
import { response } from "./utils/json-response.js";

const port = envVar.PORT || 3000;

const app: Application = express();

app.use(
  cors({
    origin: true,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(bodyParser.json());

const router = express.Router();

router.get("/health", (_req, res) => {
  return response.okMessage(res, "Healthy");
});

router.use(authRoutes);
router.use(journeyRoutes);
router.use(taskRoutes);
router.use(notesRoutes);
router.use(dashboardRoutes);
router.use(portfolioRoutes);
router.use(bookmarkRoutes);

app.use("/api", router);

app.listen(port, (error: Error | undefined) => {
  if (error) {
    console.error(`Error starting server: ${error}`);
    return;
  }
  console.log(`Server started on port: ${port}`);
});
