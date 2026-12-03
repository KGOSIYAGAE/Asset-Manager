const msal = require("@azure/msal-node");
const fs = require("fs");
const path = require("path");
require("isomorphic-fetch");
const { Client } = require("@microsoft/microsoft-graph-client");
const { getConfig } = require("../Controllers/azureGraphController");
require("dotenv").config();

async function getToken() {
  const configData = await getConfig();

  const msalConfig = {
    auth: {
      clientId: configData.config[0].client_id,
      authority: `https://login.microsoftonline.com/${configData.config[0].tenant_id}`,
      clientSecret: configData.ds,
    },
  };

  const cca = new msal.ConfidentialClientApplication(msalConfig);

  const results = await cca.acquireTokenByClientCredential({
    scopes: [configData.config[0].scopes],
  });

  return { token: results.accessToken, senderEmail: configData.config[0].sender_email };
}

const sendEmail = async (mailOptions) => {
  try {
    const data = await getToken();

    const client = Client.init({
      authProvider: (done) => done(null, data.token),
    });

    const graphMailPayload = {
      message: {
        subject: mailOptions.subject,

        body: {
          contentType: "HTML",
          content: mailOptions.html,
        },

        toRecipients: mailOptions.to.map((email) => ({
          emailAddress: {
            address: email,
          },
        })),

        attachments: [],
      },

      saveToSentItems: true,
    };

    // Process attachments
    if (mailOptions.attachments?.length > 0) {
      for (const attach of mailOptions.attachments) {
        let fileBuffer;

        // -----------------------------------------
        // Attachment supplied as a Buffer
        // -----------------------------------------
        if (attach.content) {
          fileBuffer = Buffer.isBuffer(attach.content) ? attach.content : Buffer.from(attach.content);
        }

        // -----------------------------------------
        // Attachment supplied as a file path
        // -----------------------------------------
        else if (attach.path) {
          if (!fs.existsSync(attach.path)) {
            console.error(`Attachment not found: ${attach.path}`);
            continue;
          }

          fileBuffer = fs.readFileSync(attach.path);
        }

        // -----------------------------------------
        // Skip invalid attachment
        // -----------------------------------------
        else {
          console.error(`No content or path for attachment: ${attach.filename}`);
          continue;
        }

        const contentType = attach.contentType || "application/octet-stream";

        const isInline = !!attach.cid;

        graphMailPayload.message.attachments.push({
          "@odata.type": "#microsoft.graph.fileAttachment",

          name: attach.filename,

          contentType: contentType,

          contentBytes: fileBuffer.toString("base64"),

          isInline: isInline,

          ...(attach.cid && {
            contentId: attach.cid,
          }),
        });

        console.log("Attachment added:", {
          filename: attach.filename,
          contentType: contentType,
          size: fileBuffer.length,
          isInline: isInline,
        });
      }
    }

    console.log("Total attachments:", graphMailPayload.message.attachments.length);

    await client.api(`/users/${data.senderEmail}/sendMail`).post(graphMailPayload);

    console.log("Email Sent!!");

    return true;
  } catch (error) {
    console.error("Graph API Error details:", error.response?.data || error);

    throw error;
  }
};

const getSharePointSiteInfo = async (req, res) => {
  try {
    //const { siteUrl } = req.query;

    const siteUrl = "https://solplaatjeuniversity.sharepoint.com/sites/Test109-Assignments";

    if (!siteUrl) {
      return res.status(400).json({ success: false, message: "SharePoint site URL is required" });
    }

    // Extract hostname and server-relative path
    const parsedUrl = new URL(siteUrl);

    const hostname = parsedUrl.hostname;
    const sitePath = parsedUrl.pathname.replace(/\/$/, "");

    const data = await getToken();

    const client = Client.init({
      authProvider: (done) => done(null, data.token),
    });

    const site = await client.api(`/sites/${hostname}:${sitePath}`).select("id,name,displayName,webUrl,description").get();

    // Fetch SharePoint site information
    //const site = await graphClient.api(`/sites/${hostname}:${sitePath}`).select("id,name,displayName,webUrl,description").get();

    return res.status(200).json({
      success: true,
      message: "SharePoint site information retrieved",
      site: {
        id: site.id,
        name: site.name,
        displayName: site.displayName,
        webUrl: site.webUrl,
        description: site.description,
      },
    });
  } catch (error) {
    console.error("SharePoint site lookup error:", error.response?.body || error.message);

    return res.status(500).json({ message: `Unable to retrieve SharePoint site information: ${error.message}` });
  }
};

module.exports = { sendEmail, getSharePointSiteInfo };

/*const msal = require("@azure/msal-node");
const fs = require("fs");
const path = require("path");
require("isomorphic-fetch");
const { Client } = require("@microsoft/microsoft-graph-client");
require("dotenv").config();

const msalConfig = {
  auth: {
    clientId: process.env.CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.TENANT_ID}`,
    clientSecret: process.env.CLIENT_SECRET,
  },
};

const cca = new msal.ConfidentialClientApplication(msalConfig);

async function getToken() {
  console.log(process.env.CLIENT_ID);

  const results = await cca.acquireTokenByClientCredential({
    scopes: ["https://graph.microsoft.com/.default"],
  });

  return results.accessToken;
}

const sendEmail = async (mailOptions) => {
  try {
    const token = await getToken();

    const client = Client.init({
      authProvider: (done) => done(null, token),
    });

    const graphMailPayload = {
      message: {
        subject: mailOptions.subject,

        body: {
          contentType: "HTML",
          content: mailOptions.html,
        },

        toRecipients: mailOptions.to.map((email) => ({
          emailAddress: {
            address: email,
          },
        })),

        attachments: [],
      },

      saveToSentItems: true,
    };

    // Process attachments
    if (mailOptions.attachments?.length > 0) {
      for (const attach of mailOptions.attachments) {
        let fileBuffer;

        // -----------------------------------------
        // Attachment supplied as a Buffer
        // -----------------------------------------
        if (attach.content) {
          fileBuffer = Buffer.isBuffer(attach.content) ? attach.content : Buffer.from(attach.content);
        }

        // -----------------------------------------
        // Attachment supplied as a file path
        // -----------------------------------------
        else if (attach.path) {
          if (!fs.existsSync(attach.path)) {
            console.error(`Attachment not found: ${attach.path}`);
            continue;
          }

          fileBuffer = fs.readFileSync(attach.path);
        }

        // -----------------------------------------
        // Skip invalid attachment
        // -----------------------------------------
        else {
          console.error(`No content or path for attachment: ${attach.filename}`);
          continue;
        }

        const contentType = attach.contentType || "application/octet-stream";

        const isInline = !!attach.cid;

        graphMailPayload.message.attachments.push({
          "@odata.type": "#microsoft.graph.fileAttachment",

          name: attach.filename,

          contentType: contentType,

          contentBytes: fileBuffer.toString("base64"),

          isInline: isInline,

          ...(attach.cid && {
            contentId: attach.cid,
          }),
        });

        console.log("Attachment added:", {
          filename: attach.filename,
          contentType: contentType,
          size: fileBuffer.length,
          isInline: isInline,
        });
      }
    }

    console.log("Total attachments:", graphMailPayload.message.attachments.length);

    await client.api("/users/ictasset.manager@spu.ac.za/sendMail").post(graphMailPayload);

    console.log("Email Sent!!");

    return true;
  } catch (error) {
    console.error("Graph API Error details:", error.response?.data || error);

    throw error;
  }
};

module.exports = { sendEmail };
 */
