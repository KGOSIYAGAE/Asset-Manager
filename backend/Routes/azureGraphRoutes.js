const express = require("express");
const router = express.Router();
const { createAzureGraphConfig, getAzureGraphConfig, updateAzureGraphConfig } = require("../Controllers/azureGraphController");
const requireAuth = require("../middleware/requireAuth");
const { getSharePointSiteInfo } = require("../util/azureGraphConnection");

router.use(requireAuth);

//create config
router.post("/create-config", createAzureGraphConfig);

//get config
router.get("/config", getAzureGraphConfig);

//update config
router.put("/update-config/:config_id", updateAzureGraphConfig);

//update config
//router.get("/site-info", getSharePointSiteInfo);

module.exports = router;
