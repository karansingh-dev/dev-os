import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { response } from "./utils/json-response.js";
import { envVar } from "./constants/env-var.js";
import { prisma } from "./lib/prisma.js";
import bcrypt from "bcryptjs";
import { generateSyllabus, getGeneralGoal } from "./ai/index.js";

const port = envVar.PORT || 3000;

const app: Application = express();

// allowing all origins
app.use(cors({ credentials: true, origin: "*" }));
app.use(bodyParser.json());

// global express router
const router = express.Router();

//health check route
router.get("/health", async (req: Request, res: Response) => {
  console.log("ip address:", req.ip);

  return response.okMessage(res, "Healthy");
});

//create user route
router.post("/user", async (req: Request, res: Response) => {
  try {
    // getting request body
    const { username, password } = req.body;

    const userExists = await prisma.user.findFirst({
      where: {
        username,
      },
    });

    if (userExists) {
      return response.error(res, "User already exists", 409);
    }

    // hashing passwords
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        username,
        password: hashPassword,
      },
    });

    return response.ok(res, newUser, "User created successfully", 200);
  } catch (error) {
    console.error("Create user api failed:", error);
  }
});

//onboarding api
router.put("/onboarding", async (req: Request, res: Response) => {
  const { username } = req.body;

  await prisma.user.update({
    where: {
      username,
    },
    data: {
      isOnBoarded: true,
    },
  });

  return response.okMessage(res, "User onboarded successfully", 200);
});

// router.get("/test-ai", async (req: Request, res: Response) => {
//   const { userMessage } = req.body;

//   const data = await getGeneralGoal(userMessage);
//   const syllabus = await generateSyllabus(data);

//   return res.json({ data, syllabus });
// });

//global route prefix
app.use("/api", router);

app.listen(port, (error: Error | undefined) => {
  if (error) {
    console.error(`error starting the server: ${error}`);
    return;
  }
  console.log(`server started on port: ${port}`);
});
