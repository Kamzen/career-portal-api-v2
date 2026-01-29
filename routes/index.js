const { Router } = require("express");
const AuthRouter = require("./Authouter");
const StudentRouter = require("./StudentRouter");
const ProgramRouter = require("./ProgramRouter");
const EmployerRouter = require("./EmployerRouter");
const ProgrammeWindowRouter = require("./ProgrammeWindowRouter");
const NotificationRouter = require("./NotificationRouter");
const DashboardRouter = require("./DashboardRouter");

const AppRouter = Router();

AppRouter.use("/auth", AuthRouter);
AppRouter.use("/student", StudentRouter);
AppRouter.use('/programme', ProgramRouter);
AppRouter.use('/employer', EmployerRouter);
AppRouter.use('/programme-window', ProgrammeWindowRouter);
AppRouter.use('/notifications', NotificationRouter);
AppRouter.use('/dashboard', DashboardRouter);

module.exports = AppRouter;
