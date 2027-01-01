import { useSearchParams } from "react-router-dom";
import LoginCredentialsForm from "../components/LoginCredentialsForm";

const LoginPage = () => {
    const [searchParams] = useSearchParams();
    const initialPortal = searchParams.get("portal") ?? "student";

    return <LoginCredentialsForm key={initialPortal} initialPortal={initialPortal} />;
};

export default LoginPage;
