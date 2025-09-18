import { useRecoilValue } from "recoil";
import { userDataAtom } from "../recoil/atoms/userAtoms";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import SentEmailOtpSection from "../components/ForgotPassword/SentEmailOtpSection";
import EnterEmailSection from "../components/ForgotPassword/EnterEmailSection";
// import EnterEmailSection from "../components/ForgotPassword/EnterEmailSection";
import OTPSection from "../components/ForgotPassword/OTPSection";
import ResetPasswordSection from "../components/ForgotPassword/ResetPasswordSection";

const ForgotPassword = () => {
  const user = useRecoilValue(userDataAtom);

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [emailSec, setEmailSec] = useState(true);
  const [otpSec, setOTPSec] = useState(false);
  const [passwordSec, setPasswordSec] = useState(false);
  const [finalMessage, setFinalMessage] = useState(false);
  const [otpExpired, setOTPExpired] = useState(false);

  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true); // Loader state

  useEffect(() => {
    // Simulate async user fetch
    const fetchUser = async () => {
      setLoading(true); // Start loading
      if (Object.keys(user).length === 0) {
        setUserLoggedIn(false);
      } else {
        setUserLoggedIn(true);
      }
      setLoading(false); // Finish loading
    };

    fetchUser();
  }, [user]);

  if (loading) {
    // Show loader while fetching user data
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r w-full bg-black flex items-center justify-center min-h-[99vh]">
      {emailSec && userLoggedIn && (
        <SentEmailOtpSection
          setEmailSec={setEmailSec}
          setOTPSec={setOTPSec}
          email={email}
          setEmail={setEmail}
        />
      )}

      {emailSec && !userLoggedIn && (
        <EnterEmailSection
          setEmailSec={setEmailSec}
          setOTPSec={setOTPSec}
          email={email}
          setEmail={setEmail}
        />
      )}

      {otpSec && (
        <OTPSection
          email={email}
          setOTPSec={setOTPSec}
          setPasswordSec={setPasswordSec}
          setOTPExpired={setOTPExpired}
        />
      )}
      {passwordSec && (
        <ResetPasswordSection
          email={email}
          setFinalMessage={setFinalMessage}
          setPasswordSec={setPasswordSec}
        />
      )}
    </div>
  );
};

export default ForgotPassword;
