// import express from "express";
// import multer from "multer";
// import { createEndUser,endUserLogin,setEndUserPassword,getEndUsers, bulkRegisterEndUsers,resetEndUserPassword } from "../controllers/endUserController.js";

// const router = express.Router();
// const upload = multer({ storage: multer.memoryStorage() });



// router.post("/register", createEndUser);
// router.post("/register-bulk",upload.single("file"),bulkRegisterEndUsers);
// router.post("/login", endUserLogin);
// router.post("/set-password", setEndUserPassword);
// router.get("/my", getEndUsers);
// router.post("/reset-password", resetEndUserPassword);


// export default router;



import express from "express";
import multer from "multer";
import { createEndUser,endUserLogin,setEndUserPassword,getEndUsers, bulkRegisterEndUsers,resetEndUserPassword,updateEndUser,deleteEndUserByEndUserId} from "../controllers/endUserController.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });



router.post("/register", createEndUser);
router.post("/register-bulk",upload.single("file"),bulkRegisterEndUsers);
router.post("/login", endUserLogin);
router.post("/set-password", setEndUserPassword);
router.get("/my", getEndUsers);
router.post("/reset-password", resetEndUserPassword);
router.put("/edit/:endUserId", updateEndUser);
router.delete("/delete/:endUserId", deleteEndUserByEndUserId);






export default router;
