import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import lodash from "lodash";
import { Input, CardBody, Button, CardHeader } from "@material-tailwind/react";
import { signUp } from "../api/apiConnections/authConnections";
import { useState } from "react";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import PulseLoader from "react-spinners/PulseLoader";
import { Mainlogo } from "../assets";

export const SignUp = ({ handleSignIn }) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const formik = useFormik({
    initialValues: {
      userName: "",
      email: "",
      password: "",
      rePassword: "",
    },
    validationSchema: Yup.object().shape({
      userName: Yup.string()
        .min(2, "Must be 2 characters or more")
        .max(19, "Must be less than 20 characters")
        .required("Required"),
      email: Yup.string().email("Invalid email address").required("Required"),
      password: Yup.string()
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/,
          "Need one uppercase, one lowercase, one number, and one special character."
        )
        .min(6, "Must be 6 characters or more")
        .max(19, "Must be less than 20 characters")
        .required("Required"),
      rePassword: Yup.string()
        .oneOf([Yup.ref("password"), ""], "Password does not match")
        .required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        const data = lodash.omit(values, "rePassword");
        const response = await signUp(data);

        if (response?.status) {
          handleSignIn();
          toast.success(response?.message);
        } else {
          // toast.error(response?.message);
          setError(response.message);
        }
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    },
  });

  const handlePasswordVisible = (input) => {
    if (input === "password") {
      setPasswordVisible((prev) => !prev);
    } else if (input === "confirmPassword") {
      setConfirmPasswordVisible((prev) => !prev);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit} className="w-100 pt-5">
      <CardHeader
        variant="gradient"
        className="mb-4 bg-maingreen h-28 flex justify-center items-center text-center px-2"
      >
        <img
          className="h-28 w-28 object-cover"
          src={Mainlogo}
          alt="logo"
          loading="eager"
        />
      </CardHeader>
      <CardBody className="flex flex-col gap-2">
        <div className="mb-4">
          <Input
            type="text"
            id="userName"
            size="lg"
            label="User Name"
            {...formik.getFieldProps("userName")}
          />
          <p className="h-4 ml-2 text-sm text-red-800">
            {formik.touched.userName && formik.errors.userName
              ? formik.errors.userName
              : null}
          </p>
        </div>
        <div className="mb-4">
          <Input
            type="email"
            id="email"
            size="lg"
            label="E-mail"
            {...formik.getFieldProps("email")}
          />
          <p className="h-4 ml-2 text-sm text-red-800">
            {formik.touched.email && formik.errors.email
              ? formik.errors.email
              : null}
          </p>
        </div>
        <div className="mb-4 relative">
          <Input
            type={passwordVisible ? "text" : "password"}
            id="password"
            size="lg"
            label="Password"
            {...formik.getFieldProps("password")}
          />
          {passwordVisible ? (
            <IoMdEyeOff
              onClick={() => handlePasswordVisible("password")}
              className="absolute right-4 top-3 text-xl cursor-pointer"
            />
          ) : (
            <IoMdEye
              onClick={() => handlePasswordVisible("password")}
              className="absolute right-4 top-3 text-xl cursor-pointer"
            />
          )}
          <p className="h-4 ml-2 text-sm text-red-800">
            {formik.touched.password && formik.errors.password
              ? formik.errors.password
              : null}
          </p>
        </div>
        <div className="mb-4 relative">
          <Input
            type={confirmPasswordVisible ? "text" : "password"}
            id="rePassword"
            size="lg"
            label="Re-type Password"
            {...formik.getFieldProps("rePassword")}
          />
          {confirmPasswordVisible ? (
            <IoMdEyeOff
              onClick={() => handlePasswordVisible("confirmPassword")}
              className="absolute right-4 top-3 text-xl cursor-pointer"
            />
          ) : (
            <IoMdEye
              onClick={() => handlePasswordVisible("confirmPassword")}
              className="absolute right-4 top-3 text-xl cursor-pointer"
            />
          )}
          <p className="h-4 ml-2 text-sm text-red-800">
            {formik.touched.rePassword && formik.errors.rePassword
              ? formik.errors.rePassword
              : null}
          </p>
        </div>
        {error && <p className="h-4 ml-2 text-sm text-red-800">{error}</p>}
        <Button
          disabled={isLoading}
          type="submit"
          className={`mt-5 bg-maingreen flex justify-center items-center hover:bg-maingreenhvr  text-black ${
            isLoading && "!bg-maingreenhvr"
          }`}
          fullWidth
        >
          {isLoading ? <PulseLoader color="white" size={10} /> : " Sign Up"}
        </Button>
      </CardBody>
    </form>
  );
};
