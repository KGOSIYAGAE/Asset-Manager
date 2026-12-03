import React, { useCallback, useEffect, useRef, useState } from "react";
import AddButton from "../../components/buttons/AddButton";
import { useParams } from "react-router-dom";
import { getAllDeviceDetails, getDevice } from "../../services/api/devices/Device.Api";
import SubmitButton from "../../components/buttons/SubmitButton";
import { useNavigate } from "react-router-dom";

import Modal from "react-modal";
import IssueDevice from "../../components/cards/issueDevice/IssueDevice";
import { useStaffContext } from "../../hooks/useStaffContext";
import { useStudentsContext } from "../../hooks/useStudentsContext";
import ToastMessage from "../../components/toastMessage/ToastMessage";
import ReleaseUser from "../../components/cards/releaseUser/ReleaseUser";
import { handleTimeStamp, handleTimeStampToText } from "../../utils/dateConverter";
import { MdLocalPrintshop } from "react-icons/md";
import StudentAOD from "../../components/student AOD/StudentAOD";
import StaffIssueForm from "../../components/staffForms/StaffIssueForm";
import DeviceLogTable from "../../components/tables/DeviceLogTable";
import { hasPermission } from "../../utils/getLoggedInUser";
import { getUserType, handleCurrency } from "../../utils/helperMethods";
import RejectIssueCard from "../../components/cards/rejectIssue/RejectIssueCard";
import ApproveIssue from "../../components/cards/approveIssue/ApproveIssue";
import LoanIssueForm from "../../components/LoanForms/LoanIssueForm";
import PrintButton from "../../components/buttons/printButton/PrintButton";
import { handleOpenForm } from "../../utils/handleOpenForm";
import { getAllDeviceTransactions } from "../../services/api/deviceLogs/DeviceLogs";
import DeviceReturnForm from "../../components/returnForm/DeviceReturnForm";
import QrCodeCard from "../../components/cards/qrCodeCard/QrCodeCard";
import { socket } from "../../utils/socket";
import ComposeEmail from "../../components/cards/composeEmail/ComposeEmail";
import RejectionDetails from "../../components/cards/rejectionDetails/RejectionDetails";
import { useToast } from "../../context/ToastContext";
import { useToastBox } from "../../context/ToastBoxContext";

