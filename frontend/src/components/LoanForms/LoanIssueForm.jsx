import React, { useEffect, useState } from "react";
import { generateUpgradeDate, getMonthName, getTodayDate, getTodayFullDate } from "../../utils/helperMethods";
import { getLoggedInUser, hasPermission } from "../../utils/getLoggedInUser";
import { getStaffDetails, getUser } from "../../services/api/staff/Staff.Api";
import { useNavigate } from "react-router-dom";
import { assignDevice, getAllDeviceDetails } from "../../services/api/devices/Device.Api";
import Modal from "react-modal";
import SiganturePad from "../cards/signaturePad/SiganturePad";
import SubmitButton from "../buttons/SubmitButton";
import { FaRedo } from "react-icons/fa";
import { getIssureApproverSignature, getUserSignature } from "../../services/api/signature/userSignatures";
import { handleTimeStamp, handleTimeStampToText } from "../../utils/dateConverter";
import { getStudentDetails } from "../../services/api/students/Students.Api";
import PrintButton from "../buttons/printButton/PrintButton";
import SendViaEmail from "../buttons/sendViaEmail/SendViaEmail";
import { getDocumentTemplate } from "../../services/api/documentTemplates/documentTemplates.Api";
import { HandleSetDocumentTemplate } from "../../utils/HandleSetDocumentTemplate";

function LoanIssueForm({ handleSendEmail, handleOnPrint, iframeRef, deviceId, user_id, clickedTransactionData, deviceDetails_ }) {
  const [userData, setUserData] = useState();
  const [deviceDetails, setDeviceDetails] = useState();
  const [issuerReturnerApproverSignatures, setIssuerReturnerApproverSignature] = useState(null);
  const [documentTemplate, setDocumentTemplates] = useState();
  const [htmlContent, setHtmlContent] = useState();

  //Get Staff data
  const getUserData = () => {
    if (deviceDetails_?.current_user_id.toString().length > 5) {
      getStudentDetails(deviceDetails_?.current_user_id, setUserData);
      console.log("student");
    } else {
      getStaffDetails(deviceDetails_?.current_user_id, setUserData);
      console.log("staff");
    }
  };

  //Get device data based on device id
  const setDetails = (deviceData) => {
    setDeviceDetails(...deviceData);
    getLoggedInUserDetails();
  };

  const getDeviceDetails = () => {
    if (!deviceId) {
      return console.log("Selected device id not provided");
    }
    getAllDeviceDetails(deviceId, setDetails);
  };

  //Handle Get Issuer & Approver Signature
  const handleSetIssuerApproverSignature = async (deviceDetails) => {
    if (!deviceDetails?.serial_no) {
      console.log("Laptop serial number not found");
    }

    const data = {
      device_serial_number: deviceDetails?.serial_no,
      status: deviceDetails?.status,
      user_id: deviceDetails?.current_user_id,
    };

    return setIssuerReturnerApproverSignature(...(await getIssureApproverSignature(data)));
  };

  useEffect(() => {
    getUserData();
    getDeviceDetails();
    handleSetIssuerApproverSignature(deviceDetails_);

    const data = { name: "Loan-Issue" };
    getDocumentTemplate(data, setDocumentTemplates);
  }, []);

  useEffect(() => {
    HandleSetDocumentTemplate(documentTemplate, userData, deviceDetails, issuerReturnerApproverSignatures, setHtmlContent);
  }, [documentTemplate, userData, deviceDetails, issuerReturnerApproverSignatures]);

  return (
    <div className=" flex flex-col h-[1123px] ">
      <iframe ref={iframeRef} srcDoc={htmlContent} title="Return Document" className="w-full flex-1 border-0 rounded-md" />
      {hasPermission("print") && (
        <div className="w-full bg-white flex justify-end  p-3  border fixed bottom-0 left-0 gap-3 z-10 noprint">
          <SendViaEmail
            text={"Send Using Email"}
            onClick={() => {
              handleSendEmail(userData?.staff_no || userData?.student_number, "Loan-Issue", deviceDetails?.id, clickedTransactionData.id);
            }}
          />
          <PrintButton
            text={"Print"}
            onClick={() => {
              handleOnPrint();
            }}
          />
        </div>
      )}
    </div>
  );
}

export default LoanIssueForm;

