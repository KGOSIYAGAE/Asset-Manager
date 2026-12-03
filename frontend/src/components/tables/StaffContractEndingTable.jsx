import React, { useEffect, useState } from "react";
import { handleTimeStamp, handleTimeStampToText } from "../../utils/dateConverter";
import { useNavigate } from "react-router-dom";
import { BsEyeFill } from "react-icons/bs";
import TablePagation from "../cards/tablePagation/TablePagation";
import { getStaffTerminationList } from "../../services/api/staff/Staff.Api";
import { FaArrowRight } from "react-icons/fa6";
import Modal from "react-modal";
import DateTimePicker from "../inputs/dateTimePicker/DateTimePicker";
import DateRangePicker, { getPresetRange } from "../inputs/dateTimePicker/DateRangePicker";

function StaffContractEnding({ className }) {
  const navigate = useNavigate();
  const [tableHeaders, setTableHeaders] = useState();

  const [columnCount, setColumnCount] = useState(8);
  const [openModal, setOpenModal] = useState({ isShown: false, type: null, data: null });

  //Handle view more
  const handleViewstaff = (id) => {
    navigate(`/users/staff/staff-details/${id}`);
  };

  const [staffContractEnding, setStaffContractEnding] = useState([]);
  const [startDate, setStartDate] = useState();
  const [endDate, setEndDate] = useState();

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const [range, setRange] = useState(getPresetRange("thisMonth"));

  useEffect(() => {
    getStaffTerminationList({ page: currentPage, limit: limit }, setStaffContractEnding, setTotalPages);
  }, [range]);

  useEffect(() => {
    getStaffTerminationList({ page: currentPage, limit: limit, startDate: range.from, endDate: range.to }, setStaffContractEnding, setTotalPages);
  }, [range, currentPage]);

  // range = { preset: "last30", from: "2026-10-27", to: "2026-11-25" }
  // use range.from / range.to in your API call or filter

  useEffect(() => {
    //console.log(range);
  }, [range]);

  return (
    <div className="flex flex-col col-span-8 bg-white gap-3 border shadow-md rounded-md p-5 ">
      <div className="w-full flex justify-between">
        <span className="font-bold text-black">Staff Employment Termination</span>

        {className && className === "table-view-full" ? (
          <div className="flex gap-3">
            <DateRangePicker label="Date range" value={range} onChange={setRange} />
          </div>
        ) : (
          <div className="flex gap-5">
            <div className="flex gap-3">
              <DateRangePicker label="Date range" value={range} onChange={setRange} />
            </div>
            <span
              className="text-sm flex items-center text-red-600 gap-1 hover:text-red-600 cursor-pointer"
              onClick={() => {
                setOpenModal({ isShown: true, type: null, data: null });
              }}
            >
              View all <FaArrowRight />
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-5 text-sm"></div>
      <div className={className}>
        <table className="">
          <thead className=" bg-slate-100 sticky top-0 h-[40px] rounded-md">
            <th>
              <span>Name</span>
            </th>
            <th>
              <span>Surname</span>
            </th>

            <th>
              <span>Postion</span>
            </th>
            <th>
              <span>Department</span>
            </th>

            <th>
              <span>End Date</span>
            </th>
            <th>
              <span>Status</span>
            </th>
            <th>
              <span>Days</span>
            </th>
            <th>
              <span>Action</span>
            </th>
          </thead>
          {staffContractEnding <= 0 ? (
            <tbody>
              <tr className="">
                <td colSpan={columnCount} style={{ textAlign: "center", padding: "20px", color: "#666" }}>
                  <strong>No data available</strong>
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody className="">
              {staffContractEnding
                ? staffContractEnding.map((staff, count) => (
                    <tr className="hover:bg-slate-50" key={staff.id}>
                      <td>{staff.name}</td>
                      <td>{staff.surname}</td>
                      <td>{staff.post_name}</td>
                      <td>{staff.department_name}</td>

                      <td>{staff.end_date}</td>
                      <td>
                        {staff?.warranty_status === "Expiring Soon" ? (
                          <span className="text-sm bg-red-600 border shadow-sm p-1 rounded-md text-white">{staff?.contract_status}</span>
                        ) : (
                          <span className="text-sm bg-green-600 border shadow-sm p-1 rounded-md text-white">{staff?.contract_status}</span>
                        )}
                      </td>
                      <td>{staff.days_diff_label}</td>

                      <td>
                        <div
                          className="flex items-center gap-2 text-gray-600 hover:text-gray-600 cursor-pointer"
                          onClick={() => {
                            handleViewstaff(staff.staff_no);
                          }}
                        >
                          <BsEyeFill size={20} />

                          <span>View more</span>
                        </div>
                      </td>
                    </tr>
                  ))
                : ""}
            </tbody>
          )}
        </table>
        {className && className === "table-view-full" ? <TablePagation currentPage={currentPage} setCurrentPage={setCurrentPage} totalPages={totalPages} limit={limit} /> : ""}
      </div>
      <Modal
        isOpen={openModal.isShown}
        onRequestClose={() => {
          setOpenModal({ isShown: false });
        }}
        style={{
          overlay: { backgroundColor: "rgb(0,0,0,0.2)" },
        }}
        contentLabel=""
        className={`w-[90%] max-h-[90%] bg-white rounded-md mx-auto mt-12 overflow-auto `}
      >
        <StaffContractEnding className={"table-view-full"} />
      </Modal>
    </div>
  );
}

export default StaffContractEnding;
