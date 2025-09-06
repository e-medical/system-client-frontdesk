import { useEffect, useState } from "react";
import { updateAppointment } from "../service/updateAppointment.ts";
import type { UpdateAppointmentRequest } from "../service/updateAppointment.ts";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert, {type AlertColor } from "@mui/material/Alert";

// Props interface for better type safety
interface UpdateModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedPatient: any;
    onUpdate: (updatedData: any) => void;
}

export default function UpdateAppointmentModal({ isOpen, onClose, selectedPatient, onUpdate }: UpdateModalProps) {
    const [formData, setFormData] = useState({
        id: "",
        patientName: "",
        patientNIC: "",
        patientAge: "",
        patientGender: "",
        patientEmail: "",
        patientPhone: "",
        patientAddress: "",
        status: "",
        doctor: "",
        channelNo: "",
        channelFee: "",
        appointmentDate: "",
        appointmentTime: "",
        verifiedBy: ""
    });

    const [loading, setLoading] = useState(false);
    const [snack, setSnack] = useState({ open: false, message: "", severity: "success" as AlertColor });

    useEffect(() => {
        if (selectedPatient) {
            setFormData({
                id: selectedPatient._id || selectedPatient.id || "",
                patientName: selectedPatient.patientName || "",
                patientNIC: selectedPatient.patientNIC || "",
                patientAge: selectedPatient.patientAge?.toString() || "",
                patientGender: selectedPatient.patientGender || "",
                patientEmail: selectedPatient.patientEmail || "",
                patientPhone: selectedPatient.patientPhone || "",
                patientAddress: selectedPatient.patientAddress || "",
                channelFee: selectedPatient.channelFee?.toString() || "",
                channelNo: selectedPatient.channelNo?.toString() || "",
                status: selectedPatient.status || "",
                doctor: selectedPatient.doctor?.name || selectedPatient.doctorName || "",
                appointmentDate: selectedPatient.appointmentDate?.split("T")[0] || "",
                appointmentTime: selectedPatient.appointmentTime || "",
                verifiedBy: selectedPatient.createdBy?.firstName && selectedPatient.createdBy?.lastName
                    ? `${selectedPatient.createdBy.firstName} ${selectedPatient.createdBy.lastName}`
                    : selectedPatient.createdBy?.name || ""
            });
        }
    }, [selectedPatient]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleUpdate = async () => {
        if (!formData.id) {
            setSnack({ open: true, message: "No appointment selected for update.", severity: "error" });
            return;
        }

        setLoading(true);

        try {
            // This payload now exactly matches the required backend data format.
            const payload: UpdateAppointmentRequest = {
                patientName: formData.patientName,
                patientNIC: formData.patientNIC,
                patientEmail: formData.patientEmail,
                patientPhone: formData.patientPhone,
                patientAge: formData.patientAge ? parseInt(formData.patientAge, 10) : undefined,
                patientAddress: formData.patientAddress,
                patientGender: formData.patientGender as 'MALE' | 'FEMALE' | 'OTHER',

                // Sourcing the doctor's ID from the original selectedPatient object.
                doctorId: selectedPatient.doctor?._id || selectedPatient.doctorId,

                appointmentDate: formData.appointmentDate,
                appointmentTime: formData.appointmentTime,

                // Sourcing non-editable or static fields from the original object.
                duration: selectedPatient.duration || 30,
                appointmentType: selectedPatient.appointmentType || "CONSULTATION",
                priority: selectedPatient.priority || "NORMAL",
                symptoms: selectedPatient.symptoms || undefined,
                notes: selectedPatient.notes || "Patient data updated.",

                channelNo: parseInt(formData.channelNo, 10),
                channelFee: parseFloat(formData.channelFee),
                status: formData.status
            };

            const res = await updateAppointment(formData.id, payload);
            if (res.success) {
                setSnack({ open: true, message: "Appointment updated successfully!", severity: "success" });
                if (onUpdate) onUpdate(res.data);
                onClose();
            } else {
                throw new Error(res.message);
            }
        } catch (error: any) {
            setSnack({ open: true, message: error?.message || "Failed to update appointment.", severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleSnackClose = () => setSnack((prev) => ({ ...prev, open: false }));

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 z-50 bg-black bg-opacity-30 flex justify-center items-center">
                <div className="bg-white p-6 rounded-md w-full max-w-3xl shadow-lg relative max-h-[90vh] overflow-y-auto">
                    <button
                        className="absolute top-2 right-2 text-xl font-bold p-2"
                        onClick={onClose}
                        type="button"
                        aria-label="Close"
                        disabled={loading}
                    >
                        &times;
                    </button>
                    <h2 className="text-xl font-semibold mb-6">Update Appointment Details</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[16px]">
                        <h3 className="md:col-span-3 text-lg font-medium text-gray-800 -mb-2">Patient Info</h3>

                        {["patientName", "patientNIC", "patientPhone", "patientAge", "patientGender", "patientEmail"].map((name) => (
                            <div key={name}>
                                <label className="block text-gray-700 text-sm mb-1 capitalize">{name.replace("patient", "")}</label>
                                {name === "patientGender" ? (
                                    <select name={name} value={formData[name as keyof typeof formData]} onChange={handleChange} disabled={loading} className="border border-gray-300 px-3 py-2 rounded w-full text-sm focus:ring-2 focus:ring-blue-500">
                                        <option value="">Select Gender</option>
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                ) : (
                                    <input name={name} type={name === 'patientAge' ? 'number' : 'text'} value={formData[name as keyof typeof formData]} onChange={handleChange} disabled={loading} className="border border-gray-300 px-3 py-2 rounded w-full text-sm focus:ring-2 focus:ring-blue-500" />
                                )}
                            </div>
                        ))}

                        <div className="md:col-span-3">
                            <label className="block text-gray-700 text-sm mb-1">Address</label>
                            <input name="patientAddress" value={formData.patientAddress} onChange={handleChange} disabled={loading} className="border border-gray-300 px-3 py-2 rounded w-full text-sm focus:ring-2 focus:ring-blue-500" />
                        </div>

                        <h3 className="md:col-span-3 text-lg font-medium text-gray-800 mt-4 -mb-2">Appointment Info</h3>

                        <div>
                            <label className="block text-gray-700 text-sm mb-1">Doctor</label>
                            <input name="doctor" value={formData.doctor} readOnly className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed" />
                        </div>

                        <div>
                            <label className="block text-gray-700 text-sm mb-1">Schedule Date</label>
                            <input name="appointmentDate" type="date" value={formData.appointmentDate} readOnly className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed" />
                        </div>

                        <div>
                            <label className="block text-gray-700 text-sm mb-1">Schedule Time</label>
                            <input name="appointmentTime" type="time" value={formData.appointmentTime} readOnly className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed" />
                        </div>

                        <div>
                            <label className="block text-gray-700 text-sm mb-1">Channel Number</label>
                            <input name="channelNo" type="number" value={formData.channelNo} readOnly className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed" />
                        </div>

                        <div>
                            <label className="block text-gray-700 text-sm mb-1">Channel Fee (LKR)</label>
                            <input name="channelFee" type="number" value={formData.channelFee} readOnly className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed" />
                        </div>

                        <div>
                            <label className="block text-gray-700 text-sm mb-1">Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} disabled={loading} className="border border-gray-300 px-3 py-2 rounded w-full text-sm focus:ring-2 focus:ring-blue-500">
                                <option value="">Select Status</option>
                                <option value="SCHEDULED">Scheduled</option>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                                <option value="NO_SHOW">No Show</option>
                            </select>
                        </div>

                        <div className="md:col-span-3">
                            <label className="block text-gray-700 text-sm mb-1">Verified By</label>
                            <input name="verifiedBy" value={formData.verifiedBy} readOnly className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed" />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 mt-8">
                        <button type="button" onClick={onClose} disabled={loading} className="border px-4 py-2 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                            Cancel
                        </button>
                        <button type="button" onClick={handleUpdate} disabled={loading} className="bg-secondary text-white px-4 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed ">
                            {loading ? "Updating..." : "Update Appointment"}
                        </button>
                    </div>
                </div>
            </div>

            <Snackbar open={snack.open} autoHideDuration={4000} onClose={handleSnackClose} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
                <MuiAlert onClose={handleSnackClose} severity={snack.severity} variant="filled" elevation={6}>
                    {snack.message}
                </MuiAlert>
            </Snackbar>
        </>
    );
}
