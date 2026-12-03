import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import SubmitButton from "../../buttons/SubmitButton";
import TextArea from "../../inputs/textArea/TextArea";
import { handleRejectDeviceIssueLoan } from "../../../utils/HandleRejectDeviceIssueLoan";

function RejectIssueCard({ deviceUserDetails, onCanel, showToast, onSubmit }) {
  const [selectedUser, setSelectedUser] = useState({ id: null, fullName: null, userId: null, userType: null, location: null });

  const params = useParams();
  const [rejectReason, setRejectReason] = useState();

  useEffect(() => {
    setSelectedUser({
      fullName: "IT Stock manager",
      userId: parseInt("10000"),
    });
  }, []);

  return (
    <div>
      <div className="flex flex-col gap-2 -z-50 bg-white p-2 rounded-md">
        <span className="font-semibold p-2">{"Reject Device Assigning"}</span>

        <div className="flex flex-col border-t-2 border-b-2 py-5 gap-5">
          <div className="flex flex-col border border-red-600 p-4 rounded-md">
            <span className="text-sm font-semibold text-red-700"> Are you sure you want to reject this {deviceUserDetails.status === "Issue Approval required" ? "assignment" : "loan"}</span>
            <ul className="list-disc space-y-1 pl-5 text-sm text-red-700">
              <li>The device will not be issued to {deviceUserDetails?.full_name}.</li>
              <li>The request will be closed and the reason below will be recorded.</li>
              <li>A new request will be needed if the user still requires a device.</li>
            </ul>
          </div>
          <TextArea label={"Rejection Reason"} value={rejectReason} maxLength={1000} setOnChange={setRejectReason} />
        </div>

        <div className="flex justify-end p-3 gap-8">
          <button className="flex  rounded-sm p-3" onClick={onCanel}>
            Cancel
          </button>
          <SubmitButton
            text={"Reject"}
            onClick={() => {
              handleRejectDeviceIssueLoan(deviceUserDetails, rejectReason, params, onSubmit, showToast);
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default RejectIssueCard;
