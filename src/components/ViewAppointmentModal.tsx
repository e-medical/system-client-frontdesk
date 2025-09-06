interface ViewAppointmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedPatient: {
        patientName: string;
        patientNIC: string;
        patientPhone: string;
        patientAddress: string;
        patientEmail?: string;
        propertyId: string;
        doctor?: { name: string };
        appointmentTime: string;
        appointmentDate: string;
        channelNo:string;
        channelFee?: number;
        patientAge?: string;
        patientGender?: string;
        status: string;
        createdBy?: { name: string };
    } | null;
}

export default function ViewAppointmentModal({ isOpen, onClose, selectedPatient }: ViewAppointmentModalProps) {
    if (!isOpen || !selectedPatient) return null;

    const fields = [
        { label: "Patient Name", value: selectedPatient.patientName },
        { label: "NIC", value: selectedPatient.patientNIC },
        { label: "Contact Number", value: selectedPatient.patientPhone },
        { label: "Address", value: selectedPatient.patientAddress },
        { label: "Email Address", value: selectedPatient.patientEmail ?? "-" },
        { label: "Channel Number", value: selectedPatient.channelNo },
        { label: "Doctor", value: selectedPatient.doctor?.name ?? "-" },
        { label: "Schedule Time", value: selectedPatient.appointmentTime },
        {
            label: "Schedule Date",
            value: new Date(selectedPatient.appointmentDate).toLocaleDateString(),
        },
        {
            label: "Channel Fee (LKR)",
            value: selectedPatient.channelFee != null ? `LKR. ${selectedPatient.channelFee}` : "-",
        },
        { label: "Age", value: selectedPatient.patientAge ?? "-" },
        { label: "Gender", value: selectedPatient.patientGender ?? "-" },
        { label: "Status", value: selectedPatient.status },
        { label: "Verified By", value: selectedPatient.createdBy?.name ?? "-" },
    ];

    return (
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
                <h2 className="text-xl font-semibold mb-4">Appointment Details</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[16px]">
                    {fields.map(({ label, value }) => (
                        <div key={label}>
                            <label className="block text-gray-700 text-[14px] mb-1">{label}</label>
                            <input
                                type="text"
                                value={value}
                                disabled
                                readOnly
                                className="border border-gray-300 px-3 py-2 rounded w-full text-sm bg-gray-100 cursor-not-allowed"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