/*
 <div>
      <div className="printable-loan-form">
        <div className="flex flex-col items-center justify-center gap-5">
          <div className="w-full flex justify-center ">
            <img src="/SPU-logo-1024x1024.jpg" alt="spu logo" className="page-logo" />
          </div>
          <div className="w-11/12 flex flex-col gap-4 ">
            {/*
        <div className=" flex col-span-2  ">
          <div className="w-1/5 text-sm font-semibold col-span-1 border  border-black p-1">TICKET NO</div>
          <div className="w-1/5 text-sm col-span-1 p-1  border  border-black black-t-border">{""}</div>
        </div>*
            <div className="w-full bg-slate-300 flex flex-col justify-center items-center border border-black bg-on-print">
              <span className="text-base font-bold">DEVICE LOAN ISSUE FORM</span>
              <span className="font-bold">SOL PLAATJE UNIVERSITY</span>
            </div>

            {/**
            <div className="bg-slate-300 flex flex-col justify-center items-center border border-black bg-on-print">
              <span className="text-base font-bold">DEVICE INFORMATION</span>
            </div>
            {/**
            <div className="grid grid-cols-2 grid-rows-5 border border-black">
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">DEVICE TYPE</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{deviceDetails?.category}</div>
              </div>
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">DEVICE MAKE</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{deviceDetails?.make}</div>
              </div>
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">DEVICE MODEL</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{deviceDetails?.model}</div>
              </div>
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">DEVICE SERIAL NO</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{deviceDetails?.serial_no}</div>
              </div>
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">ASSET TAG</div>
                <div className="w-1/2  text-sm col-span-1 p-2">{deviceDetails?.asset_tag}</div>
              </div>
            </div>
            {/**
            {/**
            <div className="bg-slate-300 flex flex-col justify-center items-center border border-black bg-on-print">
              <span className="text-base font-bold">USER INFORMATION</span>
            </div>
            {/**
            {/**
            <div className="w-full grid grid-cols-2 grid-rows-5 border border-black">
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">NAME & SURNAME</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{`${userData?.name} ${userData?.surname}`}</div>
              </div>
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">STAFF / STUDENT NO</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{userData?.staff_no || userData?.student_number}</div>
              </div>
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">DEPARTMENT / FACULTY</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{userData?.department_name || userData?.faculty_name}</div>
              </div>
              <div className="flex col-span-2 black-b-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">POSITION / COURSE</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{userData?.position_name || userData?.course_name}</div>
              </div>
              <div className="flex col-span-2  ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">CONTACT NUMBER</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{userData?.phone_number}</div>
              </div>
              <div className=" flex col-span-2 black-t-border ">
                <div className="w-1/2 text-sm font-semibold col-span-1  black-r-border p-2">DATE OF LOAN</div>
                <div className="w-1/2 text-sm col-span-1 p-2">{handleTimeStampToText(deviceDetails?.issue_date)}</div>
              </div>
              <div className="h-[75px] flex col-span-2  black-t-border ">
                <div className="w-1/2 text-sm h-[75px] font-semibold col-span-1  black-r-border p-2">STAFF SIGNATURE</div>
                <div className={`w-1/2  col-span-1 flex items-center justify-center  p-2`}>
                  <div className="h-[70px] flex justify-between gap-5 ">
                    <div className="flex flex-col items-center ">
                      <img alt="signature" src={userData?.image_base64} className="w-[180px] " />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/**
            {/**
            <div className="bg-slate-300 flex flex-col justify-center items-center border border-black bg-on-print">
              <span className="text-base font-bold">FOR OFFICE USE</span>
            </div>
            {/**

            <div>
              <div className="flex col-span-2 border border-black">
                <div className="w-1/2 flex flex-col text-sm  col-span-1  black-r-border p-2">
                  <span className="font-semibold">LOAN ISSUED BY:</span>
                  <span>{issuerReturnerApproverSignatures?.issuerFullname}</span>
                </div>
                <div className="flex flex-col items-center justify-center ">
                  <img alt="signature" src={issuerReturnerApproverSignatures?.issuerSignature} className="w-[180px] " />
                </div>
              </div>
              <div className="flex col-span-2 border border-black">
                <div className="w-1/2 flex flex-col text-sm  col-span-1  black-r-border p-2">
                  <span className="font-semibold">LOAN APPROVED BY:</span>
                  <span>{issuerReturnerApproverSignatures?.approverFullname}</span>
                </div>
                <div className="flex flex-col items-center justify-center ">
                  <img alt="signature" src={issuerReturnerApproverSignatures?.approverSignature} className="w-[180px] " />
                </div>
              </div>
            </div>
          </div>
        </div>
        {/**
        <div className="border rounded-b-md print:rounded-none">
          <img alt="banner" src="/page_banner.png" className="w-full h-[70px] rounded-b-md  print:rounded-none" />
        </div>
      </div>

      {/** *
      {hasPermission("print") && (
        <div className="w-full bg-white flex justify-end  p-3  border fixed bottom-0 left-0 gap-3 z-10 noprint">
          <SendViaEmail
            text={"Send Using Email"}
            onClick={() => {
              handleSendEmail(userData?.staff_no || userData?.student_number, "Loan-Issue", deviceDetails?.id);
            }}
          />
          <PrintButton
            text={"Print"}
            onClick={() => {
              handleOnPrint();
            }}
          />
        </div>
      )}
    </div>
*/
