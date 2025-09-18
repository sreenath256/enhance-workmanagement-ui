import React from "react";
import { useRecoilState, useSetRecoilState } from "recoil";
import { ProfilePic } from "../components/Profile/ProfilePic";
import { tokenAtom, userDataAtom } from "../recoil/atoms/userAtoms";
import { Typography } from "@material-tailwind/react";
import SettingItem from "../components/Profile/SettingsItem";
import Option from "../components/Profile/Option";
import { IoPeople } from "react-icons/io5";
import { configKeys } from "../api/config";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [user, setUser] = useRecoilState(userDataAtom);
  const setToken = useSetRecoilState(tokenAtom);
  const navigate = useNavigate();

  const logOut = () => {
    toast.success("Sign out success");
    localStorage.removeItem("token");
    setToken(null);
    setUser({});
    navigate("/");
  };

  return (
    <div className="pt-16 pb-20 p-5  w-full h-[calc(100vh)] overflow-y-auto bg-[#ffffffb9]  ">
      {/* Profile Section */}
      <div className="text-center mb-6">
        <ProfilePic />
        <Typography variant="h3" className="mt-2 capitalize">
          {user.userName}
        </Typography>
        <Typography variant="small" className="text-gray-500">
          {user.email}
        </Typography>
      </div>

      {/* Options Section */}
      <div className=" w-full gap-5 pb-5">
        {user.role === configKeys.ADMIN_ROLE && (
          <Option
            icon={<IoPeople />}
            title="My Team"
            description="12 Contacts"
            link="/permissions"
          />
        )}

        {/* <Option
          icon="📂"
          title="Update Feed"
          description="84 New updates"
          link="/update-feed"
        />
        <Option
          icon="🔍"
          title="Search Everywhere"
          description="Find anything in the app"
          link="/search"
        /> */}
      </div>

      {/* Settings Section */}
      <Typography variant="h6" className="text-gray-700">
        Settings
      </Typography>
      <div className="mt-2 gap-2  grid grid-cols-1  md:grid-cols-2">
        {user.role === configKeys.ADMIN_ROLE && (
          <SettingItem
            title="Account Settings"
            value="Dostudio"
            link="/settings"
          />
        )}

        <SettingItem
          title="Change Password"
          // value="Dostudio"
          link="/forgot-password"
        />
          <SettingItem
            title="Theme"
            value="System Default"
            // link="/theme"
          />
        {/* <SettingItem
          title="Notification Settings"
          value=""
          // link="/notifications"
        />
        <SettingItem
          title="Language"
          value="English"
          // link="/language"
        />
        <SettingItem
          title="Privacy policy"
          value=""
          // link="/privacy"
        />
        <SettingItem
          title="Terms Of Service"
          value=""
          // link="/terms"
        />
        <SettingItem
          title="Admin settings"
          value=""
          // link="/admin"
        /> */}
      </div>
      <div className="w-full flex justify-center pt-5">
        <button onClick={logOut} className="text-red-500">
          Log out from DoStudio
        </button>
      </div>
    </div>
  );
};

export default Profile;
