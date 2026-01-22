import { PatientRegistrationForm } from "../components/PatientRegistrationForm";

export default function PatientRegistrationPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Register New Patient</h2>
            <PatientRegistrationForm />
        </div>
    );
}
