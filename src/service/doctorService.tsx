// src/services/doctorService.ts

import api from "../interceptor/axios.ts";
import type { AxiosResponse } from "axios";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

// Doctor type definition
export interface Doctor {
    id: string;
    doctorName: string;
    propertyId:string;
    specialization: string;
    qualification: string;
    experience: number;
    contactNumber: string;
    email: string;
    slmcNumber: string;
    channelFee: number;
    addDigitalTextPrescription: boolean;
    addManualPrescription: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;


}

// Pagination type (if server supports paginated doctor fetch)
export interface Pagination {
    current: number;
    pages: number;
    total: number;
    limit: number;
}

// API Response structure
interface DoctorListResponse {
    success: boolean;
    data: Doctor[];
    pagination?: Pagination;
}

// ✅ Fetch all doctors
export const getAllDoctors = async (): Promise<DoctorListResponse> => {
    const response: AxiosResponse<DoctorListResponse> = await api.get(`${baseUrl}doctors/`);
    return response.data;
};
