import { useState, useEffect } from "react";
import { getAllDoctors } from "../service/doctorService.tsx";
import { createAppointment, generateChannelNumber } from "../service/createAppointment.tsx";
import type { Doctor } from "../service/doctorService.tsx";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
let channelCounter = 1;

export default function AppointmentModal({ isOpen, onClose, onAdd }: any) {
    const [formData, setFormData] = useState({
        channelFee: "",
        channelNo: "",
        patientName: "",
        patientNIC: "",
        patientGender: "",
        patientAge: "",
        patientPhone: "",
        patientAddress: "",
        patientEmail: "",
        doctor: "",
        appointmentTime: "",
        appointmentDate: "",
        fee: "", // This field will now be auto-populated
        status: "SCHEDULED",
        createdBy: "",
    });

    const [nextChannel, setNextChannel] = useState("");
    const [doctorSuggestions, setDoctorSuggestions] = useState<Doctor[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [snack, setSnack] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

    useEffect(() => {
        if (!isOpen) return;


        getAllDoctors()
            .then((res) => setDoctors(res.data || []))
            .catch((err) => console.error("Failed to load doctors:", err));
    }, [isOpen]);

    useEffect(() => {
        const fetchChannelNumber = async () => {
            const selectedDoctor = doctors.find((d) => d.doctorName === formData.doctor);
            if (selectedDoctor && formData.appointmentDate) {
                try {
                    const token = localStorage.getItem("token") || "";
                    const date = new Date(formData.appointmentDate).toISOString().split("T")[0];
                    const generated = await generateChannelNumber(selectedDoctor.propertyId, date, token);
                    console.log("Generated channel number:", generated); // Debug log
                    setNextChannel(generated.toString());
                    setFormData((prev) => ({ ...prev, channelNo: generated.toString() }));
                } catch (err) {
                    console.error("Failed to generate channel number:", err);
                    // Set a fallback channel number
                    const fallbackChannelNo = Math.floor(Math.random() * 1000) + 1;
                    setNextChannel(fallbackChannelNo.toString());
                    setFormData((prev) => ({ ...prev, channelNo: fallbackChannelNo.toString() }));
                }
            } else {
                // Clear channel number if doctor or date is not selected
                setNextChannel("");
                setFormData((prev) => ({ ...prev, channelNo: "" }));
            }
        };
        fetchChannelNumber();
    }, [formData.doctor, formData.appointmentDate, doctors]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (name === "doctor") {
            if (value.trim().length > 0) {
                const filtered = doctors.filter((doc) =>
                    doc.doctorName.toLowerCase().includes(value.toLowerCase()) ||
                    doc.specialization.toLowerCase().includes(value.toLowerCase()) ||
                    doc.email.toLowerCase().includes(value.toLowerCase()) ||
                    doc.channelFee.toString().includes(value.toLowerCase())

                );
                setDoctorSuggestions(filtered);
            } else {
                // When doctor input is cleared, clear suggestions and the fee
                setDoctorSuggestions([]);
                setFormData((prev) => ({ ...prev, fee: "" }));
            }
        }
    };

    // MODIFIED: Function now accepts the full Doctor object
    const handleDoctorSelect = (doctor: Doctor) => {
        setFormData((prev) => ({
            ...prev,
            doctor: doctor.doctorName,
            fee: doctor.channelFee.toString(),
        }));
        setDoctorSuggestions([]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const selectedDoctor = doctors.find((d) => d.doctorName === formData.doctor);

        if (!selectedDoctor) {
            setSnack({ open: true, message: "Please select a valid doctor from the list.", severity: "error" });
            return;
        }

        // Validate required fields
        if (!formData.patientName || !formData.patientNIC || !formData.patientPhone || !formData.appointmentDate || !formData.appointmentTime || !formData.fee) {
            setSnack({ open: true, message: "Please fill in all required fields.", severity: "error" });
            return;
        }

        const payload = {
            patientName: formData.patientName,
            patientNIC: formData.patientNIC,
            patientEmail: formData.patientEmail || undefined,
            patientPhone: formData.patientPhone,
            patientAge: parseInt(formData.patientAge) || undefined,
            patientGender: formData.patientGender as 'MALE' | 'FEMALE' | 'OTHER' || undefined,
            doctorId: selectedDoctor.propertyId, // Use propertyId instead of id
            appointmentDate: new Date(formData.appointmentDate).toISOString().split("T")[0],
            appointmentTime: formData.appointmentTime,
            duration: 30, // Default duration
            patientAddress:formData.patientAddress,
            appointmentType: "CONSULTATION" as const,
            priority: "NORMAL" as const,
            symptoms: "", // Can be added later if needed
            notes: "", // Can be added later if needed
            channelNo: parseInt(formData.channelNo) || 1,
            channelFee: Number(formData.fee),
        };

        try {
            const token = localStorage.getItem("token") || "";
            const result = await createAppointment(payload, token);
            onAdd(result.data);
            channelCounter++;

            setFormData({
                channelFee: "",
                channelNo: "",
                patientName: "",
                patientNIC: "",
                patientGender: "",
                patientAge: "",
                patientPhone: "",
                patientAddress: "",
                patientEmail: "",
                doctor: "",
                appointmentTime: "",
                appointmentDate: "",
                fee: "",
                status: "New",
                createdBy: formData.createdBy,
            });

            setSnack({ open: true, message: "Appointment created successfully.", severity: "success" });
            onClose();
        } catch (error) {
            console.error("Error creating appointment:", error);
            setSnack({ open: true, message: "Failed to create appointment.", severity: "error" });
        }
    };

    const handleSnackClose = () => {
        setSnack((prev) => ({ ...prev, open: false }));
    };

    if (!isOpen) return null;

    const doc:Doctor | undefined = doctors.find((d) => d.doctorName === formData.doctor);


    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
                <div className="bg-white p-6 rounded-md w-full max-w-2xl shadow-lg relative">
                    <button
                        className="absolute top-2 right-2 text-xl"
                        onClick={onClose}
                        type="button"
                        aria-label="Close"
                    >
                        &times;
                    </button>
                    <h2 className="text-xl font-semibold mb-4">Appointment Overview</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-[14px] mb-1">Appointment Number</label>
                            <input
                                type="text"
                                value={nextChannel}
                                disabled
                                className="border border-gray-300 px-3 py-2 rounded w-auto text-sm bg-gray-100 cursor-not-allowed"
                            />

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[16px]">
                            {[
                                {label: "Patient Name", name: "patientName"},
                                {label: "NIC", name: "patientNIC"},
                                {label: "Gender", name: "patientGender"},
                                {label: "Age", name: "patientAge"},
                                {label: "Contact Number", name: "patientPhone"},
                                {label: "Address", name: "patientAddress"},
                                {label: "Email Address", name: "patientEmail"},
                            ].map(({label, name}) => {
                                if (name === "patientGender") {
                                    return (
                                        <div key={name}>
                                            <label className="block text-gray-700 text-[14px] mb-1">{label}</label>
                                            <select
                                                name={name}
                                                value={formData[name as keyof typeof formData]}
                                                onChange={handleChange}
                                                className="border border-gray-300 px-3 py-2 rounded w-full text-sm"
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="MALE">Male</option>
                                                <option value="FEMALE">Female</option>
                                                <option value="OTHER">Other</option>
                                            </select>
                                        </div>
                                    );
                                }

                                return (
                                    <div key={name}>
                                        <label className="block text-gray-700 text-[14px] mb-1">{label}</label>
                                        <input
                                            name={name}
                                            value={formData[name as keyof typeof formData]}
                                            onChange={handleChange}
                                            className="border border-gray-300 px-3 py-2 rounded w-full text-sm"
                                        />
                                    </div>
                                );
                            })}

                            {/* Doctor Search Field */}
                            <div className="relative">
                                <label className="block text-gray-700 text-[14px] mb-1">Doctor</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-2 text-gray-500">
                                        <span className="material-symbols-outlined text-[18px]">search</span>
                                    </span>
                                    <input
                                        name="doctor"
                                        value={formData.doctor}
                                        onChange={handleChange}
                                        autoComplete="off"
                                        placeholder="Search Doctor"
                                        className="border border-gray-300 pl-8 pr-3 py-2 rounded w-full text-sm"
                                    />
                                </div>
                                {formData.doctor.length > 0 && doctorSuggestions.length > 0 && (
                                    <ul className="absolute z-10 bg-white border border-gray-300 rounded w-full mt-1 max-h-32 overflow-y-auto text-sm">
                                        {doctorSuggestions.map((doc, index) => (
                                            <li
                                                key={index}
                                                className="px-3 py-1 hover:bg-gray-100 cursor-pointer"
                                                // MODIFIED: Pass the entire 'doc' object on click
                                                onClick={() => handleDoctorSelect(doc)}
                                            >
                                                <div className="font-medium">{'Dr. ' + doc.doctorName}</div>
                                                <div className="text-gray-500 text-xs">
                                                    {doc.specialization} | {doc.email}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {[
                                {label: "Schedule Time", name: "appointmentTime", placeholder: "3:40PM"},
                                {label: "Schedule Date", name: "appointmentDate", type: "date"},
                                {label: "Channel Fee (LKR)", name: "fee"},
                                {label: "Status", name: "status"},
                            ].map(({label, name, type = "text", placeholder}) => (
                                <div key={name}>
                                    <label className="block text-gray-700 text-[14px] mb-1">{label}</label>
                                    <input
                                        name={name}
                                        type={type}
                                        placeholder={placeholder}
                                        value={name === 'fee' ? doc?.channelFee :formData[name as keyof typeof formData] || ''}
                                        onChange={handleChange}
                                        disabled={name === 'fee'}
                                        className={`border border-gray-300 px-3 py-2 rounded w-full text-sm ${
                                            name === 'fee' ? 'bg-gray-100 cursor-not-allowed' : ''
                                        }`}
                                    />

                                </div>
                            ))}

                            <div>
                                <label className="block text-gray-700 text-[14px] mb-1">Verified By</label>
                                <input
                                    name="createdBy"
                                    value={formData.createdBy}
                                    readOnly
                                    className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4 mt-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="border px-4 py-2 rounded hover:bg-gray-100"
                            >
                                Cancel
                            </button>
                            <button type="submit" className="bg-secondary text-white px-4 py-2 rounded">
                                Create
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <Snackbar open={snack.open} autoHideDuration={4000} onClose={handleSnackClose}>
                <MuiAlert onClose={handleSnackClose} severity={snack.severity} variant="filled" elevation={6}>
                    {snack.message}
                </MuiAlert>
            </Snackbar>
        </>
    );
}