function DeviceDetails({ path }) {
  const { staffState } = useStaffContext();
  const { studentState } = useStudentsContext();

  //Force re-render

  const [isAssigned, setIsAssigned] = useState(false);
  const [userType, setUserType] = useState(null);
  const [formType, setFormType] = useState(null);
  const [deviceDetails, setDeviceDetails] = useState();
  const [deviceLogs, setDeviceLogs] = useState();
  const params = useParams();
  const [openModal, setOpenModal] = useState({ isShown: false, type: null, data: null });
  const [dateCreated, setDateCreated] = useState();
  const [warrantyEndDate, setWarrantyEndDate] = useState();
  const [purchaseDate, setPurchaseDate] = useState();
  const [print, setPrint] = useState(false);

  const { showToast } = useToast();
  const { showToastBox } = useToastBox();

  const iframeRef = useRef(null);

  const navigate = useNavigate();
  let rowNumber = 0;

  //On View more information on user
  const onViewMore = () => {
    if (userType === "Student") {
      return navigate(`/users/students/student-details/${deviceDetails?.current_user_id}`);
    } else {
      return navigate(`/users/staff/staff-details/${deviceDetails?.current_user_id}`);
    }
  };

  const setDetails = (deviceData) => {
    setDeviceDetails(...deviceData);
  };

  const getDeviceDetails = () => {
    const { id } = params;

    if (!id) {
      return console.log("Selected device id not provided");
    }

    getAllDeviceDetails(id, setDetails);
  };

  const handleOnPrint = () => {
    /*let printContents = document.getElementById("print-file").innerHTML;
    let originalContents = document.body.innerHTML;

    document.body.innerHTML = printContents;

    window.print();

    document.body.innerHTML = originalContents;
    window.location.reload();*/

    // Inside StudentAOD:

    const iframeWindow = iframeRef.current?.contentWindow;
    if (!iframeWindow) return;

    iframeWindow.focus();
    iframeWindow.print();
  };

  const handleSendEmail = (user_id, form_type, device_id, transactionId) => {
    if (user_id && form_type && device_id) {
      return setOpenModal({ isShown: true, type: "Send-Form", data: { user_id: user_id, form_type: form_type, device_id: device_id, transactionId: transactionId } });
    }

    return showToast("Error opening email component", "error");
  };

  useEffect(() => {
    getDeviceDetails();
  }, []);

  useEffect(() => {
    getUserType(deviceDetails?.current_user_id, setUserType);
  }, [deviceDetails]);

  //handle post Message Response
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data.type === "form_submitted") {
        showToast(event.data.payload, "success");

        if (event.data.payload.error) {
          showToast(event.data.payload, "error");
          setOpenModal({ isShown: true, type: "assign", data: "hello" });
          return;
        }

        getDeviceDetails();
        setOpenModal({ isShown: false, type: "assign", data: "hello" });
        showToast(event.data.payload, "success");
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div className="h-svh flex flex-col p-3 gap-3 bg-zinc-50 overflow-y-scroll">
      <span className="text-sm">
        <b>Devices /</b> {path}
      </span>
      {hasPermission("assign") && (
        <div className="flex flex-col bg-white p-3 gap-5 rounded-md shadow-md">
          <div className="flex justify-end">
            <div>
              {deviceDetails?.status === "Assigned" || deviceDetails?.status === "Loaned" ? (
                hasPermission("release") && (
                  <SubmitButton
                    text={"Return Device"}
                    onClick={() => {
                      setOpenModal({ isShown: true, type: "release", data: "hello" });
                    }}
                  />
                )
              ) : deviceDetails?.status === "Issue Approval required" ? (
                hasPermission("approve") && (
                  <div className="flex gap-5">
                    <SubmitButton
                      text={"Reject"}
                      onClick={() => {
                        setOpenModal({ isShown: true, type: "reject", data: "hello" });
                      }}
                    />
                    <SubmitButton
                      text={"Approve Issue"}
                      onClick={() => {
                        setOpenModal({ isShown: true, type: "approve-issue", data: "hello" });
                      }}
                    />
                  </div>
                )
              ) : deviceDetails?.status === "Loan Approval required" ? (
                hasPermission("approve") && (
                  <div className="flex gap-5">
                    <SubmitButton
                      text={"Reject"}
                      onClick={() => {
                        setOpenModal({ isShown: true, type: "reject", data: "hello" });
                      }}
                    />

                    <SubmitButton
                      text={"Approve Loan"}
                      onClick={() => {
                        setOpenModal({ isShown: true, type: "approve-loan", data: "hello" });
                      }}
                    />
                  </div>
                )
              ) : (
                <div className="flex gap-3">
                  <SubmitButton
                    text={"Assign User"}
                    onClick={() => {
                      setOpenModal({ isShown: true, type: "assign", data: "hello" });
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-6 lg:grid-cols-5 lg:grid-rows-2 gap-5 mb-[100px]">
        <div className="h-fit col-span-6 lg:col-span-3 row-span-1 border p-1 rounded-md shadow-md bg-white">
          <span className="heading-text">Device Details</span>
          <div className="flex justify-between  p-2 item-hover">
            <span className="text-sm">Make</span>
            <span className="text-sm">{deviceDetails?.make}</span>
          </div>
          <div className="flex justify-between  p-2 item-hover">
            <span className="text-sm">Model</span>
            <span className="text-sm">{deviceDetails?.model}</span>
          </div>
          <div className="flex justify-between  p-2 item-hover">
            <span className="text-sm">Asset Tag</span>
            <span className="text-sm">{deviceDetails?.asset_tag}</span>
          </div>
          <div className="flex justify-between  p-2 item-hover">
            <span className="text-sm">Serial Number</span>
            <span className="text-sm">{deviceDetails?.serial_no}</span>
          </div>
          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Device Condition</span>
            <span className="text-sm">{deviceDetails?.device_condition}</span>
          </div>

          <div className="flex justify-between  p-2 item-hover">
            <span className="text-sm">Status</span>
            {deviceDetails?.status === "Available" ? (
              <span className="text-sm bg-green-600 border shadow-sm p-1 rounded-md text-white">{deviceDetails?.status}</span>
            ) : deviceDetails?.status === "Issue Approval required" ? (
              <span className="text-sm bg-orange-600 border shadow-sm p-1 rounded-md text-white">{deviceDetails?.status}</span>
            ) : deviceDetails?.status === "Loan Approval required" ? (
              <span className="text-sm bg-orange-600 border shadow-sm p-1 rounded-md text-white">{deviceDetails?.status}</span>
            ) : (
              <span className="text-sm bg-red-600 border shadow-sm p-1 rounded-md text-white">{deviceDetails?.status}</span>
            )}
          </div>

          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Warranty End date</span>
            <span className="text-sm">{deviceDetails?.warranty_end_date}</span>
          </div>
          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Category</span>
            <span className="text-sm">{deviceDetails?.category}</span>
          </div>
          <div className="flex justify-between p-2 gap-3 item-hover">
            <span className="w-6/12 text-sm">Specification</span>
            <span className="w-6/12 text-sm text-right ">{deviceDetails?.specification}</span>
          </div>

          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Supplier</span>
            <span className="text-sm">{deviceDetails?.supplier_name}</span>
          </div>
          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Invoice</span>
            <span className="text-sm">{deviceDetails?.invoice_number}</span>
          </div>
          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Purchase Value</span>
            <span className="text-sm">
              {(() => {
                return handleCurrency(deviceDetails?.purchase_price);
              })()}
            </span>
            {/*`R ${deviceDetails?.purchase_price}`*/}
          </div>
          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Current Value</span>
            <span className="text-sm">
              {(() => {
                return handleCurrency(deviceDetails?.value_price);
              })()}
            </span>
            {/*`R ${deviceDetails?.value_price}`*/}
          </div>

          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Date Created</span>
            <span className="text-sm">{deviceDetails?.created_at}</span>
          </div>
          <div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Date Issued</span>
            <span className="text-sm">{deviceDetails?.issue_date}</span>
          </div>
          {/*<div className="flex justify-between p-2 item-hover">
            <span className="text-sm">Return Date</span>
            <span className="text-sm">
              {(function () {
                return handleTimeStampToText(deviceDetails?.return_date);
              })() || "None"}
            </span>
          </div>*/}
          {/*<div className="flex justify-between  p-2 item-hover">
            <span className="text-sm">Upgrade Date</span>
            <span className="text-sm">
              {(function () {
                return handleTimeStampToText(deviceDetails?.next_upgrade_date);
              })() || "None"}
            </span>
          </div>*/}
        </div>

        <div className="h-fit flex flex-col col-span-6 lg:col-span-2 gap-5">
          <div className="flex flex-col items-center justify-center w-5/5  bg-white border  rounded-md shadow-md">
            <img src={`/${deviceDetails?.model}.png`} alt="" className="h-[385px]" />
          </div>
          {deviceDetails?.status === "Assigned" || deviceDetails?.status === "Loaned" || deviceDetails?.status === "Approval required" ? (
            <div className="flex flex-col h-fit  justify-between border p-2 rounded-md shadow-md bg-white">
              {deviceDetails?.status === "Loaned" ? <span className="heading-text">Loaned User</span> : <span className="heading-text">Assigned User</span>}

              <div className="">
                <div className="flex justify-between  p-2">
                  <span className="text-sm">Full name</span>
                  <span className="text-sm">{`${deviceDetails?.full_name}`}</span>
                </div>
                <div className="flex justify-between  p-1">
                  <span className="text-sm">User Id</span>
                  <span className="text-sm">{deviceDetails?.current_user_id}</span>
                </div>
                {/*<div className="flex justify-between bg-zinc-50 p-2">
                  <span className="text-sm">User Type</span>
                  <span className="text-sm">{userType}</span>
                </div>*/}
              </div>
              <span
                className="text-blue-400 underline cursor-pointer"
                onClick={() => {
                  onViewMore();
                }}
              >
                View More
              </span>
            </div>
          ) : (
            ""
          )}
        </div>

        <DeviceLogTable deviceDetails={deviceDetails} label={"Devices History"} deviceSerialNo={deviceDetails?.serial_no} setOpenModal={setOpenModal} />
      </div>

      <Modal
        isOpen={openModal.isShown}
        ariaHideApp={false}
        onRequestClose={() => {
          setOpenModal({ isShown: false });
        }}
        style={{
          overlay: { backgroundColor: "rgb(0,0,0,0.3)" },
        }}
        contentLabel=""
        className={`${
          openModal.type === "release"
            ? "w-[60%] h-[280px] p-2 bg-white "
            : openModal.type === "assign"
            ? "w-[60%] h-fit p-2 "
            : openModal.type === "approve-issue"
            ? "w-[60%] h-fit p-2 "
            : openModal.type === "reject"
            ? "w-[60%] h-fit p-2"
            : openModal.type === "approve-loan"
            ? "w-[60%] h-fit p-2"
            : "w-[60%] lg:w-[53%] h-fit lg:h-full "
        }  rounded-md mx-auto mt-5 pb-28 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden outline-none`}
      >
        {openModal.type === "assign" ? (
          <IssueDevice
            onCanel={() => {
              getDeviceDetails();
              setOpenModal({ isShown: false });
            }}
            onSubmit={() => {
              getDeviceDetails();
              setOpenModal({ isShown: false });

              showToastBox("Approval required, Email was sent to approver.", "info");
            }}
            deviceId={deviceDetails?.id}
            showToast={showToast}
          />
        ) : openModal.type === "release" ? (
          <ReleaseUser
            onCanel={() => {
              setOpenModal({ isShown: false });
            }}
            onSubmit={() => {
              getDeviceDetails();
              setOpenModal({ isShown: false });
            }}
            showToast={showToast}
            deviceUserDetails={deviceDetails}
          />
        ) : openModal.type === "Student-Issue" ? (
          <StudentAOD
            handleSendEmail={handleSendEmail}
            handleOnPrint={handleOnPrint}
            iframeRef={iframeRef}
            deviceId={deviceDetails?.id}
            student_no={deviceDetails?.current_user_id}
            clickedTransactionData={openModal.data}
            deviceDetails_={deviceDetails}
          />
        ) : openModal.type === "Staff-Issue" ? (
          <StaffIssueForm
            handleSendEmail={handleSendEmail}
            handleOnPrint={handleOnPrint}
            iframeRef={iframeRef}
            deviceId={deviceDetails?.id}
            staff_no={deviceDetails?.current_user_id}
            clickedTransactionData={openModal.data}
            deviceDetails_={deviceDetails}
          />
        ) : openModal.type === "Loan-Issue" ? (
          <LoanIssueForm
            handleSendEmail={handleSendEmail}
            handleOnPrint={handleOnPrint}
            iframeRef={iframeRef}
            deviceId={deviceDetails?.id}
            user_id={deviceDetails?.current_user_id}
            clickedTransactionData={openModal.data}
            deviceDetails_={deviceDetails}
          />
        ) : openModal.type === "Return-form" ? (
          <DeviceReturnForm
            handleSendEmail={handleSendEmail}
            handleOnPrint={handleOnPrint}
            iframeRef={iframeRef}
            deviceId={deviceDetails?.id}
            clickedTransactionData={openModal.data}
            deviceDetails_={deviceDetails}
          />
        ) : openModal.type === "reject" ? (
          <div>
            <RejectIssueCard
              onCanel={() => {
                setOpenModal({ isShown: false });
              }}
              onSubmit={() => {
                getDeviceDetails();
                setOpenModal({ isShown: false });
              }}
              showToast={showToast}
              deviceUserDetails={deviceDetails}
            />
          </div>
        ) : openModal.type === "approve-issue" || openModal.type === "approve-loan" ? (
          <div>
            <ApproveIssue
              onCanel={() => {
                setOpenModal({ isShown: false });
              }}
              onSubmit={() => {
                //showToastBox("Approval required, Email was sent to approver.", "info");
                getDeviceDetails();
                setOpenModal({ isShown: false });
              }}
              showToast={showToast}
              deviceUserDetails={deviceDetails}
              showToastBox={showToastBox}
            />
          </div>
        ) : openModal.type === "Send-Form" ? (
          <ComposeEmail
            user_id={openModal.data.user_id}
            form_type={openModal.data.form_type}
            device_id={openModal.data.device_id}
            transactionId={openModal.data.transactionId}
            onCanel={() => {
              getDeviceDetails();
              setOpenModal({ isShown: false });
            }}
            onSubmit={() => {
              getDeviceDetails();
              setOpenModal({ isShown: false });
            }}
            showToast={showToast}
          />
        ) : openModal.type === "view-rejection-details" ? (
          <RejectionDetails transaction={openModal.data} />
        ) : (
          <div>
            <span>Add another Template here!!!!!</span>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default DeviceDetails;
