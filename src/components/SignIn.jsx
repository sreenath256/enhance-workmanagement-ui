import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Mainlogo } from "../assets";
import {
  CardHeader,
  CardBody,
  Typography,
  Input,
  Button,
} from "@material-tailwind/react";
import { useSetRecoilState } from "recoil";
import { tokenAtom, userDataAtom } from "../recoil/atoms/userAtoms";
import { signIn } from "../api/apiConnections/authConnections";
import { useState } from "react";
import PulseLoader from "react-spinners/PulseLoader";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";

export const SignIn = () => {
  const setToken = useSetRecoilState(tokenAtom);
  const setUser = useSetRecoilState(userDataAtom);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object().shape({
      email: Yup.string().email("Invalid email address").required("Required"),
      password: Yup.string()
        .min(6, "Must be 6 characters or more")
        .required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        const response = await signIn(values);

        if (response?.status) {
          setToken(response.token);
          localStorage.setItem("token", response.token);
          setUser(response.data);
          navigate("/");
        } else {
          toast.error(response.message);
          setError(response.message);
        }
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    },
  });

  const handlePasswordVisible = () => {
    setPasswordVisible((prev) => !prev);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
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
        <div className="relative  flex items-center">
          <Input
            type={passwordVisible ? "text" : "password"}
            label="Password"
            size="lg"
            id="password"
            {...formik.getFieldProps("password")}
            className="flex-grow"
          />
          {passwordVisible ? (
            <IoMdEyeOff
              onClick={handlePasswordVisible}
              className="absolute right-4 text-xl cursor-pointer"
            />
          ) : (
            <IoMdEye
              onClick={handlePasswordVisible}
              className="absolute right-4 text-xl cursor-pointer"
            />
          )}
        </div>

        <p className="h-4 ml-2 text-sm text-red-800">
          {formik.touched.password && formik.errors.password
            ? formik.errors.password
            : null}
        </p>
        {error && <p className="h-4 ml-2 text-sm text-red-800">{error}</p>}

        <Button
          disabled={isLoading}
          type="submit"
          className={`mt-5 bg-maingreen flex justify-center items-center hover:bg-maingreenhvr  text-black ${
            isLoading && "!bg-maingreenhvr"
          }`}
          fullWidth
        >
          {isLoading ? <PulseLoader color="white" size={10} /> : " Sign In"}
        </Button>
      </CardBody>
    </form>
  );
};
