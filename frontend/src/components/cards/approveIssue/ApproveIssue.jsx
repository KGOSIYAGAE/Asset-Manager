import { handleIssueApproveDevice, handleLoanApproveDevice } from "../../../utils/HandleAssignDevice";
import { handleSendApprovalEmail } from "../../../utils/handleNotificationEmails";
import SubmitButton from "../../buttons/SubmitButton";

function ApproveIssue({ onCanel, deviceUserDetails, showToast, onSubmit }) {
  return (
    <div className="bg-white p-2 rounded-md">
      <div className="flex flex-col gap-2 -z-50">
        <span className="font-semibold p-2">{deviceUserDetails.status === "Issue Approval required" ? "Approve Device Issuing" : "Approve Device Loan"}</span>

        <div className="flex flex-col border-t-2 border-b-2 py-5 gap-3">
          <div className="flex flex-col border border-red-600 p-4 rounded-md">
            <span className="text-sm font-semibold text-red-700">Are you sure you want to approve this device {deviceUserDetails.status === "Issue Approval required" ? "assignment" : "loan"}</span>
            <ul className="list-disc space-y-1 pl-5 text-sm text-red-700">
              <li>Please confirm the device and user details are correct.</li>
              <li>
                {deviceUserDetails.status === "Issue Approval required"
                  ? "The device will be assigned to this user and recorded in the asset register."
                  : "The device will be issued on loan and must be returned by the agreed date."}
              </li>
              <li>The user will be responsible for the device while it is in their possession.</li>
              <li>The requester will be notified once you approve.</li>
              <li>Assets Depaertment will also be notified once you approve.</li>
            </ul>
          </div>

          <div className="flex flex-col gap-1 text-sm font-bold">
            <span>{`${deviceUserDetails?.make} - ${deviceUserDetails?.model} (${deviceUserDetails?.serial_no} / ${deviceUserDetails?.asset_tag}) to ${deviceUserDetails?.full_name}`}</span>
          </div>
        </div>

        <div className="flex justify-end p-3 gap-8">
          <button className="flex  rounded-sm p-3" onClick={onCanel}>
            Cancel
          </button>
          <SubmitButton
            text={"Approve"}
            onClick={() => {
              if (deviceUserDetails.status === "Issue Approval required") {
                handleIssueApproveDevice(deviceUserDetails, onSubmit, showToast);
                return onCanel();
              }

              if (deviceUserDetails.status === "Loan Approval required") {
                handleLoanApproveDevice(deviceUserDetails, onSubmit, showToast);

                return onCanel();
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default ApproveIssue;
