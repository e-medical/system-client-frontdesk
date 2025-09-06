import { useEffect, useState } from "react";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal.tsx";
import ViewAppointmentModal from "./ViewAppointmentModal.tsx";
import AppointmentModal from "./AppointmentModal.tsx";
import UpdateAppointmentModal from "./UpdateAppointmentModal.tsx";
import FilterDropdown from "./FilterDropdown.tsx";
import { fetchAppointments } from "../service/appointmentTableLoadService.tsx";
import type { Appointment } from "../service/appointmentTableLoadService.tsx";

const getStatusColor = (status: string) => {
    switch (status) {
        case "SCHEDULED":
            return "bg-blue-200 text-blue-700";
        case "CONFIRMED":
            return "bg-green-200 text-green-700";
        case "IN_PROGRESS":
            return "bg-yellow-200 text-yellow-700";
        case "COMPLETED":
            return "bg-[#64DBE1] text-[#056B70]";
        case "CANCELLED":
            return "bg-red-200 text-red-700";
        case "NO_SHOW":
            return "bg-gray-300 text-gray-800";
        default:
            return "bg-gray-200 text-gray-700";
    }
};


export default function PatientsOverview() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [viewModalVisible, setViewModalVisible] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await fetchAppointments();
                if (response.success) {
                    setAppointments(response.appointments);
                }
            } catch (error) {
                console.error("Failed to load appointments:", error);
            }
        };
        loadData();
    }, []);

    const filteredPatients = appointments.filter(p =>
        p.patientNIC.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
    const currentPatients = filteredPatients.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) setCurrentPage(page);
    };

    return (
        <div className="p-4 sm:p-4 md:p-6 xl:p-2 bg-white rounded-sm border w-full max-w-[100%] overflow-hidden">
            <AppointmentModal isOpen={modalVisible} onClose={() => setModalVisible(false)} onAdd={() => {}} />
            <UpdateAppointmentModal isOpen={editModalVisible} onClose={() => setEditModalVisible(false)} onUpdate={() => {}} selectedPatient={selectedPatient} />
            <DeleteConfirmationModal isOpen={deleteModalVisible} onClose={() => setDeleteModalVisible(false)} onConfirm={() => {}} />
            <ViewAppointmentModal isOpen={viewModalVisible} onClose={() => setViewModalVisible(false)} selectedPatient={selectedPatient} />

            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-center gap-3 mb-6">
                <h2 className="text-xl md:text-2xl font-semibold text-center lg:text-left">Patients Overview</h2>
                <input
                    type="text"
                    placeholder="Search NIC Number"
                    className="border text-sm border-gray-300 rounded-lg px-3 py-2 w-full sm:w-64 md:w-80"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                />
                <div className="flex gap-2 w-full sm:w-auto justify-end">
                    <button
                        onClick={() => setModalVisible(true)}
                        className="bg-secondary text-white text-sm px-4 py-2 rounded-sm flex items-center gap-1"
                    >
                        <span className="material-symbols-outlined text-[18px]">add</span> Add New
                    </button>
                    <FilterDropdown />
                </div>
            </div>

            {/* Table */}
            {/* MODIFICATION: The div below now correctly enables horizontal scrolling */}
            <div className="w-full overflow-x-auto scroll-m-0">
                <table className="min-w-[1000px] w-full text-sm">
                    <thead className="bg-gray-50">
                    <tr className="text-left">
                        {[
                            "NIC", "Patient Name", "Gender", "Age", "Contact Num", "Address",
                            "Channel Num", "Channel Fee", "Verify By", "Doctor",
                            "Schedule Time", "Schedule Date", "Status", "Actions"
                        ].map((heading, index) => (
                            <th key={index} className="px-3 py-2 font-medium whitespace-nowrap">
                                {heading}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y">
                    {currentPatients.map((p, index) => (
                        <tr key={index}>
                            <td className="px-3 py-2">{p.patientNIC}</td>
                            <td className="px-3 py-2">{p.patientName}</td>
                            <td className="px-3 py-2">{p.patientGender}</td>
                            <td className="px-3 py-2">{p.patientAge}</td>
                            <td className="px-3 py-2">{p.patientPhone}</td>
                            <td className="px-3 py-2 max-w-[150px] truncate" title={p.patientAddress ?? ''}>
                                {p.patientAddress ?? '-'}
                            </td>
                            <td className="px-3 py-2">{p.channelNo ?? '-'}</td>
                            <td className="px-3 py-2">{p.channelFee ?? '-'}</td>
                            <td className="px-3 py-2">{p.createdBy?.name ?? '-'}</td>
                            <td className="px-3 py-2">{p.doctor?.name ?? '-'}</td>
                            <td className="px-3 py-2">{p.appointmentTime}</td>
                            <td className="px-3 py-2">{new Date(p.appointmentDate).toLocaleDateString()}</td>
                            <td className="px-3 py-2">
                                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(p.status)}`}>
                                        {p.status}
                                    </span>
                            </td>
                            <td className="px-3 py-2 flex items-center gap-2">
                                <span className="material-symbols-outlined text-[16px] cursor-pointer" onClick={() => { setSelectedPatient(p); setViewModalVisible(true); }}>visibility</span>
                                <span className="material-symbols-outlined text-[16px] cursor-pointer" onClick={() => { setSelectedPatient(p); setEditModalVisible(true); }}>edit</span>
                                <span className="material-symbols-outlined text-red-500 text-[16px] cursor-pointer" onClick={() => { setSelectedPatient(p); setDeleteModalVisible(true); }}>delete</span>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-end mt-6 gap-2 flex-wrap text-sm">
                <button
                    className="px-3 py-1 border rounded disabled:opacity-50"
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                >
                    Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                    <button
                        key={i}
                        className={`px-3 py-1 border rounded ${currentPage === i + 1 ? "bg-secondary text-white font-semibold" : ""}`}
                        onClick={() => handlePageChange(i + 1)}
                    >
                        {i + 1}
                    </button>
                ))}
                <button
                    className="px-3 py-1 border rounded disabled:opacity-50"
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    );
}
