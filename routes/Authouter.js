const { Router } = require("express");
const AuthController = require("../controllers/AuthController");
const AuthMid = require("../middlewares/AuthMid");
const { authorize } = require("../middlewares/authorize");

const AuthRouter = Router();

AuthRouter.post("/login", AuthController.signInUser);
AuthRouter.post("/register", AuthController.signUpUser);
AuthRouter.post("/registerEmployer", AuthController.registerEmployer);
AuthRouter.post("/verifyEmail", AuthController.verifyEmail);
AuthRouter.post(
  "/resendVerificationCode",
  AuthController.resendVerificationCode
);
AuthRouter.post("/resetPassword", AuthController.resetPasswordUser);
AuthRouter.get("/isUserLoggedIn", AuthMid, AuthController.isUserLoggedIn);
AuthRouter.get("/refreshToken", AuthController.refreshToken);
AuthRouter.post("/forgotPassword", AuthController.sendResetPasswordEmail);
AuthRouter.get(
  "/verifyResetToken/:token",
  AuthController.verifyResetPasswordToken
);
AuthRouter.post("/resetPassword", AuthController.resetPasswordUser);
AuthRouter.put(`/deleteUser/:userId`, AuthMid, AuthController.deleteAccount);
AuthRouter.put("/:userId/deactivate", AuthMid, AuthController.deactivateUser);
AuthRouter.put(
  "/:userId/activate",
  AuthMid,
  authorize("admin"),
  AuthController.activateUser
);
AuthRouter.put("/update-profile", AuthMid, AuthController.updateProfile);

module.exports = AuthRouter;
