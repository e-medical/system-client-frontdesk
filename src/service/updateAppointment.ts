import api from '../interceptor/axios.ts';
import type { AxiosResponse } from 'axios';

const baseUrl = import.meta.env.VITE_API_BASE_URL;

// ✅ Define the structure for updating an appointment
export interface UpdateAppointmentRequest {
    patientName?: string;
    patientNIC?: string;
    patientEmail?: string;
    patientPhone?: string;
    patientAge?: number;
    patientAddress?: string;
    patientGender?: 'MALE' | 'FEMALE' | 'OTHER';

    // Use doctorId to match the backend expectation
    doctorId?: string;

    // Include all expected fields
    appointmentDate?: string;
    appointmentTime?: string;
    duration?: number;
    appointmentType?: string;
    priority?: string;
    symptoms?: string;
    notes?: string;
    channelNo?: number;
    channelFee?: number;
    status?: string;
}

// ✅ Response type for the update operation
export interface UpdateAppointmentResponse {
    success: boolean;
    message: string;
    data?: any; // Replace with your actual appointment type
}

// ✅ Define the structure for API errors
export interface ApiError {
    success: false;
    message: string;
}

/**
 * ✅ Update an appointment by its ID
 * @param appointmentId - The ID of the appointment to update
 * @param updateData - The data to update the appointment with
 * @returns Promise with the updated appointment data
 */
export const updateAppointment = async (
    appointmentId: string,
    updateData: UpdateAppointmentRequest
): Promise<UpdateAppointmentResponse> => {
    try {
        console.log('Updating appointment:', appointmentId, updateData);

        const response: AxiosResponse<UpdateAppointmentResponse> = await api.put(
            `${baseUrl}appointments/${appointmentId}`,
            updateData
        );

        console.log('Appointment updated successfully:', response.data);
        return response.data;

    } catch (error: any) {
        console.error('Error updating appointment:', error);

        // Handle different error scenarios
        if (error.response) {
            // The request was made and the server responded with a status code
            const errorData: ApiError = error.response.data;

            switch (error.response.status) {
                case 400:
                    throw new Error(errorData.message || 'Invalid appointment data provided.');
                case 401:
                    throw new Error('Authentication required. Please login again.');
                case 403:
                    throw new Error(errorData.message || 'You do not have permission to update this appointment.');
                case 404:
                    throw new Error(errorData.message || 'Appointment not found.');
                case 500:
                    throw new Error('A server error occurred. Please try again later.');
                default:
                    throw new Error(errorData.message || 'Failed to update appointment.');
            }
        } else if (error.request) {
            // The request was made but no response was received
            throw new Error('Network error. Please check your connection and try again.');
        } else {
            // Something happened in setting up the request that triggered an Error
            throw new Error('An unexpected error occurred. Please try again.');
        }
    }
};

