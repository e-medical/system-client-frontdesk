import api from "../interceptor/axios.ts"
import type {AxiosResponse} from "axios";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

interface Doctor {
    id: string;
    name: string;
    specialty: string;
}

interface CreatedBy {
    id: string;
    name: string;
    role: string;
}

// Updated Appointment type to match actual API response
export interface Appointment {
    id: string;
    propertyId: string;
    patientName: string;
    patientNIC: string;
    patientEmail?: string;
    patientPhone: string;
    patientAge?: number;
    patientGender?: 'MALE' | 'FEMALE' | 'OTHER';
    doctor: Doctor;
    appointmentDate: string;
    appointmentTime: string;
    appointmentDateTime: string;
    duration?: number;
    appointmentType: string;
    priority?: string;
    patientAddress:string;
    status: string;
    symptoms?: string;
    notes?: string;
    createdBy: CreatedBy;
    activeStatus: boolean;
    createdAt: string;
    updatedAt: string;
    // Optional fields that might be added later
    channelFee?: number;
    channelNo?: number;
}

// Pagination type
export interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

// API Response structure
interface AppointmentListResponse {
    success: boolean;
    appointments: Appointment[];
    pagination: Pagination;
}

// ✅ Fetch all appointments with pagination (optional query support later)
export const fetchAppointments = async (): Promise<AppointmentListResponse> => {
    const response: AxiosResponse<AppointmentListResponse> = await api.get(`${baseUrl}appointments`);
    return response.data;
};
