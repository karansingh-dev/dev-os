import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { response } from "./utils/json-response.js";
import "dotenv/config";

const port = process.env.PORT || 3000;

const app: Application = express();

// allowing all origins
app.use(cors({ credentials: true, origin: "*" }));
app.use(bodyParser.json());

// global express router
const router = express.Router();

//health check route
router.get("/health", (req: Request, res: Response) => {
  console.log("ip address:", req.ip);

  return response.okMessage(res, "Healthy");
});

//global route prefix
app.use("/api", router);

app.listen(port, (error: Error | undefined) => {
  if (error) {
    console.error(`error starting the server: ${error}`);
    return;
  }
  console.log(`server started on port: ${port}`);
});
