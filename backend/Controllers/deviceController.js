const { query } = require("../util/pg_dbConnection");
const format = require("pg-format");
const { createNewLog } = require("./deviceTransactionsController");
const { sendApprovalEmail, sendApprovedEmail, sendRejectionEmail } = require("./notificationsController");
const { buildForm, emailForm, saveFormToStorage, assetsDepartmentEmailTemplate } = require("../util/formService");

//Check Previous device status
const checkDeviceStatus = async (id) => {
  try {
    if (!id) {
      return res.status(400).json({ message: "Device id not provided", error: true });
    }

    const getDeviceQuery = "SELECT * FROM devices WHERE id = $1";

    const { rows } = await query(getDeviceQuery, [id]);

    if (!rows) {
      return res.status(400).json({ message: "Device matching the id not found", error: true });
    }

    return rows[0].status;
  } catch (error) {
    return console.log(error);
  }
};

//Get all devices due for upgrade
const getDeviceDueUpgrade = async (req, res) => {
  try {
    // const GET_ALL_QUERY = `SELECT * FROM "deviceUserDetails" WHERE next_upgrade_date < CURRENT_DATE AND category = 'Laptop'`;

    /*const { rows } = await query(GET_ALL_QUERY);

    if (!rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }*/

    return res.status(200).json({ deviceList: [], message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Bulk create devices
const bulkCreateDevice = async (req, res) => {
  try {
    const { devices } = req.body;

    if (!Array.isArray(devices || devices.length === 0)) {
      return res.status(400).json({ message: "Invalid or empty device list", error: true });
    }

    const VALUES = devices.map((device) => [
      device.make,
      device.model,
      device.category,
      device.device_condition,
      device.status,
      device.assetTag,
      device.serial_no,
      device.device_type,
      device.spec,
      device.warranty_end_date,
      device.purchaseValue,
      device.currentValue,
      device.supplier_name,
      device.invoice_no,
      device.user_id,
      device.date_issued,
    ]);

    console.log(VALUES);

    const bulk_create_device_query = format(
      "INSERT INTO devices (make, model, category, device_condition, status, asset_tag, serial_no, device_type, specification, warranty_end_date, purchase_price, value_price, invoice_number, supplier_name, user_id, date_issued) VALUES %L",
      VALUES,
    );

    const { rowCount } = await query(bulk_create_device_query);

    if (rowCount <= 0) {
      return res.status(400).json({ message: "An error occured when adding devices", error: true });
    }

    //Create new log
    //createNewLog("Bulk create", req.user, id, `Device successfully created.`);

    return res.status(200).json({ rowCount, message: `${rowCount} devices successfully created.`, error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}` });
  }
};

//Delete device
/*const deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Device Id must be provided", error: true });
    }

    const find_device_query = "SELECT * FROM devices WHERE id = $1";
    const { rowCount } = await query(find_device_query, [id]);

    if (rowCount <= 0) {
      return res.status(400).json({ message: "Device matching Id not found", error: true });
    }

    const delete_device_query = "DELETE FROM devices WHERE id = $1";

    const { rows } = await query(delete_device_query, [id]);

    //Create new log
    createNewLog("Delete", req.user, id, `Device successfully deleted.`);

    return res.status(200).json({ message: "Device deleted successfully", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};*/

////////////////////////////////TETS///////////////////////////////////////////////////

//Create device
const createDevice = async (req, res) => {
  try {
    const {
      assetTag,
      //deviceMake_id,
      deviceModel_id,
      serial_no,
      spec,
      //deviceCategory_id,
      device_condition,
      status,
      warranty_end_date,
      supplier_name,
      invoice_no,
      device_type,
      purchaseValue,
      currentValue,
    } = req.body;

    //return res.status(400).json({ assetTag, make, model, serial_no, spec, category, device_condition, status, warranty_end_date, invoice_no, purchaseValue, currentValue });

    if (!assetTag) {
      return res.status(400).json({ message: "Asset Tag is required!" });
    }
    /*if (!deviceMake_id) {
      return res.status(400).json({ message: "Make is required!" });
    }*/
    if (!deviceModel_id) {
      return res.status(400).json({ message: "Model is required!" });
    }
    if (!serial_no) {
      return res.status(400).json({ message: "Serial number is required!" });
    }
    if (!spec) {
      return res.status(400).json({ message: "Specification is required!" });
    }
    /*if (!deviceCategory_id) {
      return res.status(400).json({ message: "Category is required!" });
    }*/
    if (!device_condition) {
      return res.status(400).json({ message: "Device condition is required!" });
    }
    if (!status) {
      return res.status(400).json({ message: "Device status is required!" });
    }
    if (!warranty_end_date) {
      return res.status(400).json({ message: "Warranty end date is required!" });
    }
    if (!supplier_name) {
      return res.status(400).json({ message: "Supplier name is required!" });
    }
    if (!invoice_no) {
      return res.status(400).json({ message: "Invoice id is required!" });
    }
    if (!device_type) {
      return res.status(400).json({ message: "Device type is required!" });
    }
    if (!purchaseValue) {
      return res.status(400).json({ message: "Purchase value is required!" });
    }
    if (!currentValue) {
      return res.status(400).json({ message: "Current value is required!" });
    }

    const create_device_query =
      "INSERT INTO devices(model_id, device_condition, status, asset_tag, serial_no, specification, warranty_end_date, purchase_price, value_price, supplier_name, invoice_number, device_type,operational_state,created_at,is_deleted) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'Normal', NOW(),FALSE);";
    const VALUES = [
      //deviceMake_id,
      deviceModel_id,
      //deviceCategory_id,
      device_condition,
      status,
      assetTag,
      serial_no,
      spec,
      warranty_end_date,
      purchaseValue,
      currentValue,
      supplier_name,
      invoice_no,
      device_type,
    ];

    const { rowCount } = await query(create_device_query, [...VALUES]);

    if (rowCount <= 0) {
      return res.status(400).json({ message: "An error occured when creating a device", error: true });
    }

    return res.status(200).json({ rowCount, message: "Successfully created", error: false });
  } catch (error) {
    console.log(error);
    if (error.code === "23505") {
      return res.status(400).json({ message: `Device already exist` });
    }
    return res.status(500).json({ message: `Internal server error: ${error}` });
  }
};

//Update device
const updateDevice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Device Id is required!", error: true });
    }

    const { assetTag, deviceModel_id, serial_no, device_condition, status, warranty_end_date, invoice_no, purchaseValue, currentValue } = req.body;

    if (!assetTag) {
      return res.status(400).json({ message: "Asset Tag is required!", error: true });
    }
    /* if (!deviceMake_id) {
      return res.status(400).json({ message: "Make is required!", error: true });
    }*/
    if (!deviceModel_id) {
      return res.status(400).json({ message: "Model is required!", error: true });
    }
    if (!serial_no) {
      return res.status(400).json({ message: "Serial number is required!", error: true });
    }
    /*if (!spec) {
      return res.status(400).json({ message: "Specification is required!", error: true });
    }*/
    /*if (!deviceCategory_id) {
      return res.status(400).json({ message: "Category is required!", error: true });
    }*/
    if (!device_condition) {
      return res.status(400).json({ message: "Device condition is required!", error: true });
    }
    if (!status) {
      return res.status(400).json({ message: "Device status is required!", error: true });
    }
    if (!warranty_end_date) {
      return res.status(400).json({ message: "Warranty end date is required!", error: true });
    }
    if (!invoice_no) {
      return res.status(400).json({ message: "Invoice number is required!", error: true });
    }
    if (!purchaseValue) {
      return res.status(400).json({ message: "Purchase value is required!", error: true });
    }
    if (!currentValue) {
      return res.status(400).json({ message: "Current value is required!", error: true });
    }

    const update_device_query =
      "UPDATE devices SET model_id=$1, device_condition=$2, status=$3, asset_tag=$4, serial_no=$5, warranty_end_date=$6, purchase_price=$7, value_price=$8, invoice_number=$9, updated_at=NOW() WHERE id =$10 ;";
    const VALUES = [deviceModel_id, device_condition, status, assetTag, serial_no, warranty_end_date, purchaseValue, currentValue, invoice_no];

    const { rowCount } = await query(update_device_query, [...VALUES, id]);

    if (rowCount <= 0) {
      return res.status(400).json({ message: "An error occured when updating the device", error: true });
    }

    return res.status(200).json({ rowCount, message: "Device successfully updated", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}` });
  }
};

//Get all devices that require approval
const getDeviceForApproval = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const offset = (page - 1) * limit;

    //Get total device that need approval
    const countQuery = `SELECT COUNT(*) AS total FROM "deviceUserDetails" WHERE status = 'Loan Approval required' OR status= 'Issue Approval required'`;

    //Get the pagated data
    const dataQuery = `SELECT * FROM "deviceUserDetails" WHERE status = 'Loan Approval required' OR status= 'Issue Approval required' LIMIT $1 OFFSET $2`;

    const countResponse = await query(countQuery);
    if (!countResponse.rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    const totalDevices = countResponse.rows[0].total;
    const totalPages = Math.ceil(totalDevices / limit);

    const { rows } = await query(dataQuery, [limit, offset]);

    if (!rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    return res.status(200).json({ deviceList: rows, totalPages: totalPages, message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Get all loaned devices
const getLoanedDevices = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const offset = (page - 1) * limit;

    //Get total device that need approval
    const countQuery = `SELECT COUNT(*) AS total FROM "deviceUserDetails" WHERE status = 'Loaned'`;

    //Get the pagated data
    const dataQuery = `SELECT * FROM "deviceUserDetails" WHERE status = 'Loaned' LIMIT $1 OFFSET $2`;

    const countResponse = await query(countQuery);
    if (!countResponse.rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    const totalDevices = countResponse.rows[0].total;
    const totalPages = Math.ceil(totalDevices / limit);

    const { rows } = await query(dataQuery, [limit, offset]);

    if (!rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    return res.status(200).json({ deviceList: rows, totalPages: totalPages, message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Get all loaned devices
const getDevicesDueReturn = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const offset = (page - 1) * limit;

    //Get total device that need approval
    const countQuery = `SELECT COUNT(*) AS total FROM "deviceUserDetails" WHERE status = 'Assigned' AND expected_return_date <= CURRENT_DATE`;

    //Get the pagated data
    const dataQuery = `SELECT * 
FROM "deviceUserDetails" 
WHERE status = 'Assigned' 
  AND expected_return_date::date <= CURRENT_DATE 
LIMIT $1 OFFSET $2;`;

    const countResponse = await query(countQuery);
    if (!countResponse.rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    const totalDevices = countResponse.rows[0].total;
    const totalPages = Math.ceil(totalDevices / limit);

    const { rows } = await query(dataQuery, [limit, offset]);

    if (!rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    return res.status(200).json({ deviceList: rows, totalPages: totalPages, message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Get devices stats
const getDevicesStats = async (req, res) => {
  try {
    //1. Overall summary counts
    const devicesOverallSummaryQuery = `SELECT
    COUNT(*) AS total_devices,
    COUNT(*) FILTER (WHERE is_deleted = false OR is_deleted IS NULL) AS active_devices,
    COUNT(*) FILTER (WHERE is_deleted = true) AS deleted_devices,
    COUNT(DISTINCT make) AS distinct_makes,
    COUNT(DISTINCT model) AS distinct_models,
    COUNT(DISTINCT category) AS distinct_categories
    FROM "deviceDetails" devices;`;

    //2. Devices grouped by make and model
    const devicesByMakeModelQuery = `SELECT
    make,
    model,
    COUNT(*) AS total_units
    FROM "deviceDetails" devices
    WHERE is_deleted = false OR is_deleted IS NULL
    GROUP BY make, model
    ORDER BY make, total_units DESC;`;

    //3. Devices by status (e.g. issued, available, etc.)
    const devicesByStatusQuery = `SELECT
            status,
            COUNT(*) AS total
            FROM "deviceDetails" devices
            WHERE is_deleted = false OR is_deleted IS NULL
            GROUP BY status
            ORDER BY total DESC;`;

    /* -- 4. Issued vs Available breakdown (adjust status values to match your actual data)
SELECT
    count(*) FILTER (WHERE status::text = 'Assigned'::text) AS assigned_devices,
    count(*) FILTER (WHERE status::text = 'Available'::text) AS available_devices,
    count(*) FILTER (WHERE status::text = 'Loaned'::text) AS loaned_devices,
    count(*) FILTER (WHERE status::text = 'Reserved for staff'::text) AS reserved_staff_devices,
    count(*) FILTER (WHERE status::text = 'Reserved for students'::text) AS reserved_students_devices,
	count(*) FILTER (WHERE status::text = 'Stolen'::text) AS stolen_devices,
    count(*) FILTER (WHERE status::text = 'Sold'::text) AS sold_devices,
    count(*) FILTER (WHERE status::text = 'Disposed'::text) AS disposed_devices,
    count(*) FILTER (WHERE status::text = 'Retired'::text) AS retired_devices,
    count(*) FILTER (WHERE status::text = 'Written Off'::text) AS writen_off_devices
FROM devices
WHERE is_deleted = false OR is_deleted IS NULL;
    */

    //5. Devices by category
    const devicesByCategoryQuery = `SELECT
    category,
    COUNT(*) AS total
    FROM "deviceDetails" devices
    WHERE is_deleted = false OR is_deleted IS NULL
    GROUP BY category
    ORDER BY total DESC;`;

    //6. Devices by condition (new, used, damaged, etc.)
    const devicesByConditionQuery = `SELECT
    device_condition,
    COUNT(*) AS total
    FROM "deviceDetails" devices
    WHERE is_deleted = false OR is_deleted IS NULL
    GROUP BY device_condition
    ORDER BY total DESC;`;

    //7. Devices by operational state
    const devicesByOperationalQuery = `SELECT
    operational_state,
    COUNT(*) AS total
    FROM "deviceDetails" devices
    WHERE is_deleted = false OR is_deleted IS NULL
    GROUP BY operational_state
    ORDER BY total DESC;`;

    //8. Cross-tab: make + status (how many of each make are issued vs available)
    const devicesMakeModelStatusCountQuery = `SELECT
    make,
    model,
    status,
    COUNT(*) AS total
    FROM "deviceDetails" devices
    WHERE is_deleted = false OR is_deleted IS NULL
    GROUP BY make,model, status
    ORDER BY make,model, status;`;

    //9. Devices with warranty expired (within the last 60 days) or expiring within the next 60 days
    const devicesWarrantyStatsQuery = `SELECT 
    make, 
    model, 
    asset_tag, 
    serial_no, 
    warranty_end_date,
    CASE 
    WHEN warranty_end_date < CURRENT_DATE THEN 'Expired'
    ELSE 'Expiring Soon'
    END AS warranty_status,
    CASE 
    WHEN warranty_end_date < CURRENT_DATE 
    THEN (CURRENT_DATE - warranty_end_date)   -- days past expiry
    ELSE (warranty_end_date - CURRENT_DATE)        -- days until expiry
    END AS days_diff,
    CASE 
    WHEN warranty_end_date < CURRENT_DATE 
    THEN (CURRENT_DATE - warranty_end_date) || ' days ago'
    ELSE (warranty_end_date - CURRENT_DATE) || ' days remaining'
    END AS days_diff_label
    FROM "deviceDetails" devices
    WHERE warranty_end_date BETWEEN CURRENT_DATE - INTERVAL '5 days' 
    AND CURRENT_DATE + INTERVAL '60 days'
    AND (is_deleted = false OR is_deleted IS NULL)
    ORDER BY warranty_end_date LIMIT 10;`;

    //10. Summary counts of issued/loaned devices by staff vs student
    const deviceAssignedLoanedByUserQuery = `SELECT
    COUNT(*) FILTER (WHERE status = 'Assigned' AND length(current_user_id::text) > 6) AS issued_to_students,
    COUNT(*) FILTER (WHERE status = 'Assigned' AND length(current_user_id::text) <= 6) AS issued_to_staff,
    COUNT(*) FILTER (WHERE status = 'Loaned' AND length(current_user_id::text) > 6) AS loaned_to_students,
    COUNT(*) FILTER (WHERE status = 'Loaned' AND length(current_user_id::text) <= 6) AS loaned_to_staff,
    COUNT(*) FILTER (WHERE current_user_id IS NULL AND status IN ('Assigned', 'Loaned')) AS assigned_but_no_user_id
    FROM "deviceDetails" devices
    WHERE (is_deleted = false OR is_deleted IS NULL);`;

    //11. Staff Members with ending contract (within the last 60 days) or expiring within the next 60 days

    const staffContractStatsQuery = `SELECT 
    name, 
    surname,  
    staff_no,
	post_name,
	department_name,
	 to_char(start_date::timestamp with time zone, 'DD Month YYYY'::text) AS start_date,
	  to_char(end_date::timestamp with time zone, 'DD Month YYYY'::text) AS end_date,
    CASE 
    WHEN end_date < CURRENT_DATE THEN 'Expired'
    ELSE 'Expiring Soon'
    END AS contract_status,
    CASE 
    WHEN end_date < CURRENT_DATE 
    THEN (CURRENT_DATE - end_date)   -- days past expiry
    ELSE (end_date - CURRENT_DATE)        -- days until expiry
    END AS days_diff,
    CASE 
    WHEN end_date < CURRENT_DATE 
    THEN (CURRENT_DATE - end_date) || ' days ago'
    ELSE (end_date - CURRENT_DATE) || ' days remaining'
    END AS days_diff_label
    FROM "StaffDetails" staff
    WHERE end_date BETWEEN CURRENT_DATE - INTERVAL '5 days' 
    AND CURRENT_DATE + INTERVAL '60 days'
    AND (is_deleted = false OR is_deleted IS NULL) ORDER BY days_diff ASC LIMIT 10;`;

    const [
      devicesOverallSummaryResponse,
      devicesByMakeModelResponse,
      devicesByStatusResponse,
      devicesByCategoryResponse,
      devicesByConditionResponse,
      devicesByOperationalResponse,
      devicesMakeModelStatusCountResponse,
      devicesWarrantyStatsResponse,
      deviceAssignedLoanedByUserResponse,
      staffContractStatsResponse,
    ] = await Promise.all([
      query(devicesOverallSummaryQuery),
      query(devicesByMakeModelQuery),
      query(devicesByStatusQuery),
      query(devicesByCategoryQuery),
      query(devicesByConditionQuery),
      query(devicesByOperationalQuery),
      query(devicesMakeModelStatusCountQuery),
      query(devicesWarrantyStatsQuery),
      query(deviceAssignedLoanedByUserQuery),
      query(staffContractStatsQuery),
    ]);

    return res.status(200).json({
      stats: {
        devicesOverallSummary: devicesOverallSummaryResponse.rows,
        devicesByMakeModel: devicesByMakeModelResponse.rows,
        devicesByStatus: devicesByStatusResponse.rows,
        devicesByCategory: devicesByCategoryResponse.rows,
        devicesByCondition: devicesByConditionResponse.rows,
        devicesByOperational: devicesByOperationalResponse.rows,
        devicesMakeModelStatusCount: devicesMakeModelStatusCountResponse.rows,
        devicesWarrantyStats: devicesWarrantyStatsResponse.rows,
        deviceAssignedLoanedByUser: deviceAssignedLoanedByUserResponse.rows,
        staffContractEnding: staffContractStatsResponse.rows,
      },
      message: "Success",
      error: false,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Get device by id
const getDevice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Device id not provided", error: true });
    }

    const getDeviceQuery = `SELECT * FROM "deviceDetails" WHERE id = $1`;

    const { rows } = await query(getDeviceQuery, [id]);

    if (!rows) {
      return res.status(400).json({ message: "Device matching the id not found", error: true });
    }

    return res.status(200).json({ deviceDetails: rows, message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Get all devices
const getAllDevices = async (req, res) => {
  try {
    const { userrole } = req.query;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const offset = (page - 1) * limit;

    if (!userrole) {
      return res.status(400).json({ message: "User role must be provided", error: true });
    }

    //Get total device that need approval
    const countQuery = `SELECT COUNT(*) AS total FROM "deviceUserDetails"`;

    //Get the pagated data
    const dataQuery = `SELECT * FROM "deviceDetails"
     WHERE device_type = 
      CASE 
        WHEN $1 = 'support_admin' THEN 'Support' 
        WHEN $1 = 'support_technician' THEN 'Support'
        WHEN $1 = 'networks_admin' THEN 'Network'
        WHEN $1 = 'networks_technician' THEN 'Network'
        WHEN $1 = 'av_admin' THEN 'Audio Visual'
        WHEN $1 = 'av_technician' THEN 'Ausio Visual'  
        ELSE device_type 
      END AND is_deleted = FALSE ORDER BY created_at DESC LIMIT $2 OFFSET $3 `;

    //Get device count
    const countResponse = await query(countQuery);
    if (!countResponse.rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    const totalDevices = countResponse.rows[0].total;
    const totalPages = Math.ceil(totalDevices / limit);

    const { rows } = await query(dataQuery, [userrole, limit, offset]);

    //const { rows } = await query(GET_ALL_QUERY, [userrole]);

    if (!rows) {
      return res.status(400).json({ message: "An error occured fetching devices", error: true });
    }

    return res.status(200).json({ deviceList: rows, totalPages: totalPages, message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Get all device details by id
const getDeviceDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Device id not provided", error: true });
    }

    const getDeviceQuery = `SELECT * FROM "deviceUserDetails" WHERE id = $1`;

    const { rows } = await query(getDeviceQuery, [id]);

    if (!rows) {
      return res.status(400).json({ message: "Device matching the id not found", error: true });
    }

    return res.status(200).json({ deviceDetails: rows, message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Get all device assigned to user by user_id
const getDevicesAssigned = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ message: "Device id not provided", error: true });
    }

    const getDeviceQuery = `SELECT * FROM "deviceUserDetails" WHERE current_user_id = $1`;

    const { rows } = await query(getDeviceQuery, [user_id]);

    if (!rows) {
      return res.status(400).json({ message: "Device matching the id not found", error: true });
    }

    return res.status(200).json({ deviceList: rows, message: "Success", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Assign Device
const assignDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const { issued_by, status, userId, userEndDate, user_type } = req.body;

    //const previousStatus = await checkDeviceStatus(id);

    if (!id) {
      return res.status(400).json({ message: "Device Id not provided.", error: true });
    }

    if (!status || !userId || !issued_by || !user_type) {
      return res.status(400).json({ message: "All fields must be provided.", error: true });
    }

    //////////////////////////////////////////////////////////////////////////////

    //Verify if device exist
    const verifyDevice = `SELECT * FROM "deviceDetails" WHERE id=$1;`;
    const { rows, rowCount } = await query(verifyDevice, [id]);

    if (rowCount === 0) {
      return res.status(400).json({ message: "Device not found", error: true });
    }

    //Verify if device is not assigned
    const device = rows[0];

    /*if (device.status !== "Available") {
      console.log(`Device cannot be issued. Current status is: ${device.status}`);
      return res.status(400).json({ message: `Device cannot be issued. Current status is: ${device.status}`, error: true });
    }*/

    //Create entry on the device transations table
    const createDeviceTransaction =
      "INSERT INTO device_transactions (device_serial_number, user_id, issued_by, status, expected_return_date,user_type, issue_date, action_type) VALUES ($1,$2,$3,$4,$5,$6,NOW(), 'Issue');";
    const { rowData } = await query(createDeviceTransaction, [device.serial_no, userId, issued_by, status, userEndDate, user_type]);

    //Update Laptop current status and user
    const updateDeviceCurrentState = "UPDATE devices SET status=$1, current_user_id=$2, updated_at=NOW() WHERE id=$3";
    const deviceState = await query(updateDeviceCurrentState, [status, userId, id]);

    if (deviceState.rowCount === 0) {
      return res.status(400).json({ message: "Device not updated", error: true });
    }

    const { message, error } = await sendApprovalEmail(issued_by, userId, device, userEndDate, "Issue", res);

    return res.status(200).json({ message: message, error: error });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Loan device
const loanDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const { issued_by, status, userId, expected_return_date, user_type } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Device Id not provided.", error: true });
    }

    if (!status || !userId || !issued_by || !expected_return_date || !user_type) {
      return res.status(400).json({ message: "All fields must be provided.", error: true });
    }

    //////////////////////////////////////////////////////////////////////////////
    //Verify if device exist
    const verifyDevice = `SELECT * FROM "deviceDetails" WHERE id=$1;`;
    const { rows, rowCount } = await query(verifyDevice, [id]);

    if (rowCount === 0) {
      return res.status(400).json({ message: "Device not found", error: true });
    }

    //Verify if device is not assigned
    const device = rows[0];

    if (device.status !== "Available") {
      console.log(`Device cannot be issued. Current status is: ${device.status}`);
      return res.status(400).json({ message: `Device cannot be issued. Current status is: ${device.status}`, error: true });
    }

    //Create entry on the device transations table
    const createDeviceTransaction =
      "INSERT INTO device_transactions (device_serial_number, user_id, issued_by, status, expected_return_date, user_type, issue_date, action_type) VALUES ($1,$2,$3,$4,$5,$6, NOW(), 'Loan');";
    const { rowData } = await query(createDeviceTransaction, [device.serial_no, userId, issued_by, status, expected_return_date, user_type]);

    //Update Laptop current status and user
    const updateDeviceCurrentState = "UPDATE devices SET status=$1, current_user_id=$2, updated_at=NOW() WHERE id=$3";
    const deviceState = await query(updateDeviceCurrentState, [status, userId, id]);

    if (deviceState.rowCount === 0) {
      return res.status(400).json({ message: "Device not updated", error: true });
    }

    const { message, error } = await sendApprovalEmail(issued_by, userId, device, expected_return_date, "Loan", res);

    return res.status(200).json({ message: message, error: error });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//release device
const releaseDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const { returned_by, status } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Device Id not provided.", error: true });
    }

    if (!returned_by || !status) {
      return res.status(400).json({ message: "All fields must be provided.", error: true });
    }

    //Verify Device
    const verifyDevice = `SELECT * FROM devices WHERE id = $1`;
    const { rows } = await query(verifyDevice, [id]);

    if (!rows) {
      return res.status(400).json({ message: "Device matching the id not found", error: true });
    }

    const device = rows[0];

    //Verify Device Transaction
    const verifyDeviceTransaction = `SELECT * FROM device_transactions WHERE device_serial_number=$1 AND user_id = $2`;
    const transactionVerifyResponse = await query(verifyDeviceTransaction, [device.serial_no, device.current_user_id]);

    if (!transactionVerifyResponse.rows) {
      return res.status(400).json({ message: "Device transaction matching the id not found", error: true });
    }

    const transaction = transactionVerifyResponse.rows[0];

    //Update  transations table status, returned_by, return_date
    const updateDeviceCurrentState = "UPDATE device_transactions SET status=$1, returned_by=$2, return_date=NOW() WHERE device_serial_number=$3 AND user_id = $4";
    const deviceState = await query(updateDeviceCurrentState, [status, returned_by, device.serial_no, device.current_user_id]);

    if (deviceState.rowCount === 0) {
      return res.status(400).json({ message: "Device transaction not updated", error: true });
    }

    //Update  device table status, current_user_id
    const updateDevice = "UPDATE devices SET status=$1, current_user_id=$2, updated_at=NOW() WHERE id=$3";
    const VALUES = ["Available", null];

    const { rowCount } = await query(updateDevice, [...VALUES, id]);

    if (rowCount === 0) {
      return res.status(400).json({ message: "An error occured when releasing the device from user", error: true });
    }

    const { pdfBuffer, emailHtml, subject, fileName, folder, emailFileName, recieverEmail } = await buildForm({
      user_id: device.current_user_id,
      device_id: device.id,
      formType: "Return-form",
      transactionId: transaction.id,
    });

    //Save pdf file to storage
    const finalPath = await saveFormToStorage({ folder, fileName, pdfBuffer, formType: "Return-form" });

    //Send Form Via email to Assets Department
    if (transaction.user_type === "Staff") {
      const assetsEmailHTML = await assetsDepartmentEmailTemplate("Assets-Return-Notification");
      const AssetsEmailFormResponse = await emailForm({ to: [`kgosiyagae.motabogi@spu.ac.za`], subject: "Asset Return Form", emailHtml: assetsEmailHTML, pdfBuffer, emailFileName });
    }

    return res.status(200).json({ rowCount, message: `Device successfully returned.`, error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//reject device
const rejectDeviceIssueLoan = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejected_by, status, deviceTransactionId, rejectReason } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Device Id not provided.", error: true });
    }

    if (!rejectReason || !status) {
      return res.status(400).json({ message: "All fields must be provided.", error: true });
    }

    //Verify Device
    const verifyDevice = `SELECT * FROM "deviceDetails" WHERE id = $1`;
    const { rows } = await query(verifyDevice, [id]);

    if (!rows) {
      return res.status(400).json({ message: "Device matching the id not found", error: true });
    }

    const device = rows[0];

    //Update  transations table status, returned_by, return_date
    const updateDeviceCurrentState = "UPDATE device_transactions SET status=$1, rejection_reason=$2, rejected_by=$3, rejection_date=NOW() WHERE device_serial_number=$4 AND user_id = $5";
    const deviceState = await query(updateDeviceCurrentState, [status, rejectReason, rejected_by, device.serial_no, device.current_user_id]);

    if (deviceState.rowCount === 0) {
      return res.status(400).json({ message: "Device transaction not updated", error: true });
    }

    //Update  device table status, current_user_id
    const updateDevice = "UPDATE devices SET status=$1, current_user_id=$2, updated_at=NOW() WHERE id=$3";
    const VALUES = ["Available", null];

    const { rowCount } = await query(updateDevice, [...VALUES, id]);

    if (rowCount === 0) {
      return res.status(400).json({ message: "An error occured when releasing the device from user", error: true });
    }

    //Send Rejection Email Email
    await sendRejectionEmail(rejected_by, deviceTransactionId, device, rejectReason, res);

    return res.status(200).json({ rowCount, message: `Device rejection email successfully sent.`, error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//approve device
const approveDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved_by, status, deviceTransactionId } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Device Id not provided.", error: true });
    }

    if (!approved_by || !status || !deviceTransactionId) {
      return res.status(400).json({ message: "All fields must be provided.", error: true });
    }

    //Verify Device
    const verifyDevice = `SELECT * FROM "deviceDetails" WHERE id = $1`;
    const { rows } = await query(verifyDevice, [id]);

    if (!rows) {
      return res.status(400).json({ message: "Device matching the id not found", error: true });
    }

    const device = rows[0];

    //Verify Device Transaction
    const verifyDeviceTransaction = `SELECT * FROM device_transactions WHERE id = $1`;
    const transactionVerifyResponse = await query(verifyDeviceTransaction, [deviceTransactionId]);

    if (!transactionVerifyResponse.rows) {
      return res.status(400).json({ message: "Device transaction matching the id not found", error: true });
    }

    const transaction = transactionVerifyResponse.rows[0];

    //Update  transations table status, returned_by, return_date
    const updateDeviceCurrentState = "UPDATE device_transactions SET status=$1, approved_by=$2, approve_date=NOW() WHERE id=$3 ";
    const deviceState = await query(updateDeviceCurrentState, [status, approved_by, deviceTransactionId]);

    if (deviceState.rowCount === 0) {
      return res.status(400).json({ message: "Device transaction not updated", error: true });
    }

    //Update  device table status
    const updateDevice = "UPDATE devices SET status=$1, updated_at=NOW() WHERE id=$2";
    const { rowCount } = await query(updateDevice, [status, id]);

    if (rowCount === 0) {
      return res.status(400).json({ message: "An error occured when releasing the device from user", error: true });
    }

    //Send Approved Email to issuer
    const emailSent = await sendApprovedEmail(approved_by, deviceTransactionId, device, res);

    //Send Form Via email to reciver
    let formType;
    if (transaction.action_type === "Issue" && transaction.user_type === "Student") {
      formType = "Student-Issue";
    } else if (transaction.action_type === "Issue" && transaction.user_type === "Staff") {
      formType = "Staff-Issue";
    } else {
      formType = "Loan-Issue";
    }

    const { pdfBuffer, emailHtml, subject, fileName, folder, emailFileName, recieverEmail } = await buildForm({
      user_id: device.current_user_id,
      device_id: device.id,
      formType: formType,
      transactionId: deviceTransactionId,
    });

    //{user_type, action_type}
    //formType: "Student-Issue",

    const emailFormResponse = await emailForm({ to: [`${recieverEmail}`], subject, emailHtml, pdfBuffer, emailFileName });

    //Save pdf file to storage
    const finalPath = await saveFormToStorage({ folder, fileName, pdfBuffer, formType });

    //Send Form Via email to Assets Department
    if (transaction.user_type === "Staff") {
      const assetsEmailHTML = await assetsDepartmentEmailTemplate("Assets-Issue-Notification");
      const AssetsEmailFormResponse = await emailForm({ to: [`kgosiyagae.motabogi@spu.ac.za`], subject: "Asset Issue Form", emailHtml: assetsEmailHTML, pdfBuffer, emailFileName });
    }

    return res.status(200).json({ rowCount, message: `Device successfully ${device.status === "Loan Approval required" ? "loaned" : "assigned"} and form saved and sent via email.`, error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

//Soft delete device
const deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_deleted, deleted_by, status } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Device Id must be provided", error: true });
    }

    //Verify if exist
    const find_device_query = "SELECT * FROM devices WHERE id = $1";
    const { rowCount, rows } = await query(find_device_query, [id]);

    if (rowCount === 0) {
      return res.status(400).json({ message: "Device matching Id not found", error: true });
    }

    if (rows[0].current_user_id) {
      return res.status(400).json({ message: "Operation failed, this is device is currently assigned to a user.", error: true });
    }

    //Update  device table status
    const setAsDeleted = "UPDATE devices SET is_deleted=$1, deleted_at=NOW(), deleted_by=$2, status=$3, updated_at=NOW() WHERE id=$4";
    await query(setAsDeleted, [is_deleted, deleted_by, status, id]);

    if (rowCount === 0) {
      return res.status(400).json({ message: "An error occured when releasing the device from user", error: true });
    }

    return res.status(200).json({ message: "Device deleted successfully", error: false });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: `Internal server error: ${error}`, error: true });
  }
};

module.exports = {
  getAllDevices,
  getDeviceDueUpgrade,
  getDeviceForApproval,
  getLoanedDevices,
  getDevicesDueReturn,
  getDevicesStats,
  getDevice,
  getDeviceDetails,
  getDevicesAssigned,
  createDevice,
  deleteDevice,
  updateDevice,
  bulkCreateDevice,
  assignDevice,
  loanDevice,
  releaseDevice,
  rejectDeviceIssueLoan,
  approveDevice,
};
