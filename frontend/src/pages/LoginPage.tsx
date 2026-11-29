import { LoginPage as LoginScreen } from '../components/Login'
import { useNavigate } from "react-router-dom";
import { loginAccount } from "../services/auth.service";

export default function LoginPage() {
    const navigate = useNavigate();

    return (
        <LoginScreen
            onEmailSubmit={async (email, password) => {
                await loginAccount({ email, password });
                navigate("/my-portfolio");
            }}
        />
    );
}